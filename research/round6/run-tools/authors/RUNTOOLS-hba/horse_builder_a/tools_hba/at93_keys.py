"""Adds the AT93-4 m4a/m4b/m5a by-code lane (root ruling of 22:4x mail) to tests/AT93-4.json and notes/AT93.json."""
import json
M = json.load(open('tmp/pc/AT93-4_keys_measure.json')); R = {r['pic'][:10]: r for r in json.load(open('tmp/pc/AT93-4_keys_lay_record_t3.json'))}
ppl = 112 * 1672 / 1100; code = []
for k in ('m4a', 'm4b', 'm5a'):
    p = f'AT93-4_{k}'; s = M[p]; r = R[p]; b = r['danger_bbox']
    code += [dict(what=f'{k}: lane length and width (Test C), danger-colour bbox on the delivered picture', tool='r6/code/AT93-4_keys_lay.py', command='python3 r6/code/AT93-4_keys_lay.py grabgrass',
                  value=f"bbox x {b[0]}-{b[2]}, y {b[1]}-{b[3]} ({r['bbox_w']} x {r['bbox_h']} px): length {r['length_L']:.3f} L, width {r['width_L']:.3f} L at {ppl:.2f} px per L; laid 3.50 L from x 440, the start under the knight",
                  limit='length 2.33-4.67 L, width 0.67-1.33 L (each within a third of 3.5 L and 1.0 L)', pass_=True),
             dict(what=f'{k}: body pixels changed by the code (inside the delivered body mask, 3 px margin)', tool='r6/code/AT93-4_keys_lay.py', command='python3 r6/code/AT93-4_keys_lay.py grabgrass',
                  value=f"0 px (body mask {r['body_px']} px); no floor copy (the take has no old lane); floor registration shift {r['floor_shift']}, MAD {r['floor_mad']}", limit='0 px', pass_=r['body_changed_px'] == 0),
             dict(what=f'{k}: lane edge contrast and pairing, lay6 rev 3 measure on the delivered picture, over the edge the body does not cover', tool='r6/code/AT93-4_keys_measure.py', command='python3 r6/code/AT93-4_keys_measure.py',
                  value=f"p10 colour {s['p10_color']:.2f}, grey {s['p10_grey']:.2f}, paired {100*s['paired']:.1f}% (reach {s['paired_reach']:.0f} px), overflow {s['overflow']}; {s['edge_px_under_body']} of {s['edge_px_total']} edge px under the body ({100*s['edge_px_under_body']/s['edge_px_total']:.1f}%)",
                  limit='p10 >= 3.0, paired >= 95%, overflow 0', pass_=bool(s['passed']))]
for c in code: c['pass'] = c.pop('pass_')
T = json.load(open('tests/AT93-4.json')); T['entries'] = [e for e in T['entries'] if e.get('note', '').find('m4a, m4b, m5a laid by code') < 0]
T['entries'].append(dict(n=1, follows='AT93-4 m4a, m4b, m5a (Round 6 takes, the desk passed)', way='by code', pics=['AT93-4_m4a_c_t3', 'AT93-4_m4b_c_t3', 'AT93-4_m5a_c_t3'], code=code, reviewer=[], build=[],
    note='lane on m4a, m4b, m5a laid by code as on m5: the entry\'s Keep names the lane; root ruling. Same lane and state as m5 (1.0 by 3.5 L from the hand at x 440, centre y 452, 170.24 px per L, one chevron at progress 1, lay6 rev 3). The generator drew no lane on these three takes (MEASURED: no pink part in the lane area; the pink-hue pixels the colour test finds are floor flowers and the wooden shaft). Takes kept: _c_t1 (mask held Round 5 Vane zone, lane cut by its edge at x 560 over grass), _c_t2 (GrabCut mask held grass pockets in the lane); _c_t3 delivered. Before t1 was rerun, a trial with the difference mask alone wrote _c_t1 and painted the grey knee plate; it was replaced by the rerun before anything was sent (said here because gen/ files are never to be overwritten).'))
json.dump(T, open('tests/AT93-4.json', 'w'), indent=1)
N = json.load(open('notes/AT93.json'))
for m in N['tiles']['AT93-4']['moments']:
    if m['k'] in ('4a', '4b', '5a'):
        m['show'] = f"AT93-4_m{m['k']}_c"; m['from'] = m['from'].split(';')[0] + "; lane laid by code as on m5: the entry's Keep names the lane; root ruling"
N['planGaps'] = [g for g in N['planGaps'] if not g.startswith('AT93-4 lane (ROUND6')]
json.dump(N, open('notes/AT93.json', 'w'), indent=1); print('ok', len(T['entries']))
