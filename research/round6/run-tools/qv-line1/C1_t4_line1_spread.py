#!/usr/bin/env python3
"""C1 take 4, Sheet QV, Line (1) for P8-C (hba). One process, one cell at a time.
  python3 r6/code/C1_t4_line1_spread.py [--limit N]
Reads take 4's placements (r6/c1t4/work/placements_m7.json) and its render record (render_m7/render_record.json).
1. Proofs on the same m7 paint: must-fail (MO14-2 at the FX6-7 ring's in point, LA1, centre patch, rider edge and shadow OFF:
   p10_before must be < 3.0) and dummy (MO14-2 on plain #808080, no mark, edge ON: p10 must be >= 3.0).
2. For every cell (180 plate + 45 out): the worst of the 9 patches again (it must equal the record), and at that worst patch
   the LR229 (2) spread: the mark shifted 1 px in x, 1 px in y, and the rider resized with the other filter (INTER_LINEAR,
   the mark laid at the same pivot rounded to whole px). Spread of a cell = max |reading - worst|.
Writes r6/c1t4/work/line1_spread.json and r6/c1t4/work/LINE1-QV.tsv."""
import json, sys, time, argparse
from pathlib import Path
import numpy as np, cv2 as cv
sys.path.insert(0, '/home/user/workspace/r6/code')
import C1_t4_build as B
K, mp = B.K, B.mp
W = B.WORK
ap = argparse.ArgumentParser(); ap.add_argument('--limit', type=int); a = ap.parse_args()
be = B.M7()
res = json.load(open(W / 'placements_m7.json')); rows = res['cells']
rec = {r['i']: r for r in json.load(open(W / 'render_m7/render_record.json'))['cells']}
key = json.load(open(B.KEYDIR / 'KEY-SHEET-QV.json')); order = B.order_225(rows); n_of = {idx: n for n, idx in enumerate(order, 1)}
F = K.floors(); R = K.rigs(); R2 = K.rigs(cv.INTER_LINEAR)
out = dict(started=time.strftime('%H:%M:%S'), proofs={}, cells=[])

# ---- proofs ----
mf = [i for i, r in enumerate(rows) if r['mark'] == 'FX6-7' and r['place'] == 'in' and r['land'] == 1 and r['rig'] == 'MO14-2'][0]
r = rows[mf]; fl, fp, card = B.lay_cell(be, r['mark'], K.patch(F[1], mp.POSITIONS[4]), r['ox'], r['oy'])
_, s = K.measure(fl, R['MO14-2'], 1)
out['proofs']['must_fail'] = dict(cell=f'build index {mf}, sheet n {n_of[mf]}: MO14-2, FX6-7 in point, LA1, centre patch, edge and shadow OFF',
                                  reading_p10_edge_off=s['p10_before'], reading_p10_edge_on=s['p10'], line='p10 >= 3.0',
                                  result='FAIL (as it must)' if s['p10_before'] < 3.0 else 'PASS (proof broken)')
grey = np.full((K.CH, K.CW, 3), 128, np.uint8); _, s2 = K.measure(grey, R['MO14-2'], 8)
out['proofs']['dummy'] = dict(cell='MO14-2 on plain #808080, no mark, edge ON', reading_p10=s2['p10'], line='p10 >= 3.0',
                              result='PASS (as it must)' if s2['p10'] >= 3.0 else 'FAIL (proof broken)')
print(json.dumps(out['proofs']), flush=True)

idx = list(range(len(rows)))
if a.limit: idx = idx[:a.limit]
for i in idx:
    r = rows[i]; rig = R[r['rig']]; per = []
    for pos in mp.POSITIONS:
        fl, _, _ = B.lay_cell(be, r['mark'], K.patch(F[r['land']], pos), r['ox'], r['oy'])
        per.append(K.measure(fl, rig, r['land'])[1]['p10'])
    wp = int(np.argmin(per)); worst = per[wp]; pos = mp.POSITIONS[wp]
    t = []
    for dx, dy in ((1, 0), (0, 1)):
        fl, _, _ = B.lay_cell(be, r['mark'], K.patch(F[r['land']], pos), r['ox'] + dx, r['oy'] + dy)
        t.append(K.measure(fl, rig, r['land'])[1]['p10'])
    rig2 = R2[r['rig']]; ax, ay = K.anchor(rig[1], rig[2]); ax2, ay2 = K.anchor(rig2[1], rig2[2])
    fl, _, _ = B.lay_cell(be, r['mark'], K.patch(F[r['land']], pos), r['ox'] + round(ax2 - ax), r['oy'] + round(ay2 - ay))
    t.append(K.measure(fl, rig2, r['land'])[1]['p10'])
    sp = max(abs(x - worst) for x in t)
    k = key[n_of[i] - 1]; assert k['n'] == n_of[i] and k['mark'] == r['mark'] and k['place'] == r['place']
    c = dict(i=i, n=n_of[i], mark=r['mark'], floor=k['floor'], rig=r['rig'], place=r['place'], point=r['key'], worst_p10=worst, worst_patch=wp,
             record_worst_p10=rec[i]['worst_p10'], same_as_record=abs(worst - rec[i]['worst_p10']) < 1e-9, shown_p10=per[4],
             shift_x1=t[0], shift_y1=t[1], filter_linear=t[2], spread=round(sp, 3), all9=per)
    out['cells'].append(c); print(json.dumps({k_: c[k_] for k_ in ('i', 'n', 'mark', 'place', 'worst_p10', 'same_as_record', 'spread')}), flush=True)
out['ended'] = time.strftime('%H:%M:%S')
json.dump(out, open(W / 'line1_spread.json', 'w'), indent=1)
with open(W / 'LINE1-QV.tsv', 'w') as f:
    f.write('n\ti\tmark\tfloor\trider\tplace\tpoint\tworst_p10\tworst_patch\trecord_worst_p10\tsame_as_record\tshown_p10\tshift_x1\tshift_y1\tfilter_linear\tspread\tline1\n')
    for c in out['cells']:
        l1 = 'n/a (out cell)' if c['place'] == 'out' else ('PASS' if c['worst_p10'] >= 3.0 else 'UNDER 3.0')
        f.write('\t'.join(str(c[k_]) for k_ in ('n', 'i', 'mark', 'floor', 'rig', 'place', 'point', 'worst_p10', 'worst_patch', 'record_worst_p10',
                                                 'same_as_record', 'shown_p10', 'shift_x1', 'shift_y1', 'filter_linear', 'spread')) + '\t' + l1 + '\n')
