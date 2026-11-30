#!/usr/bin/env python3
"""B8 table of readings from the take-2 records and B8_proofs.json -> r6/outbox/kbb-B8/B8-readings.md"""
import json, glob, os
WS = '/home/user/workspace'
P = json.load(open(f'{WS}/r6/tests/boxes/B8_proofs.json'))


def short(m):
    out = []
    for k in ('length_L', 'width_L', 'r_min_L', 'r_max_L', 'radius_L', 'fan_deg', 'axis_deg', 'heading_deg', 'angle_from_deg', 'angle_to_deg'):
        if k in m and m[k] is not None:
            out.append(f"{k.replace('_L', '').replace('_deg', '')} {m[k]}")
    return ', '.join(out)


rows = []
for rp in sorted(glob.glob(f'{WS}/r6/tests/boxes/AT14[2-9]-*_t2_record.json') + glob.glob(f'{WS}/r6/tests/boxes/AT150-*_t2_record.json')):
    r = json.load(open(rp)); name = os.path.basename(r['out'])
    marks = {}
    for p in r['panels']:
        for l in p['layers']:
            marks.setdefault(l['name'], (l['state'], short(l['measured'])))
    mk = '; '.join(f"{n} ({s}): {v}" for n, (s, v) in marks.items()) or 'no hurt mark (harmless plate)'
    live = ' / '.join(str(p['live_px']) for p in r['panels'])
    rim = P['circle']['every new plate'][name]
    vd = 'n/a: by design this plate draws no 8 L rim' if all(o is None for o in rim['panels']) else rim['verdict']
    rims = ', '.join('%.2f x %.2f' % tuple(o['semi']) if o else 'no rim line (old rim gone)' for o in rim['panels'])
    cap = P['text']['every new plate'][name]['cap90_px']
    ch = ' '.join(r['changes_from_take1'] + ['Pick: ' + x for x in r['working_picks']]) or '-'
    rows.append(f"| {r['pic']}_t2 | {r['caption']} | {len(r['panels'])} ({r['grid'][0]}x{r['grid'][1]}), {r['size'][0]}x{r['size'][1]} | {mk} | {live} | {rims} ({vd}) | {cap} | {ch} |")

hdr = """# B8 readings: AT142 to AT150 arena plates, take 2 (knight_builder_b)

All plates: 96.4 px per L, panel 1680x2640, arena centre (840,1320) in the panel, rim 8.00 L = 771.2 px, a true circle, flat to the screen, no squash (LR230, LR164). Measures are MEASURED from the exact masks in each record (r6/tests/boxes/<code>_t2_record.json). Rim = ellipse fitted to the cream rim stroke of every panel (semi-axes px). Cap = 90% letter height (px) of the smallest text (the first footer line, set in the notes font with capitals and digits) with the sheet at 1600 px on its long side, Round 6 cap_height.py.

## Proofs (LR229 point 1)

| Test | Reading | Must | Verdict |
|---|---|---|---|
"""
c = P['circle']; t = P['text']
pr = []
for k in ('old AT145-1_plate1 take 1 (clean webp 1440x810)', 'dummy circle r=771.2', 'dummy squash 0.55', 'new AT145-1_plate1_t2'):
    f, must, v = c[k][:3]
    pr.append(f"| Circle: {k} | semi-axes {f['semi_minor_px']} x {f['semi_major_px']} px, ratio {f['ratio']} | {must} | {v} |")
k = 'AT147-3_m3_c (out of scope, read only)'
if k in c:
    f = c[k][0]; pr.append(f"| Circle: {k} | {f['semi_minor_px']} x {f['semi_major_px']} px, ratio {f['ratio']} | already true | {c[k][2]}, left alone |")
pr.append(f"| Text: old AT151-1_plate1_t1 notes | cap {t['old AT151-1_plate1_t1 notes (must fail)'][0]} px | fail | {t['old AT151-1_plate1_t1 notes (must fail)'][1].split()[-1]} |")
pr.append(f"| Text: code dummy, DejaVu 12 px on a 1600 px sheet | cap {t['dummy DejaVu 12 px at 1600 (must pass)'][0]} px | pass | {t['dummy DejaVu 12 px at 1600 (must pass)'][1].split()[-1]} |")
tol = f"\nTolerances: circle, each semi-axis within 1.0 px of 771.2 and ratio within 0.002 of 1 (the order's 1 px). Text: {t['rule']}\n\nThe old AT145-1 plate reads 0.476, below the stated 0.55 squash: the clean webp is 1440x810, so take 1 was also stretched in the resize. Either way it fails as squashed.\n\n## Plates\n\n| Plate | Caption (for under the picture) | Panels, size | Marks (MEASURED) | Live px per panel | Rim fit px | Cap px | Changes from take 1, picks |\n|---|---|---|---|---|---|---|---|\n"
os.makedirs(f'{WS}/r6/outbox/kbb-B8', exist_ok=True)
open(f'{WS}/r6/outbox/kbb-B8/B8-readings.md', 'w').write(hdr + '\n'.join(pr) + tol + '\n'.join(rows) + '\n')
print(len(rows), 'rows')
