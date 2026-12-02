#!/usr/bin/env python3
# tmplnew.py <older kc print> <newer kc print> <dir>: the lines of the template that the newer print of kc.py names as gone or changed
# and the older print did not, each with whether the template's words still stand whole in the kit line.
import re, sys
def gone(path):
    out = {}; cur = None; L = open(path, encoding='utf-8').read().split('\n')
    for i, l in enumerate(L):
        m = re.match(r'^#+ (\S+) \(\d+ lines\)', l)
        if m: cur = m.group(1)
        m = re.match(r'^  T(\d+) (GONE|SLOT[^:]*): (.*)', l)
        if m: out[(cur, m.group(1), m.group(2))] = (m.group(3), L[i + 1].strip() if i + 1 < len(L) and 'nearest' in L[i + 1] else '')
    return out
a, b, d = gone(sys.argv[1]), gone(sys.argv[2]), sys.argv[3]
T = '/home/user/workspace/studio-workflow/kit-template/'
new = [k for k in b if k not in a]
print('template lines named as changed in the newer print and not in the older:', len(new))
for f, t, kind in sorted(new, key=lambda k: (k[0], int(k[1]))):
    tl, near = b[(f, t, kind)]
    m = re.match(r'nearest L(\d+): ', near); ln = int(m.group(1)) if m else 0
    full = open(d + '/' + f, encoding='utf-8').read().split('\n')[ln - 1] if ln else ''
    try: tfull = open(T + f, encoding='utf-8').read().split('\n')[int(t) - 1]
    except Exception: tfull = tl
    kept = 'kept whole, words added' if tfull and tfull in full else ('no nearest line printed; read by hand' if not ln else 'WORDS CHANGED')
    print(f'  {f} template line {t} ({kind}) -> kit line {ln}: {kept}')
    if kept == 'WORDS CHANGED': print('      template:', tfull[:240]); print('      kit     :', full[:240])
