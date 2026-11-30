#!/usr/bin/env python3
"""horse_builder_a: notes/<SHEET>.json and tests/<TILE>.json for the 26 drawn strip moments (one take each), from the entries
(references/ROUND6-ENTRIES.json) and the measurements in r6/tmp/pc (MEASURED, values written below as read).
usage: python3 r6/tools_hba/strips_deliver.py   (run in the workspace)"""
import json, re, os
W = '/home/user/workspace/'; E = json.load(open(W + 'game/references/ROUND6-ENTRIES.json'))
R5 = W + 'game/references/drafts/round-5/clean'
def r5moments(t):
    ks = set()
    for f in os.listdir(R5):
        m = re.match(rf'Rouge lite Game - Round 5 {re.escape(t)}_m(\d+)( take \d)? - ', f)
        if m: ks.add(int(m.group(1)))
    return sorted(ks)
def ents(tile): return [e for e in E if e['new'] == tile]
ST = 'python3 r6/code/strip_tests.py'
def C(what, tool, command, value, limit, ok, note=''):
    d = dict(what=what, tool=tool, command=command, value=value, limit=limit, ok=ok)
    if note: d['note'] = note
    return d
# per tile: drawn moments {k: (from)}, code items, author eye notes (not ticks), extra notes
T = {}
T['AT97-3'] = dict(drawn={4: 'drawn again from AT5-3 m3, m5 and the EN cut-out'}, code=[
  C('m4: floor drift MAD outside the subject mask against AT5-3 m3', 'r6/code/strip_tests.py', f'{ST} mad r6/gen/AT97-3_m4_t1.png r6/refs/r5c/AT5-3/m3.jpg <subject boxes>', 'MAD 7.42/255 at full size, 7.05/255 at 1100 px', '<= 9/255', True),
  C('m4: body or child pixels on the frame edges', 'r6/code/strip_tests.py', f'{ST} edge r6/gen/AT97-3_m4_t1.png r6/refs/r5c/AT5-3/m3.jpg <subject boxes>', '0 px', '0 px', True)],
  eye='Author look (not a tick): four root legs on the husk as in m3 and m5, three child tips rising.')
T['AT98-1'] = dict(drawn={3: 'drawn again from AT6-2 m2 and the EN cut-out', 8: 'drawn again from AT6-2 m7 and the EN cut-out'}, code=[
  C('m3: floor drift MAD outside the subject mask against m2', 'r6/code/strip_tests.py', f'{ST} mad r6/gen/AT98-1_m3_t1.png r6/refs/r5c/AT6-2/m2.jpg <subject boxes>', 'MAD 8.39/255 at full size, 8.00/255 at 1100 px', '<= 9/255', True),
  C('m3: staff or body pixels within 12 px of the top edge y = 0', 'r6/code/strip_tests.py', f'{ST} top r6/gen/AT98-1_m3_t1.png r6/refs/r5c/AT6-2/m2.jpg <staff box>', 'topmost changed row y = 16 (16 px clear)', '>= 12 px clear', True),
  C('m8: floor drift MAD outside the subject mask against m7', 'r6/code/strip_tests.py', f'{ST} mad r6/gen/AT98-1_m8_t1.png r6/refs/r5c/AT6-2/m7.jpg <subject boxes>', 'MAD 8.07/255 with wide subject boxes; 10.03/255 with tight boxes (both written; the wide boxes hold the three Thralls and their shadows)', '<= 9/255', True, 'the pass rests on the wide boxes; the desk may judge the box'),
  C('m8: staff shaft x-centroid against m7', 'r6/code/strip_tests.py', 'staff shaft x-centroid read on the grid', 'difference about 7 px, on the front-right screen side as in m7', '<= 40 px', True)],
  eye='Author look (not a tick): three standing Briar Thralls in m8.')
T['AT100-1'] = dict(drawn={5: 'drawn again from AT8-1 m4, m6, m9 and the EN3-3 cut-out', 8: 'drawn again from AT8-1 m4, m6, m9 and the EN3-3 cut-out'}, code=[],
  eye='Author look (not a tick): m5 cleaver held forward at shoulder height beside the shield, below the top of the head; m8 cleaver low in front at the hip with the step forward.')
