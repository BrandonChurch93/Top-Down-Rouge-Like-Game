import json
R = {t: {r['pic']: r for r in json.load(open(f'tmp/pc/{t}_lay_record.json'))} for t in ('AT93-2', 'AT93-4')}
M3 = json.load(open('tmp/pc/PILOT_measure_rev3.json')); R3 = json.load(open('tmp/pc/AT93-3_lay_record.json'))
def edge_item(t, k):
    m = M3[f'{t}_m{k}']
    return dict(what=f'm{k}: lane edge contrast and pairing, lay6 rev 3 measure on the delivered picture, over the edge the body does not cover',
                tool='r6/code/PILOT_measure.py', command='python3 r6/code/PILOT_measure.py',
                value=f"p10 colour {m['p10_color']:.2f}, grey {m['p10_grey']:.2f}, paired {m['paired']*100:.1f}% (reach {m['paired_reach']:.0f} px), overflow {m['overflow']}; {m['edge_px_under_body']} of {m['edge_px_total']} edge px under the body ({m['under_body_share']*100:.1f}%)",
                limit='p10 >= 3.0, paired >= 95%, overflow 0', pass_=m['passed'])
def body_item(t, k):
    r = R[t][f'{t}_m{k}_c']
    return dict(what=f'm{k}: body pixels changed by the code (inside the delivered body mask, 3 px margin)', tool='r6/code/PILOT_lay.py',
                command=f'python3 r6/code/PILOT_lay.py {t}', value=f"{r['body_changed_px']} px (body mask {r['body_px']} px); floor copy shift {r['floor_shift']}, floor MAD {r['floor_mad']}",
                limit='0 px', pass_=r['body_changed_px'] == 0)
def fix(d):
    d['pass'] = d.pop('pass_'); return d
# AT93-2
codes = []
for k in range(1, 6):
    r = R['AT93-2'][f'AT93-2_m{k}_c']; b = r['danger_bbox']
    codes.append(fix(dict(what=f'm{k}: lane width over length, danger-colour bbox on the delivered picture (pixels the code changed, 10%-peak core)',
                          tool='r6/code/PILOT_lay.py', command='python3 r6/code/PILOT_lay.py AT93-2',
                          value=f"bbox x {b[0]}-{b[2]}, y {b[1]}-{b[3]} ({r['bbox_w']} x {r['bbox_h']} px): ratio {r['ratio']:.4f}; width {r['width_L']:.3f} L, length {r['length_L']:.3f} L at 186.875 px per L",
                          limit='ratio 0.20 within 5% (0.190-0.210); width 1.6 L within a third (1.07-2.13 L)', pass_=abs(r['ratio'] - 0.2) <= 0.01 and 1.6 * 2 / 3 <= r['width_L'] <= 1.6 * 4 / 3)))
    codes.append(fix(body_item('AT93-2', k))); codes.append(fix(edge_item('AT93-2', k)))
t2 = dict(tile='AT93-2', by='horse_builder_a', entries=[dict(n=1, follows='AT1-2 m1-m5', way='by code', pics=[f'AT93-2_m{k}_c_t1' for k in range(1, 6)], code=codes,
          reviewer=[], build=[], note="px per L from the drawn ends of the Round 5 lane (start x 100, end x 1595: 1495 px over the card's 8 L = 186.875 px per L), allowed by root's ruling. Body width by the 50 px grid about 270 px = 1.44 L, inside a third of 1.6 L. Card B1's two chevrons ride the sweep: the tool lays one motion per call, so the chevron paint of a second lay (the pixels where --motion chevrons and --motion none differ) is put over the sweep lay. The sweep fill is the tool's crimson. Old lane removed outside the new lane by floor copied from m9 (take 2 left of x 800); floor MAD per moment 11.28 / 8.07 / 7.89 / 7.88 / 15.35.")])
json.dump(t2, open('tests/AT93-2.json', 'w'), indent=1)
# AT93-4
t4 = json.load(open('tests/AT93-4.json')); codes = []
for k in range(1, 6):
    r = R['AT93-4'][f'AT93-4_m{k}_c']; b = r['danger_bbox']
    codes.append(fix(dict(what=f'm{k}: lane length and width, danger-colour bbox on the delivered picture', tool='r6/code/PILOT_lay.py', command='python3 r6/code/PILOT_lay.py AT93-4',
                          value=f"bbox x {b[0]}-{b[2]}, y {b[1]}-{b[3]} ({r['bbox_w']} x {r['bbox_h']} px): length {r['length_L']:.3f} L, width {r['width_L']:.3f} L at 170.24 px per L",
                          limit='length 2.33-4.67 L, width 0.67-1.33 L (each within a third of 3.5 L and 1.0 L)', pass_=3.5 * 2 / 3 <= r['length_L'] <= 3.5 * 4 / 3 and 2 / 3 <= r['width_L'] <= 4 / 3)))
    codes.append(fix(body_item('AT93-4', k))); codes.append(fix(edge_item('AT93-4', k)))
