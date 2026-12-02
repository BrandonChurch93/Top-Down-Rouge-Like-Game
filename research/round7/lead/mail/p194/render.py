#!/usr/bin/env python3
"""render.py <batch file> <A|B> : read the clock, fill {T}, write the mails as JSON (stdout and <batch>.sent.json).
A: section SHARED + each writer's own, to /root/<name>_layout_writer. B: each section whole, to /root/<name>."""
import sys, re, json, subprocess, os
batch, kind = sys.argv[1], sys.argv[2]
T = subprocess.check_output("TZ=America/Boise date '+%-I:%M %p'", shell=True, text=True).strip()
s = open(batch).read()
parts = re.split(r'^@@ (\S+)\n', s, flags=re.M)
secs = dict(zip(parts[1::2], parts[2::2]))
secs.pop('END', None)
mails = []
if kind == 'A':
    shared = secs.pop('SHARED').rstrip('\n')
    for name, body in secs.items():
        mails.append(['/root/%s_layout_writer' % name, (shared + '\n' + body.strip() + '\n').replace('{T}', T)])
else:
    for name, body in secs.items():
        mails.append(['/root/%s' % name, body.strip().replace('{T}', T) + '\n'])
out = {'time': T, 'mails': mails}
json.dump(out, open(batch + '.sent.json', 'w'))
print(json.dumps(out))