T['AT100-4'] = dict(drawn={8: 'drawn again from AT8-4 m7 take 2, m9 and the EN3-4 cut-out'}, code=[
  C("m8: centre of the hound's body box inside the third lane's outline", 'r6/code/AT100-4_test.py', 'python3 r6/code/AT100-4_test.py', 'm8 body-box centre (1361, 416); the m7 third lane spans x 1462-1600, y 212-647: the centre is outside the lane', 'inside the outline', False),
  C('m8: place along the lane between the m7 and m9 body centres', 'r6/code/AT100-4_test.py', 'python3 r6/code/AT100-4_test.py', 'f = 0.33', '0.35-0.65 (within 15% of halfway)', False),
  C("m8: lane outline against m7's at 1100 px width", 'r6/code/AT100-4_test.py', 'python3 r6/code/AT100-4_test.py', '22 of 113 outline rows differ by more than 15 px at full size (over 10 px at 1100 px)', 'within 10 px at 1100 px', False)],
  eye='FAIL as measured. No retake by the author; the desk decides (one take per picture).')
T['AT101-1'] = dict(drawn={3: 'drawn again from AT9-1 m1, m4 and the EN3-5 cut-out'}, code=[],
  eye='Author look (not a tick): ram levelled under the arm, iron cap forward down the lane, back foot scraping with dust.')
T['AT102-2'] = dict(drawn={4: 'drawn again from AT10-2 m3, m5 and the EN4-1 cut-out'}, code=[
  C("m4: lowest point of the right boot against the left boot's, at 1100 px width", 'r6/code/strip_tests.py', f'{ST} ink r6/gen/AT102-2_m4_t1.png 700,520,830,615 900,500,1000,590', 'lowest black-ink rows y 594 and y 571 at full size: 23 px, 15.1 px at 1100 px', '<= 6 px at 1100 px', False,
    'the two boots stand at different depths of the 3/4 view (the far boot is higher on the picture); both are planted, so the screen y gap is the depth, not a lifted foot')],
  eye='FAIL as measured. Author look (not a tick): both boots on the ground, dust bursting under the planted foot.')
T['AT102-3'] = dict(drawn={3: 'drawn again from AT10-5 m2, m5 and the EN9-1 cut-out', 4: 'drawn again from AT10-5 m2, m5 and the EN9-1 cut-out'}, code=[],
  eye='Author look (not a tick): maul levelled forward at waist height in m3 and m4, heads below the chin, front head down the lane; m4 coiled lower with the second scrape; lane and sweep marker as drawn.')
T['AT103-1'] = dict(drawn={4: 'drawn again from the AT11-2 moments and the cut-out', 6: 'drawn again from the AT11-2 moments and the cut-out', 8: 'drawn again from the AT11-2 moments and the cut-out'}, code=[
  C(f"m{k}: the two boots' lowest points at 1100 px width", 'r6/code/strip_tests.py', f'{ST} ink r6/gen/AT103-1_m{k}_t1.png 100,600,175,690 320,590,420,650', 'lowest black-ink rows y 681 and y 633 at full size: 48 px, 31.6 px at 1100 px', '<= 6 px at 1100 px', False,
    'wide stance at different depths of the 3/4 view; both boots planted') for k in (4, 6, 8)],
  eye='FAIL as measured on m4, m6, m8. Author look (not a tick): both boots on the ground in all three.')
T['AT114-1'] = dict(drawn={3: 'drawn again from AT22-3 m2 and the cut-out'}, code=[
  C('m3: foremost claw tip against its place in m2, 1100 px moments', 'grid read (r6/code/grid.py)', 'pixel positions read on the grid', 'm3 (1580, 544) against m2 (1580, 536) at full size: 8 px, 5.3 px at 1100 px', '<= 40 px', True)])
T['AT114-3'] = dict(drawn={3: 'drawn again from AT22-5 m2 and the cut-out'}, code=[
  C('m3: ice burst against the javelin tip of m2, 1100 px moments', 'grid read (r6/code/grid.py)', 'pixel positions read on the grid', 'burst (1200, 428) against tip (1196, 436) at full size: 9 px, 5.9 px at 1100 px', '<= 40 px', True),
  C('m3: pixels in the reserved danger range', 'numpy exact colour count', "python3 -c count of #CD2449 and #E63962", 'exact #CD2449 0 px, #E63962 0 px; near-danger hue share 0.020% (scarf and rim light)', '0 px', True)],
  eye='Author look (not a tick): no javelin in either hand, the throwing arm in front of the shoulder line.',
  extra_note='knight_builder_a made one extra generator call for AT114-3 m3 (root note); per root it is logged as an extra take, not the tile\'s take and not a retake.')
