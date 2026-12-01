#!/usr/bin/env python3
"""PAB44: LANDED.b18.proposed.json = root's M0b record revision 3 (de1d44ae) + UI86 plate 1 take 3.
Per UI86-n (n = 1..4): the take 2 plate1 entry gets shown false; a take 3 entry is put right after it,
verdict "unreviewed" (nobody has judged take 3 in a LANDED sense; a count is not an approval).
Writes r6/kit/out/pab44/LANDED.b18.proposed.json and LANDED.b18-differences.tsv. Nothing else."""
import json, hashlib, csv, copy, os
W = '/home/user/workspace'
R3 = W + '/r6/out/m5c/M0b_no_mark_regulars/LANDED.m0b.r3.root.json'
OUT = W + '/r6/kit/out/pab44/'
raw = open(R3, 'rb').read()
assert hashlib.sha256(raw).hexdigest().startswith('de1d44ae')
d = json.loads(raw)
assert (json.dumps(d, separators=(',', ':'), ensure_ascii=False) + '\n').encode() == raw
n = copy.deepcopy(d)
diffs = []
for k in (1, 2, 3, 4):
    t = 'UI86-%d' % k
    idx = [i for i, e in enumerate(n['pictures']) if e['tile'] == t and e['pic'] == t + '_plate1']
    takes = {n['pictures'][i]['take']: i for i in idx}
    assert sorted(takes) == [1, 2] and n['pictures'][takes[2]]['shown'] is True and n['pictures'][takes[1]]['shown'] is False
    i2 = takes[2]
    n['pictures'][i2]['shown'] = False
    diffs.append(('pictures[%d]' % i2, t + '_plate1 take 2', 'shown', 'true', 'false', 'take 3 is the shown plate'))
    f3 = 'clean/Rouge lite Game - Round 6 %s_plate1 take 3 - Clean - 1292x336.webp' % t
    e3 = {'tile': t, 'pic': t + '_plate1', 'take': 3, 'verdict': 'unreviewed', 'shown': True, 'file': f3,
          'reference': True, 'faults': []}
    n['pictures'].insert(i2 + 1, e3)
    diffs.append(('pictures[%d] (new; later entries move down by one)' % (i2 + 1), t + '_plate1 take 3', '(whole entry)', '(none)',
                  json.dumps(e3, separators=(',', ':'), ensure_ascii=False), 'by code, knight_builder_a KBA-B1; verdict unreviewed'))
out = (json.dumps(n, separators=(',', ':'), ensure_ascii=False) + '\n').encode()
open(OUT + 'LANDED.b18.proposed.json', 'wb').write(out)
# proof: removing the four new entries and setting shown back gives r3 byte for byte
back = copy.deepcopy(n)
back['pictures'] = [e for e in back['pictures'] if not (e['tile'].startswith('UI86-') and e['pic'].endswith('_plate1') and e['take'] == 3)]
for e in back['pictures']:
    if e['tile'].startswith('UI86-') and e['pic'].endswith('_plate1') and e['take'] == 2:
        e['shown'] = True
rev = (json.dumps(back, separators=(',', ':'), ensure_ascii=False) + '\n').encode() == raw
with open(OUT + 'LANDED.b18-differences.tsv', 'w', newline='') as fh:
    w = csv.writer(fh, delimiter='\t', lineterminator='\n')
    w.writerow(['where', 'picture', 'field', 'r3 (de1d44ae)', 'b18 proposed', 'why'])
    w.writerows(diffs)
res = {'r3_sha256': hashlib.sha256(raw).hexdigest(), 'r3_bytes': len(raw), 'b18_sha256': hashlib.sha256(out).hexdigest(),
       'b18_bytes': len(out), 'pictures_r3': len(d['pictures']), 'pictures_b18': len(n['pictures']), 'differences': len(diffs),
       'reverses_to_r3_byte_for_byte': rev, 'top_keys_same_order': list(d) == list(n), 'm5c_unchanged': d['m5c'] == n['m5c'],
       'retained_unchanged': d['retained'] == n['retained'], 'round_unchanged': d['round'] == n['round']}
json.dump(res, open(OUT + 'LANDED.b18-proof.json', 'w'), indent=1)
print(json.dumps(res, indent=1))
