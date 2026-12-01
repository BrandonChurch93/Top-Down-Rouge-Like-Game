#!/usr/bin/env python3
"""T5c scorer, by moment (RULINGS-7 Part B, T5c). usage: python3 score_t5c.py KEYFILE REPLY_DIR OUT.json
REPLY_DIR holds the filled ANSWER-FORM.txt of each reader (any *.txt). A place number a reader names is turned into the
moment that stands there by the key, so the score is by moment, never by file name or hash.
Line packet: PASS when at least two readers answer 'no' to question 1 (no picture out of place).
Control packet: PASS when at least two readers name the place where the later moment stands (the key's control.place),
i.e. the moment they name is the key's control.moment.
Question 2 ('a step is missing') judges nothing: it is written down as a note on the in-between for the build.
A form with both or neither of yes/no on a question line is unreadable for that question and counts for nothing."""
import sys, json, os, re, glob
key = json.load(open(sys.argv[1])); rdir = sys.argv[2]; out = sys.argv[3]
moment = {p['place']: p['moment'] for p in key['places']}; n = len(moment); ctl = key.get('control')
def yn(line):
    v = line.split(':', 1)[1].lower() if ':' in line else ''
    y = re.search(r'\byes\b', v) is not None; no = re.search(r'\bno\b', v) is not None
    return 'yes' if y and not no else 'no' if no and not y else None
def nums(line):
    v = line.split(':', 1)[1] if ':' in line else ''
    return [int(x) for x in re.findall(r'\b(\d+)\b', v) if 1 <= int(x) <= n]
readers = []
for f in sorted(glob.glob(os.path.join(rdir, '*.txt'))):
    L = open(f, encoding='utf-8', errors='replace').read().splitlines(); r = {'form': os.path.basename(f)}
    def find(prefix):
        for l in L:
            if l.strip().lower().startswith(prefix): return l
        return ''
    r['reader'] = find('reader:').split(':', 1)[1].strip() if find('reader:') else ''
    r['knew'] = find('what i already knew').split(':', 1)[1].strip() if find('what i already knew') else ''
    r['looked_100'] = yn(find('looked at 100%'))
    r['q1'] = yn(find('question 1.')); q1n = nums(find('if yes: the picture at place'))
    r['q1_from_place'] = q1n[0] if r['q1'] == 'yes' and len(q1n) >= 1 else None
    r['q1_to_place'] = q1n[1] if r['q1'] == 'yes' and len(q1n) >= 2 else None
    r['q1_moment'] = moment.get(r['q1_from_place'])
    r['q2'] = yn(find('question 2.')); q2n = nums(find('if yes: between place'))
    r['q2_between'] = [moment.get(q2n[0]), moment.get(q2n[1])] if r['q2'] == 'yes' and len(q2n) >= 2 else None
    readers.append(r)
res = {'packet': key['packet'], 'test': 'T5c', 'readers': readers, 'n_forms': len(readers)}
if ctl:
    hits = [r for r in readers if r['q1'] == 'yes' and r['q1_moment'] == ctl['moment']]
    res.update({'kind': 'control', 'control_moment': ctl['moment'], 'control_place': ctl['place'], 'named_it': len(hits),
                'verdict': 'PASS' if len(hits) >= 2 else 'FAIL'})
else:
    none_out = [r for r in readers if r['q1'] == 'no']
    res.update({'kind': 'line', 'named_none_out_of_place': len(none_out),
                'named_out': [r['q1_moment'] for r in readers if r['q1'] == 'yes'],
                'verdict': 'PASS' if len(none_out) >= 2 else 'FAIL'})
res['step_missing_notes'] = [{'reader': r['reader'], 'between': r['q2_between']} for r in readers if r['q2'] == 'yes']
res['unreadable'] = [r['form'] for r in readers if r['q1'] is None]
if len(readers) != 3: res['note'] = 'RULINGS-7 asks for three readers; %d forms were read' % len(readers)
json.dump(res, open(out, 'w'), indent=1)
print(res['packet'], res['kind'], res['verdict'])