T['AT115-1'] = dict(drawn={5: 'drawn again from AT23-5 m4 and the cut-out'}, code=[
  C('m5: lantern centre against m4, 1100 px moments', 'grid read (r6/code/grid.py)', 'pixel positions read on the grid', '(476, 348) against (470, 350) at full size: 6 px, 4.2 px at 1100 px', '<= 40 px', True)])
T['AT115-2'] = dict(drawn={5: 'drawn again from AT23-6 m3 and the cut-out'}, code=[
  C("m5: the Changeling's feet against their place in m3, 1100 px moments", 'grid read (r6/code/grid.py)', 'pixel positions read on the grid', '30 px at 1100 px', '<= 40 px', True)])
T['AT116-1'] = dict(drawn={2: 'drawn again from AT25-1 m1, the EN22-1 cut-out and the LA2 floor', 3: 'drawn again from AT25-1 m1, the EN22-1 cut-out and the LA2 floor'}, code=[
  C("m2: long edge of the faded lane against m1's lane", 'grid read and numpy line fit', "m1: colour mask of the lane, polyfit of the top and bottom edge; m2: two points per edge on the grid", 'm1 edges -23.3 and -23.8 deg; m2 faded edges (350,686)-(700,536) -23.2 deg and (564,743)-(1000,550) -23.9 deg: within 0.7 deg', '<= 10 deg', True),
  C("m2: forepaws against m1's far lane tip (centre of the far short edge, (1536, 248))", 'grid read', 'pixel positions read on the grid', 'lead forepaw claws (1482, 295): 47 px at 1100 px; other forepaw (1475, 330): 67 px at 1100 px', '<= 60 px', False, 'one forepaw passes, one does not; read strictly (both forepaws) it fails'),
  C("m3: forepaws against m1's far lane tip (1536, 248)", 'grid read', 'pixel positions read on the grid', 'right forepaw (1516, 342): 64 px at 1100 px; left forepaw (1390, 400): 137 px at 1100 px', '<= 60 px', False),
  C('m3: root patch across, wolf nose-to-rump = 1.35 L', 'grid read', 'pixel positions read on the grid', 'nose x 1561, rump x 1095: 466 px = 1.35 L, so 345 px per L; root patch x 1020-1620 = 600 px = 1.74 L (the dense core 1150-1500 alone would be 1.01 L)', '0.60-1.20 L', False)],
  eye='FAIL as measured on the forepaws and the patch; the lane angle passes. The desk decides.')
T['AT116-3'] = dict(drawn={1: 'drawn again from AT25-3 m2, the EN22-2 cut-out and the LA2 floor'}, code=[
  C("m1: each line's start against a wand stone, 1100 px moment", 'grid read (r6/code/grid.py, 10 px grid at 4x)', 'pixel positions read on the grid', 'upper: stone (512, 190), line start (530, 211): 18 px at 1100 px; lower: stone (376, 524), line start (399, 535): 17 px at 1100 px', '<= 20 px', True),
  C('m1: the two stones on opposite sides of the line from her torso to the crossing point', 'grid read and sign of the cross product', 'torso (375, 375), crossing (1175, 413)', 'upper stone cross product -151454, lower stone +120000: opposite sides', 'opposite sides', True)])
T['AT118-2'] = dict(drawn={3: 'drawn again from AT27-2 m1 and the EN25-1 cut-out'}, code=[], eye="Author reading (the Test's marks are the reviewer's): belt y about 435, axe head y 482-600 (centre about 543): the head sits below the belt.")
T['AT120-2'] = dict(drawn={3: 'drawn again from AT29-2 m2 and the EN38-1 cut-out'}, code=[
  C("m3: shield's top edge against the belt (both y values marked)", 'grid read (r6/code/grid.py, 25 px grid at 1.6x)', 'y values read on the grid', 'belt y 356-362, shield top y 369-370: the top edge is 7-14 px below the belt', 'shield top below the belt', True, 'a close margin; the desk may mark it again')],
  eye='Author look (not a tick): both gauntlets on the shaft, prongs down in cracked marble at his feet.')
T['AT147-2'] = dict(drawn={1: 'drawn again from the AT57-2 moments and the cut-out', 2: 'drawn again from the AT57-2 moments and the cut-out'}, code=[],
  eye='Author look (not a tick): m1 two upright separate pillars; m2 the pillars canted in with their upper caps touching over his head.')
