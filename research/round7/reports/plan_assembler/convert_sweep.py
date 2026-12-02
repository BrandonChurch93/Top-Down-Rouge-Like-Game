#!/usr/bin/env python3
"""Writes the lead's sweep (lead/integrate2/lead_sweep/edits.json, LS01 to LS09: id, file, old,
new, why) in the form check_edits.py asks (id, ruling, file, old, new, note). Nothing else changes:
`note` is the sweep's `why`, `ruling` is "LR225, LR233" (the two rows the sweep's check read it against).

    python3 convert_sweep.py <out.json>
"""
import json, sys
SRC = '/home/user/workspace/dk_decisions/round7/lead/integrate2/lead_sweep/edits.json'
d = json.load(open(SRC, encoding='utf-8'))
assert [e['id'] for e in d] == ['LS%02d' % i for i in range(1, 10)], 'the sweep is not LS01 to LS09'
out = [dict(id=e['id'], ruling='LR225, LR233', file=e['file'], old=e['old'], new=e['new'], note=e['why']) for e in d]
json.dump(out, open(sys.argv[1], 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
print('%d sweep edits written to %s' % (len(out), sys.argv[1]))
