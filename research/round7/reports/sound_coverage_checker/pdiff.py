#!/usr/bin/env python3
"""pdiff.py <path under the plan> [width]: what differs in one plan file between the old trial copy (/tmp/lead_cite/tree)
and the plan as pushed (commit 5cf695e2, /tmp/plan_5cf695e2). Read only. Prints, bounded: for a changed line the words
that left and the words that came; for a new or a gone line its start."""
import sys, re, difflib, os
OLD = os.environ.get('DK_OLD', '/tmp/lead_cite/tree'); NEW = os.environ.get('DK_NEW', '/tmp/plan_5cf695e2')
f = sys.argv[1]; W = int(sys.argv[2]) if len(sys.argv) > 2 else 420
def rd(p): return open(p, encoding='utf-8').read().split('\n') if os.path.exists(p) else []
a = rd(os.path.join(OLD, f)); b = rd(os.path.join(NEW, f))
def words(s): return re.findall(r'\s+|[^\s]+', s)
def wd(o, n):
    wo, wn = words(o), words(n); out = []
    for tag, i1, i2, j1, j2 in difflib.SequenceMatcher(None, wo, wn, autojunk=False).get_opcodes():
        if tag == 'equal': continue
        gone = ''.join(wo[i1:i2]).strip(); came = ''.join(wn[j1:j2]).strip()
        ctx = ''.join(wn[max(0, j1 - 12):j1]).strip()[-70:]
        out.append('    after [..%s] GONE [%s] CAME [%s]' % (ctx, gone[:W], came[:W]))
    return out
for tag, i1, i2, j1, j2 in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
    if tag == 'equal': continue
    if tag == 'replace' and i2 - i1 == j2 - j1:
        for k in range(i2 - i1):
            print('CHANGED old %d new %d: %s' % (i1 + k + 1, j1 + k + 1, b[j1 + k][:70]))
            for l in wd(a[i1 + k], b[j1 + k])[:12]: print(l)
    else:
        for k in range(i1, i2): print('GONE old %d: %s' % (k + 1, a[k][:W]))
        for k in range(j1, j2): print('NEW  new %d: %s' % (k + 1, b[k][:W]))
