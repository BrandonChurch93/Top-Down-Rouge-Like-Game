#!/usr/bin/env python3
"""note.py <batch>.sent.json <A|B> "<title>" : append the mails as sent to ../p193/NOTES.md."""
import sys, json, os
d = json.load(open(sys.argv[1])); kind = sys.argv[2]; title = sys.argv[3]
notes = os.path.join(os.path.dirname(os.path.abspath(sys.argv[1])), '..', 'p193', 'NOTES.md')
out = []
if kind == 'A':
    first = d['mails'][0][1]
    shared = first.split('\nYours:\n')[0]
    out.append('\n## To the twenty layout writers, %s MT, Wed Dec 2: %s\n\n%s\n\nYours, by writer:\n' % (d['time'], title, shared))
    for tgt, txt in d['mails']:
        out.append('- `%s`: %s' % (tgt, txt.split('\nYours:\n')[1].strip()))
    out.append('')
else:
    for tgt, txt in d['mails']:
        out.append('\n## To `%s`, %s MT, Wed Dec 2: %s\n\n%s' % (tgt, d['time'], title, txt))
open(notes, 'a').write('\n'.join(out) + '\n')
print('appended', len(d['mails']), 'mails at', d['time'])
