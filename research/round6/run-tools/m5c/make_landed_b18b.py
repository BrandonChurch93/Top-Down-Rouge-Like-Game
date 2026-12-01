#!/usr/bin/env python3
"""PAB45 Q1 (root 7:16 PM MT): LANDED.b18b.proposed.json = LANDED.b18 (79357a12) plus "evidenceOnly": true on the
four UI86-n plate 1 take 2 entries (root's working pick 120 (b)). The key goes where the other 79 evidenceOnly
keys sit: after "reference", before "faults". b18 is kept. Also counts, in data6.b18c (bb162691), the four plate 1
take 2 extras that already carry evidenceOnly, and the takes record of the same plates."""
import json, hashlib, csv, copy, re
W = '/home/user/workspace'; OUT = W + '/r6/kit/out/pab44/'
B18 = OUT + 'LANDED.b18.proposed.json'; D6 = '/dev/shm/pab42c/data6.b18c.proposed.js'
raw = open(B18, 'rb').read(); assert hashlib.sha256(raw).hexdigest().startswith('79357a12')
dj = lambda o: (json.dumps(o, separators=(',', ':'), ensure_ascii=False) + '\n').encode()
d = json.loads(raw); assert dj(d) == raw
n = copy.deepcopy(d); diffs = []
for k in (1, 2, 3, 4):
    t = 'UI86-%d' % k
    idx = [i for i, e in enumerate(n['pictures']) if e['pic'] == t + '_plate1' and e['take'] == 2]
    assert len(idx) == 1; i = idx[0]; e = n['pictures'][i]
    assert 'evidenceOnly' not in e and list(e)[-2:] == ['reference', 'faults']
    ne = {}
    for kk, v in e.items():
        if kk == 'faults':
            ne['evidenceOnly'] = True
        ne[kk] = v
    n['pictures'][i] = ne
    diffs.append(('pictures[%d]' % i, t + '_plate1 take 2', 'evidenceOnly', '(absent)', 'true',
                  'root 7:16 PM MT Q1, working pick 120 (b): the record says what the page says'))
out = dj(n); open(OUT + 'LANDED.b18b.proposed.json', 'wb').write(out)
back = copy.deepcopy(n)
for e in back['pictures']:
    if e['pic'].startswith('UI86-') and e['pic'].endswith('_plate1') and e['take'] == 2:
        e.pop('evidenceOnly')
rev = dj(back) == raw
with open(OUT + 'LANDED.b18b-differences.tsv', 'w', newline='') as fh:
    w = csv.writer(fh, delimiter='\t', lineterminator='\n')
    w.writerow(['where', 'picture', 'field', 'b18 (79357a12)', 'b18b proposed', 'why']); w.writerows(diffs)
# data6.b18c counts
s = open(D6, encoding='utf-8').read(); d6h = hashlib.sha256(s.encode()).hexdigest()
page = {}
for k in (1, 2, 3, 4):
    t = 'UI86-%d' % k
    ex = len(re.findall(r'"code": "%s_plate1", "comparisonOnly": false, "evidenceOnly": true' % t, s))
    j = s.find('"%s_plate1": {' % t); obj, _ = json.JSONDecoder().raw_decode(s, j + len('"%s_plate1": ' % t))
    page[t] = {'plate1_take2_extra_with_evidenceOnly_true': ex,
               'takes_record_shown': obj.get('shown'), 'takes_record_takes': [x['take'] for x in obj['takes']]}
res = {'b18_sha256': hashlib.sha256(raw).hexdigest(), 'b18b_sha256': hashlib.sha256(out).hexdigest(), 'b18b_bytes': len(out),
       'pictures_b18': len(d['pictures']), 'pictures_b18b': len(n['pictures']), 'differences': len(diffs),
       'reverses_to_b18_byte_for_byte': rev, 'evidenceOnly_count_b18': sum('evidenceOnly' in e for e in d['pictures']),
       'evidenceOnly_count_b18b': sum('evidenceOnly' in e for e in n['pictures']),
       'top_keys_same': list(d) == list(n), 'm5c_unchanged': d['m5c'] == n['m5c'], 'retained_unchanged': d['retained'] == n['retained'],
       'data6_b18c_sha256': d6h, 'data6_b18c': page}
json.dump(res, open(OUT + 'LANDED.b18b-proof.json', 'w'), indent=1); print(json.dumps(res, indent=1))
