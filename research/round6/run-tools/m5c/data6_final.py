#!/usr/bin/env python3
"""PAB36 final (painter_ab): data6.final.proposed.js = data6.family.proposed.js (2b, ten family tiles)
+ the 2a tile change for AT183-1/AT184-1 (from data6.proposed.js) + one line under each Round 5 'before'
frame of those two tiles (before.pick, which app.js prints under the frame). Copies in /dev/shm only."""
import json, hashlib
W = '/home/user/workspace/'
LINE = "Round 5 picture, kept for comparison. Its ground mark is not in the game (RULING-MARKS-WHO MW7)"
def load(p):
    S = open(p).read(); i = S.index('=') + 1; j = S.rstrip().rindex(';')
    pre, body, post = S[:i], S[i:j], S[j:]
    D = json.loads(body); assert json.dumps(D, ensure_ascii=False) == body, p
    return S, pre, D, post
S0, pre, D0, post = load(W + 'rr6-deploy/data6.js')
SF, preF, F, postF = load('/dev/shm/pab36/data6.family.proposed.js')
SA, preA, A, postA = load('/dev/shm/pab36/data6.proposed.js')
assert (pre, post) == (preF, postF) == (preA, postA)
D = json.loads(json.dumps(F))
two = ('AT183-1', 'AT184-1')
for i, t in enumerate(D['tellKeys']['tiles']):
    if t['id'] in two:
        a = json.loads(json.dumps(A['tellKeys']['tiles'][i])); assert a['id'] == t['id']
        assert 'pick' not in a['before']
        a['before']['pick'] = {'label': LINE}
        D['tellKeys']['tiles'][i] = a
# assertions: every other tile equal
for x, y in zip(F['tiles'], D['tiles']): assert x == y            # family tiles as in 2b
for x0, xa, y in zip(D0['tellKeys']['tiles'], A['tellKeys']['tiles'], D['tellKeys']['tiles']):
    if y['id'] in two:
        assert sorted(k for k in set(x0) | set(y) if x0.get(k) != y.get(k)) == ['before', 'captionExtra', 'extra', 'faceLines']
        assert {k: v for k, v in y['before'].items() if k != 'pick'} == x0['before']
    else: assert x0 == y
assert {k: v for k, v in D0.items() if k not in ('tiles', 'tellKeys')} == {k: v for k, v in D.items() if k not in ('tiles', 'tellKeys')}
assert {k: v for k, v in D0['tellKeys'].items() if k != 'tiles'} == {k: v for k, v in D['tellKeys'].items() if k != 'tiles'}
assert len(D0['tiles']) == len(D['tiles']) and len(D0['tellKeys']['tiles']) == len(D['tellKeys']['tiles'])
out = pre + json.dumps(D, ensure_ascii=False) + post
assert json.dumps(json.loads(out[len(pre):len(out) - len(post)]), ensure_ascii=False) == out[len(pre):len(out) - len(post)]
open('/dev/shm/pab36/data6.final.proposed.js', 'w').write(out)
# changed spans against the deployed data6.js (common prefix/suffix per region)
b0, b1 = S0.encode(), out.encode()
def spans(a, b):
    import difflib
    sm = difflib.SequenceMatcher(None, a, b, autojunk=False)
    return [(op, i1, i2, j1, j2) for op, i1, i2, j1, j2 in sm.get_opcodes() if op != 'equal']
# coarse: per region via prefix/suffix of each changed tile's JSON text
res = []
for key, lst0, lst1 in (('tiles', D0['tiles'], D['tiles']), ('tellKeys.tiles', D0['tellKeys']['tiles'], D['tellKeys']['tiles'])):
    for x, y in zip(lst0, lst1):
        if x != y:
            tx = json.dumps(x, ensure_ascii=False).encode(); ty = json.dumps(y, ensure_ascii=False).encode()
            o0 = b0.index(tx); o1 = b1.index(ty)
            p = 0
            while tx[p] == ty[p]: p += 1
            s = 0
            while tx[-1 - s] == ty[-1 - s]: s += 1
            res.append((key, x['id'], o0 + p, o0 + len(tx) - s, o1 + p, o1 + len(ty) - s))
print('sha256 data6.final.proposed.js', hashlib.sha256(b1).hexdigest(), len(b1), 'B; deployed data6.js', hashlib.sha256(b0).hexdigest(), len(b0), 'B')
print('region\ttile\tdeployed bytes [start,end)\tproposed bytes [start,end)')
for r in res: print(f"{r[0]}\t{r[1]}\t[{r[2]:,}, {r[3]:,})\t[{r[4]:,}, {r[5]:,})")
