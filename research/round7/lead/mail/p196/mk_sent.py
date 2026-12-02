#!/usr/bin/env python3
"""mk_sent.py <batch file> [names...] : write <batch>.sent.json ({time, mails:[[target,text],...]}) from <batch>.sent2.jsonl
(the mails render_one.py made). With names: only those targets, the last record of each. Without: the last record of each target, in file order."""
import sys, json
batch = sys.argv[1]; want = sys.argv[2:]
recs = [json.loads(l) for l in open(batch + '.sent2.jsonl') if l.strip()]
last = {}
order = []
for r in recs:
    if r['target'] not in last: order.append(r['target'])
    last[r['target']] = r
if want:
    order = [t for t in order if any(t == '/root/' + w or t == '/root/%s_layout_writer' % w for w in want)]
out = {'time': last[order[0]]['time'], 'times': sorted(set(last[t]['time'] for t in order)), 'mails': [[t, last[t]['text']] for t in order]}
json.dump(out, open(batch + '.sent.json', 'w'))
print('sent.json', len(order), 'mails', out['times'])