e = t4['entries'][0]; assert e['way'] == 'by code'
e.update(pics=[f'AT93-4_m{k}_c_t1' for k in range(1, 6)], code=codes, note="px per L STATED by the entry: 112 at 1100 px, 170.24 at full size 1672. Lane laid from the hand (start x 440, centre y 452), heading 0. Card V2: one chevron runs from hand to lane end, laid with --motion chevrons --chevron-gap 0 (the tool's pair on one place). Vane passes over the lane's start: his own pixels are kept and the lane goes under him, so on m1, m3 and m5 the bbox starts right of x 440 (length 3.47, 3.07, 2.92 L). Old lane removed outside the new lane by floor copied from the median of m6-m12; floor MAD per moment 10.67 / 5.61 / 5.81 / 6.32 / 7.11.")
json.dump(t4, open('tests/AT93-4.json', 'w'), indent=1)
# AT93-3
t3 = json.load(open('tests/AT93-3.json')); t3['entries'] = [x for x in t3['entries'] if x.get('way') != 'by code']
codes = []
for k in (5, 6, 7, 8):
    r = R3[f'AT93-3_m{k}']; ms = r['measure_rev3']
    if k > 5:
        codes.append(dict(what=f'm{k}: ring centre (centroid of the pixels the code changed) against m5', tool='r6/code/AT93-3_lay.py', command='python3 r6/code/AT93-3_lay.py',
                          value=f"centroid ({r['centroid'][0]}, {r['centroid'][1]}), {r['centre_offset_from_m5_px']} px from m5", limit='within 5 px', **{'pass': r['centre_offset_from_m5_px'] <= 5}))
    codes.append(dict(what=f'm{k}: ring colour outside the danger hue', tool='r6/code/AT93-3_lay.py', command='python3 r6/code/AT93-3_lay.py',
                      value=f"{r['danger_hue_px']} danger-hue px and {r['exact_danger_px']} px of #CD2449 / #E63962 among {r['changed_px']} changed px", limit='0', **{'pass': r['danger_hue_px'] == 0 and r['exact_danger_px'] == 0}))
    codes.append(dict(what=f'm{k}: mark edge, lay6 rev 3 measure', tool='r6/tools/lay6.py', command=f'python3 r6/tools/lay6.py measure gen/AT93-3_m{k}_c_t1.png gen/AT93-3_m{k}_t1.png tmp/pc/AT93-3_m{k}_mask.png --scale 593 --dark-px 20 --light-px 10',
                      value=f"p10 colour {ms['p10_color']:.2f}, grey {ms['p10_grey']:.2f}, paired {ms['paired']*100:.1f}% (reach {ms['paired_reach']:.0f} px), overflow {ms['overflow']}", limit='p10 >= 3.0, paired >= 95%, overflow 0', **{'pass': ms['passed']}))
c5 = R3['AT93-3_m5']
t3['entries'].append(dict(n=2, follows='AT1-3 m5-m8', way='by code', pics=[f'AT93-3_m{k}_c_t1' for k in (5, 6, 7, 8)], code=codes, reviewer=[], build=[],
     note=f"Mark projected onto the strip's ground: px per L 593, squash 0.55. px per L MEASURED on the Round 5 m1 Cone (apex 695,565 to arc middle 1140,545 = 445 px for the card's 0.75 L); check: the Round 5 m5 ring is 533 px wide, 0.90 L at 593 px per L is 534 px. Squash MEASURED on the Round 5 m5 ring (293 px tall over 533 wide). Laid with lay6 shape root-circle (radius 0.45 L) because the --mark FX15-1 preset is the fixture at 96.4 px per L. Edges projected with the squash (dark 20, light 10 px instead of 37 and 18) so the amber face shows. Centre placed at (1023, 522), the middle of the Round 5 m5 ring's extremes; the delivered ring's changed-pixel centroid is ({c5['centroid'][0]}, {c5['centroid'][1]}) because the four arcs are not symmetric. The entry's 'about 110 px, about 0.3 L' gives 367 px per L; that figure is not used. Laid on the R6 takes (the by-code step follows the drawing)."))
json.dump(t3, open('tests/AT93-3.json', 'w'), indent=1)
for t in ('AT93-2', 'AT93-3', 'AT93-4'):
    d = json.load(open(f'tests/{t}.json')); print(t, [(e['n'], e['way'], sum(c['pass'] for c in e['code']), len(e['code'])) for e in d['entries']])
