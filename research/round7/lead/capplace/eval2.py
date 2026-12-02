import csv, math, numpy as np, json, os
from fontTools.ttLib import TTFont
DK = '/home/user/workspace/dk_compose'
FACES = {'display': 'fonts/Vollkorn-wght.ttf', 'text': 'fonts/NotoSans-var.ttf', 'text600': 'fonts/NotoSans-var.ttf'}
F = {}
for k, f in FACES.items():
    t = TTFont(os.path.join(DK, f)); u = t['head'].unitsPerEm; F[k] = (t['hhea'].ascent / u, -t['hhea'].descent / u, t['OS/2'].sCapHeight / u)
rows = list(csv.DictReader(open('cap_place.tsv'), delimiter='\t'))
def LU(x): return math.floor(x * 64 + 1e-9) / 64
def rnd(x): return math.floor(x + 0.5)
def m(r, how):
    asc, desc, cap = F[r['fam']]; s = float(r['size']); k = int(r['k']); Y = float(r['y']); H = float(r['H'])
    A = rnd(asc * s); D = rnd(desc * s); lh = LU(1.2 * s); yi = LU(Y) + (LU(H) - lh) / 2
    if how == 'css_round': return (rnd(yi + math.floor((lh - A - D) / 2)) + A) * k
    if how == 'css_round_luhalf':                         # the half of the lead as a LayoutUnit, then floored
        return (rnd(LU(yi) + math.floor(LU((lh - A - D) / 2))) + A) * k
    if how == 'css_noround': return (yi + math.floor((lh - A - D) / 2) + A) * k
    if how == 'css_snapdev': return rnd((yi + math.floor((lh - A - D) / 2)) * k) + A * k
for fam in FACES:
    for k in ('1', '2', '3'):
        rs = [r for r in rows if r['fam'] == fam and r['k'] == k]; line = f'{fam} k={k} n={len(rs)}'
        for how in ('css_round', 'css_round_luhalf', 'css_noround', 'css_snapdev'):
            d = np.array([float(r['foot']) - m(r, how) for r in rs])
            line += f' | {how}: med {np.median(d):+.2f} min {d.min():+.2f} max {d.max():+.2f} in0.35 {int((np.abs(d) <= 0.35).sum())}'
        print(line)
