#!/usr/bin/env python3
"""knight_builder_b, KBB28: read the eight KBB27 lays with the corner-join check and write the TSVs (lay | seam | reading | tolerance | bin).
Only the readings the proof held for judge (E_P edge lines, E_T thickness). E_C colour did not hold on the must-pass control, so it is
written with its numbers and bin 'not judged (colour reading not proved)'. A tie is binned 'not judged (tie: to three blind readers)'."""
import json, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import kbb28_cornercheck as cc
UNIT = dict(P='px', T='px', C='of 255'); NAME = dict(P='E_P edge-line step', T='E_T thickness step', C='E_C colour step'); ABS = dict(P=cc.A_P, T=cc.A_T, C=cc.A_C)
def tol(r, k):
    q75, q95 = r['tol_' + k]; A = ABS[k]
    return f"pass <= {q75} or < {A / 2:g}; fault > {q95} and >= {A:g}; tie between ({UNIT[k]})"
def b(v): return {'pass': 'passed', 'fault': 'fault', 'tie': 'not judged (tie: to three blind readers)'}[v]
def tsv_rows(name, rows, extra=None):
    out = []
    for r in rows:
        if r['bin'] == 'not judged' and 'E_P' not in r:
            out.append([name, r['seam'], 'all', '-', f"not judged ({r['why']})"]); continue
        pv = r['per_reading']
        for k in 'PT': out.append([name, r['seam'], f"{NAME[k]} {r['E_' + k]} {UNIT[k]}", tol(r, k), b(pv[k])])
        out.append([name, r['seam'], f"{NAME['C']} {r['E_C']} {UNIT['C']} (would read: {pv['C']})", tol(r, 'C'), 'not judged (colour reading not proved)'])
        g = 'fault' if 'fault' in (pv['P'], pv['T']) else ('passed' if pv['P'] == pv['T'] == 'pass' else 'not judged (tie: to three blind readers)')
        out.append([name, r['seam'], 'seam (edge lines and thickness)', 'fault if either reading faults; passed if both pass', g] + ([extra(r)] if extra else []))
    return out
if __name__ == '__main__':
    D = json.load(open('/tmp/p27/lay_m2/lays.json'))['lays']; P = json.load(open('/tmp/p27/parts_meas2/parts.json')); allrows, js = [], {}
    for e in D:
        pe = P[e['part']]; rows = cc.read_lay('/tmp/p27/lay_m2/' + e['picture'], e, '/tmp/p27/parts_meas2/' + pe['file'], pe, '/tmp/p28/under/' + e['picture'])
        js[e['lay']] = dict(part=e['part'], band_scale=e['band']['scale'], picture_sha256=e['picture_sha256'], seams=rows)
        allrows += tsv_rows(f"{e['lay']} {e['part']} {e['band']['scale']}", rows)
    json.dump(js, open('/tmp/p28/readings_kbb27.json', 'w'), indent=1, default=float)
    with open('/tmp/p28/readings_kbb27.tsv', 'w') as f:
        f.write('lay\tseam\treading\ttolerance\tbin\n'); [f.write('\t'.join(map(str, r)) + '\n') for r in allrows]
    pr = json.load(open('/tmp/p28/proof.json')); rows = []
    by = {}
    for r in pr: by.setdefault(r['control'], []).append(r)
    for c, rs in by.items():
        for row in tsv_rows(c, rs, extra=lambda r: f"want {r['want']}"): rows.append(row)
    with open('/tmp/p28/proof_controls.tsv', 'w') as f:
        f.write('lay\tseam\treading\ttolerance\tbin\twant\n'); [f.write('\t'.join(map(str, r)) + ('\n' if len(r) == 6 else '\t\n')) for r in rows]
    print(len(allrows), 'reading rows;', len(rows), 'proof rows')