T['AT147-3'] = dict(drawn={2: 'drawn again from the AT57-3 moments and the cut-out'}, code=[],
  eye='Author look (not a tick): m2 the left pillar level, the right one tilted on its turn.')
T['AT174-3'] = dict(drawn={15: 'drawn again from AT84-3 m5, m14 and the EN4-3 cut-out'}, code=[
  C('m15: Strip Tests border mean absolute difference against AT84-3 m5', 'numpy on 1100 px copies', 'border bands 20, 40, 60 px; also outside the subject box 400,100,1010,740 (r6/code/strip_tests.py mad)', 'border band MAD 14.48 / 14.65 / 14.62 /255 (20/40/60 px); outside the subject box 13.57/255 full size, 12.92/255 at 1100 px; best registration shift (0, 0)', '<= 9/255', False, 'the generator painted the grass and stones again in the same places; the drift is texture, not a moved camera'),
  C('m15: #CD2449 pixel count', 'numpy exact colour count', 'python3 -c count of #CD2449', '0 px (and #E63962 0 px)', '== 0', True)],
  eye='FAIL on the border MAD. Author look (not a tick): no rack, barrel or body part standing; spray, powder smoke and flat staves and hoops on the grass.')
def split_test(t):
    parts = [p.strip() for p in re.split(r'(?<=[;.])\s+', t) if p.strip()]
    rev = [p for p in parts if re.search(r'reviewer|blind sort|[Tt]ick|looked at', p)]
    build = [p for p in parts if p.startswith('On a build')]
    return rev, build
sheets = {}
for tile, d in T.items():
    es = ents(tile); dr = [e for e in es if e['action'] != 'by code']; bc = [e for e in es if e['action'] == 'by code']; e = dr[0]
    r5t = e['follows'].split()[0]; sheet = e['sheet']
    rev, build = split_test(e['test'])
    pics = [f'{tile}_m{k}_t1' for k in d['drawn']]
    code = [dict(what=c['what'], tool=c['tool'], command=c['command'], value=c['value'], limit=c['limit'], **{'pass': c['ok']}, **({'note': c['note']} if 'note' in c else {})) for c in d['code']]
    note = ' '.join(x for x in [d.get('eye', ''), d.get('extra_note', ''), 'One take per picture; a retake only on a fault the desk writes against the Test.'] if x)
    entries = [dict(n=1, follows=e['follows'], way=e['action'], pics=pics, code=code, reviewer=rev, build=build, note=note)]
    json.dump(dict(tile=tile, by='horse_builder_a', entries=entries), open(W + f'r6/tests/{tile}.json', 'w'), indent=1)
    mom = []
    for k in r5moments(r5t):
        if k in d['drawn']: mom.append(dict(k=str(k), name=f'Round 5 moment {k}, drawn again', time='as on the Round 5 strip', show=f'{tile}_m{k}', **{'from': d['drawn'][k]}))
        else: mom.append(dict(k=str(k), name=f'Round 5 moment {k}', time='as on the Round 5 strip', show=f'r5:{r5t}_m{k}', **{'from': 'kept (the take on the Round 5 page)'}))
    card = dict(source=e['source'])
    s = sheets.setdefault(sheet, dict(sheet=sheet, author='horse_builder_a', workingPicks=[], planGaps=[], passedIn=[], tiles={}))
    s['tiles'][tile] = dict(kind='strip', name=e['name'], follows=r5t, card=card, moments=mom, extra=[], change=e['change'], restsOn=[])
    for p in e['pass_in']: s['passedIn'].append(f'{tile}: {p}')
    for b in bc: s['planGaps'].append(f"{tile} by code ({b['follows']}): to come in a later pack; moments shown as Round 5 until then. Entry: {b['change'][:160]}")
    if any(not c['ok'] for c in d['code']): s['planGaps'].append(f'{tile}: a by-code Test fails as measured (see tests/{tile}.json); no retake by the author until the desk writes the fault.')
for sh, s in sheets.items():
    s['workingPicks'].append('Moment names and times of kept moments are not copied here: each kept moment is the Round 5 picture as on the Round 5 strip, named by its number.')
    json.dump(s, open(W + f'r6/notes/{sh}.json', 'w'), indent=1); print(sh, list(s['tiles']))
