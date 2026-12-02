#!/usr/bin/env python3
# Which placing of the letters agrees with the pictures. Three are tried:
#   exact:     the face's rise and fall centred on the line, no rounding (the library's `_cap_top`);
#   whole px:  rise and fall in whole units, the upper half of the lead rounded down, the top of the text as the measures file gives it;
#   page:      the same, and the top of each line rounded to a whole unit of the page before the rise is added
#              (MEASURED by Project Planner in the tool's browser, his mail of 10:31 PM MT, Dec 1, 2026; `research/round7/lead/capplace/`).
# Reads up to 500 sets of out/<module>/ (a measures file and its picture, drawn by lot, seed 3), finds on the picture the foot of uncut one-line
# texts that have no letter hanging under the line and stand on a plain ground, and compares it with the three placings.
# Writes `slivers_placing_check.txt` and `slivers_placing_check_off.tsv` beside itself. No number of the sliver count comes from it.
import os, sys, json, glob, re, math, collections, subprocess, random
import numpy as np
from PIL import Image
from fontTools.ttLib import TTFont
C = '/home/user/workspace/dk_compose'
HERE = os.path.dirname(os.path.abspath(__file__))
STY = json.load(open(os.path.join(C, 'styles.json'), encoding='utf-8'))
def face(fn):
    t = TTFont(os.path.join(C, 'fonts', fn)); u = t['head'].unitsPerEm; hh = t['hhea']
    return dict(asc=hh.ascent / u, desc=-hh.descent / u, cap=t['OS/2'].sCapHeight / u)
F = {os.path.basename(v['file']): face(os.path.basename(v['file'])) for v in STY['fonts'].values()}
LU = lambda x: math.floor(x * 64 + 1e-6) / 64          # the browser's layout unit, a 64th
LUN = lambda x: math.floor(x * 64 + 0.5) / 64          # a value the measures file rounded to three places, back on its 64th
rnd = lambda x: math.floor(x + 0.5)                    # half up
def placings(f, size, top, lh):
    A = rnd(f['asc'] * size); D = rnd(f['desc'] * size)
    return (top + lh / 2 + (f['asc'] - f['desc']) / 2 * size, top + math.floor((lh - A - D) / 2) + A, rnd(top + math.floor((lh - A - D) / 2)) + A)
def structure(mf, d, t):
    """What stands on the text or over it in the layout file the measures file names: layered letters, an effect, a turn, a mask, a dim."""
    out = []
    st = STY['styles'].get(t.get('style')) or {}; tr = STY['treatments'].get(st.get('treatment')) or {}
    if 'fill' in tr: out.append('layered letters (`.fx`, treatment `%s`)' % st.get('treatment') + (' with a halo' if tr.get('halo') else ''))
    try:
        L = json.load(open(os.path.join(C, d['file']))); els = L.get('elements') or []; chain = []
        for p in t['id'].split('.'):
            el = els[int(p)]; chain.append(el); els = el.get('children') or []
        if chain[-1].get('name', f"element {t['id']}") != t.get('name'): return out + ['the layout file was written again since the draw (not read)']
    except (OSError, ValueError, IndexError, KeyError, TypeError): return out + ['the layout file is not read']
    for j, el in enumerate(chain):
        who = 'the text' if j == len(chain) - 1 else 'a box over it'
        if el.get('rotate'): out.append(f'{who} is turned')
        if el.get('flip'): out.append(f'{who} is flipped')
        if el.get('effect') and el.get('effect') != 'none': out.append(f"{who} has the filter `{el['effect']}`")
        if el.get('opacity') not in (None, 1, 1.0): out.append(f'{who} is drawn thin (`opacity`)')
        if el.get('fade'): out.append(f'{who} has a fade (a mask)')
        if el.get('clip') and (float(el.get('scroll', 0) or 0) or float(el.get('scroll_x', 0) or 0)): out.append(f'{who} is a scrolled window')
        if el.get('dim'): out.append(f'{who} carries a dim')
    return sorted(set(out)) or ['a plain text, nothing over it']
