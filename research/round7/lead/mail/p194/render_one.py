#!/usr/bin/env python3
"""render_one.py <batch file> <A|B> <name> [prefix text] : one mail as JSON (small output: one mail a call).
Reads the clock, fills {T}; appends the mail as sent to <batch>.sent2.jsonl."""
import sys, re, json, subprocess
batch, kind, name = sys.argv[1], sys.argv[2], sys.argv[3]
prefix = sys.argv[4] if len(sys.argv) > 4 else ''
T = subprocess.check_output("TZ=America/Boise date '+%-I:%M %p'", shell=True, text=True).strip()
s = open(batch).read()
parts = re.split(r'^@@ (\S+)\n', s, flags=re.M)
secs = dict(zip(parts[1::2], parts[2::2]))
if kind == 'A':
    target = '/root/%s_layout_writer' % name
    txt = secs['SHARED'].rstrip('\n') + '\n' + secs[name].strip() + '\n'
else:
    target = '/root/%s' % name
    txt = secs[name].strip() + '\n'
txt = (prefix.replace('{T}', T) + txt.replace('{T}', T)) if prefix else txt.replace('{T}', T)
d = {'time': T, 'target': target, 'text': txt}
open(batch + '.sent2.jsonl', 'a').write(json.dumps(d) + '\n')
print(json.dumps(d))
