"""hba BD7 job 4 add-on (MEASURED): for every Bolt case, coverage of the tool's own ellipse band and footprint equality old vs new; writes the TSV."""
import sys, json, numpy as np, cv2 as cv
sys.path.insert(0, '/home/user/workspace/r6/code'); import BD7_check as B
N, O = B.N, B.O
R = json.load(open('/home/user/workspace/r6/m5c_check/BD7-CHECK.json')); rows = []
for e in R['b_bolt']:
    lo, ln, io, inn = B.pair(e['mark'], e['stage'], e['ppl'], e['pal'], e['land'])
    fpeq = bool(np.array_equal(np.asarray(lo.footprint, bool), np.asarray(ln.footprint, bool)))
    if 'note' in e:
        rows.append([e['mark'], e['stage'], e['ppl'], e['pal'], e['land'], 'no lit', e['changed_px'], '', '', '', '', '', '', '', fpeq, 'PASS' if e['changed_px'] == 0 and fpeq else 'FAIL', 'no lit stretch: 0 changed']); continue
    fp = np.asarray(ln.footprint, bool); _, _, core = N._rings(fp); lit = np.asarray(ln.bolt_lit, bool) & core
    r = N.bolt_lit_surround_px(e['ppl']); tb = (cv.dilate(np.uint8(lit), cv.getStructuringElement(cv.MORPH_ELLIPSE, (2*r+1, 2*r+1))) > 0) & ~lit & core
    rim = np.array(N.rgb(N.PALETTES[e['pal']][0])); unc = int((tb & ~np.all(inn == rim, -1)).sum())
    neutral = e['pal'] == 'neutral'
    hard = e['changed_outside_fp'] == 0 and e['lit_changed'] == 0 and e['changed_not_rim_colour'] == 0 and e['faint_far_changed'] == 0 and e['changed_outside_band'] == 0 and fpeq
    cov = (unc == 0) if not neutral else (e['changed_px'] == 0)
    v = 'PASS' if hard and cov else 'FAIL'
    why = ''
    if neutral: why = 'neutral: tool lays no surround (0 changed); rule names three palettes'
    elif abs(e['r_rule'] - e['r_tool']) > 0.01: why = f"width {e['width_top']}/{e['width_bottom']}/{e['width_tip']} px vs rule 2*ppl/80={e['r_rule']}: tool rounds to {e['r_tool']} (gap {round(e['r_rule']-e['r_tool'],2)} px, within 0.5; not judged by me)"
    rows.append([e['mark'], e['stage'], e['ppl'], e['pal'], e['land'], 'lit', e['changed_px'], e['changed_outside_band'], e['changed_outside_fp'], e['lit_changed'], e['changed_not_rim_colour'], e['faint_far_changed'], unc, f"{e['width_top']}/{e['width_bottom']}/{e['width_tip']}", fpeq, v, why])
hdr = ['mark', 'stage', 'ppl', 'palette', 'land', 'lit', 'changed_px', 'changed_outside_my_band(dt<=2ppl/80+0.5)', 'changed_outside_fp', 'lit_px_changed', 'changed_not_rim_rgb', 'changed_round_faint_away_from_lit', 'tool_band_px_not_rim', 'width_top/bottom/tip_px', 'footprint_equal_old_new', 'verdict', 'why']
with open('/home/user/workspace/r6/m5c_check/BD7-CHECK-b.tsv', 'w') as f:
    f.write('\t'.join(hdr) + '\n'); [f.write('\t'.join(map(str, r)) + '\n') for r in rows]
import collections; print(collections.Counter(r[15] for r in rows), collections.Counter((r[3], r[15]) for r in rows))