recs = []
files = sorted(glob.glob(C + '/out/[a-z]*/*_measures.json'))
random.seed(3); random.shuffle(files)
per = collections.Counter()
for mf in files[:500]:
    pic = mf[:-len('_measures.json')] + '.webp'
    if not os.path.isfile(pic): continue
    d = json.load(open(mf)); k = d['px_per_pt']; im = None
    for t in d['texts']:
        tx = str(t['text'])
        if not re.fullmatch(r'[A-Za-z ]{4,}', tx) or set(tx) & set('gjpqyQJ'): continue
        if t['lines_used'] != 1 or t['cut'] or not isinstance(t.get('contrast'), dict) or t['contrast'].get('ratio', 0) < 7 or t['font'] not in F: continue
        if per[(t['font'], t['pt'])] >= 30: continue
        if im is None: im = np.asarray(Image.open(pic).convert('L')).astype(float)
        bx, by, bw, bh = t['box']; iq = t.get('ink') or [bx, bx + bw]; x0, x1 = int(iq[0] * k), int(iq[1] * k) + 1; y0, y1 = int(round(by * k)) - 3, int(round((by + bh) * k)) + 3
        if y0 < 0 or y1 > im.shape[0] or x1 - x0 < 20: continue
        lum = lambda h: (0.299 * int(h[1:3], 16) + 0.587 * int(h[3:5], 16) + 0.114 * int(h[5:7], 16))
        lf, lg = lum(t['contrast']['face']), lum(t['contrast']['ground'])
        if abs(lf - lg) < 80: continue
        reg = im[y0:y1, x0:x1]; ink = ((reg - lg) * (1 if lf > lg else -1) > abs(lf - lg) / 2).mean(axis=1)
        mid = len(ink) // 2; q = len(ink) // 4; inner = np.median(ink[mid - q:mid + q + 1])      # the stems of the letters, about the line's middle
        if inner < 0.05: continue
        on = ink > max(0.03, 0.2 * inner); runs = []; s = None
        for j, v in enumerate(list(on) + [False]):
            if v and s is None: s = j
            if not v and s is not None: runs.append((s, j)); s = None
        run = [r for r in runs if r[0] <= mid < r[1]]          # the letters: the run of rows with ink that holds the line's middle (a rule or an edge near it is another run)
        if not run: continue
        a, b = run[0]
        if a == 0 or b == len(ink): continue
        foot = (y0 + b) / k
        size = t['pt']; e, w, p = placings(F[t['font']], size, LUN(by), LUN(bh))
        per[(t['font'], size)] += 1
        recs.append(dict(mf=mf, d=d, t=t, k=k, shape=d['shape'], font=t['font'], size=size, off=[(foot - v) * k for v in (e, w, p)], apart=(w - e, p - e)))
n = len(recs); off = np.array([r['off'] for r in recs]); ks = np.array([r['k'] for r in recs])
NAMES = ('exact rise and fall about the middle of the line', 'whole px rise and fall, upper half lead rounded down', 'the same with the top of the line rounded to a whole unit of the page')
out = [subprocess.run("TZ=America/Boise date '+%-I:%M %p MT, %a %b %-d, %Y'", shell=True, capture_output=True, text=True).stdout.strip()]
out.append(f'sets looked at: {min(500, len(files))} of {len(files)} under `out/` (drawn by lot, seed 3); texts compared: {n}; faces: ' + ', '.join(sorted({'`' + r['font'] + '`' for r in recs})) + f"; type sizes: {len({(r['font'], r['size']) for r in recs})}")
for j, name in enumerate(NAMES):
    v = off[:, j]; out.append(f'{name}: within half a unit of the foot on the picture {int(np.sum(np.abs(v / ks) <= 0.5))} of {n}, within one device px {int(np.sum(np.abs(v) <= 1.0))} of {n}; middle value of picture less placing {np.median(v / ks):+.2f} units')
for shp, k in sorted({(r['shape'], r['k']) for r in recs}):
    m = np.array([r['shape'] == shp for r in recs]); out.append(f'`{shp}` ({k:g} device px to the unit), {int(m.sum())} texts: within 1 device px, exact {int(np.sum(np.abs(off[m, 0]) <= 1))}, whole px {int(np.sum(np.abs(off[m, 1]) <= 1))}, with the page round {int(np.sum(np.abs(off[m, 2]) <= 1))}')
ap = np.array([r['apart'] for r in recs])
out.append(f'the placings stand apart, down the page, less the exact one (under 0: higher): whole px {ap[:, 0].min():+.2f} to {ap[:, 0].max():+.2f} units, with the page round {ap[:, 1].min():+.2f} to {ap[:, 1].max():+.2f}')
bad = [r for r in recs if abs(r['off'][2]) > 1.0]; cnt = collections.Counter()
with open(os.path.join(HERE, 'slivers_placing_check_off.tsv'), 'w', encoding='utf-8') as fh:
    fh.write('\t'.join(['module', 'set', 'shape', 'the words', 'style', 'face', 'type size', 'device px to the unit', 'picture foot less the page placing, device px', 'less whole px', 'less exact', 'structure']) + '\n')
    for r in sorted(bad, key=lambda r: r['mf']):
        s = structure(r['mf'], r['d'], r['t']); cnt['; '.join(s)] += 1
        fh.write('\t'.join(str(v) for v in [os.path.basename(os.path.dirname(r['mf'])), os.path.basename(r['mf'])[:-len('_measures.json')], r['shape'], r['t']['text'], r['t'].get('style'), r['font'], f"{r['size']:g}", f"{r['k']:g}", f"{r['off'][2]:+.2f}", f"{r['off'][1]:+.2f}", f"{r['off'][0]:+.2f}", '; '.join(s)]) + '\n')
out.append(f'off the page placing by more than one device px: {len(bad)} of {n}' + (', by structure: ' + '; '.join(f'{v} [{kk}]' for kk, v in cnt.most_common()) if bad else '') + '. Each is named in `research/round7/reports/look_diff_collator/slivers_placing_check_off.tsv`')
open(os.path.join(HERE, 'slivers_placing_check.txt'), 'w', encoding='utf-8').write('\n'.join(out) + '\n'); print('\n'.join(out))
