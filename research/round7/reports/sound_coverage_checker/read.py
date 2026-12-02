#!/usr/bin/env python3
"""read.py <build> [outdir]: check 3. Joins the fixed sample (sample.tsv of the same outdir, made by sample.py)
with the verdicts made by reading (verdicts_hand.py) and the list of what was read (read_seen.tsv: id and hash).
A row whose text changed since it was read (another hash), or a row not read yet, gets `to read`.
Run with a third argument `mark` after reading to write the present hashes to read_seen.tsv. Writes read.tsv."""
import sys, os, hashlib
from lib import tsv, write_tsv, HERE
from verdicts_hand import V
b = sys.argv[1]; out = sys.argv[2] if len(sys.argv) > 2 else b.rstrip('/') + '_out'
mark = len(sys.argv) > 3 and sys.argv[3] == 'mark'
cues = {r['id']: r for r in tsv(os.path.join(b, 'cues.tsv'))}
def h(r): return hashlib.md5('|'.join(r[k] for k in ('name', 'plays_when', 'sounds_like', 'length_s', 'loop', 'takes', 'tier')).encode()).hexdigest()[:8]
# the later readings, oldest first: (verdicts, folder of the build read, words of SOUND.md that mark the rules as read then)
READINGS = []
def _hashes(name):
    # the hashes of the rows as they stood in the build read then: from my copy of that build, or, where the copy is not
    # here (the record in the repo holds no copy of the writer's files), from reading_hashes.tsv
    p = os.path.join(HERE, name, 'cues.tsv'); k = os.path.join(HERE, 'reading_hashes.tsv')
    if os.path.exists(p):
        d = {r['id']: h(r) for r in tsv(p)}
        keep = [r for r in (tsv(k) if os.path.exists(k) else []) if r['build'] != name]
        write_tsv(k, ['build', 'id', 'hash'], [[r['build'], r['id'], r['hash']] for r in keep] + [[name, i, v] for i, v in d.items()])
        return d
    return {r['id']: r['hash'] for r in tsv(k) if r['build'] == name}
try:
    _sm = open(os.path.join(b, 'SOUND.md'), encoding='utf-8').read()
    from verdicts_last import V2
    READINGS.append((V2, _hashes('last'), 'No other sound of the list is a bell' in _sm))
    from verdicts_last2 import V3
    READINGS.append((V3, _hashes('last2'), 'the flash of Radiant Glory' in _sm))
    from verdicts_last3 import V4
    READINGS.append((V4, _hashes('last3'), 'B142, B185, B409, B589' in _sm))
except Exception as e: print('later readings not all loaded:', e)
def verdict(i, hh):
    for k in range(len(READINGS) - 1, -1, -1):
        Vk, hk, applies = READINGS[k]
        if applies and hk.get(i) == hh:
            if i in Vk: return Vk[i]
            earlier = set(first.get(i, ())) | set(READINGS[m][1].get(i) for m in range(k))
            if hh not in earlier: return ('ok', '')   # changed since the reading before and read again: no fault found
    return V.get(i, ('ok', ''))
samp = tsv(os.path.join(out, 'sample.tsv'))
ids = [r['id'] for r in samp]; why = {r['id']: r['why'] for r in samp}
for i in list(V) + [i for Vk, hk, applies in READINGS if applies for i in Vk]:   # rows read outside the sample (by the flag list or a ruling) are shown too
    if i in cues and i not in why: ids.append(i); why[i] = 'read by the flag list'
seenp = os.path.join(HERE, 'read_seen.tsv')
seen = {}
if os.path.exists(seenp):
    for r in tsv(seenp): seen.setdefault(r['id'], set()).add(r['hash'])
first = {}   # hashes read at the first pass (read_first.tsv, a copy of read_seen.tsv made before the second reading)
fp = os.path.join(HERE, 'read_first.tsv')
if os.path.exists(fp):
    for r in tsv(fp): first.setdefault(r['id'], set()).add(r['hash'])
if mark:
    for i in ids: seen.setdefault(i, set()).add(h(cues[i]))
    write_tsv(seenp, ['id', 'hash'], [[i, x] for i in sorted(seen) for x in sorted(seen[i])])
rows = []; n = {}
for i in ids:
    r = cues[i]; hh = h(r)
    if hh in seen.get(i, ()):
        v, w = verdict(i, hh)
        state = 'read'
    elif i in seen:
        v0, w0 = V.get(i, ('ok', ''))
        v, w, state = 'to read', 'changed since it was read; the verdict then: ' + v0 + ('. ' + w0 if w0 else ''), 'changed'
    else:
        v, w, state = 'to read', '', 'new'
    for part in v.split('; '): n[part] = n.get(part, 0) + 1
    rows.append([i, why[i], r['group'], r['name'], r['length_s'], r['loop'], r['takes'], r['tier'], v, w, hh])
write_tsv(os.path.join(out, 'read.tsv'), ['id', 'why', 'group', 'name', 'length_s', 'loop', 'takes', 'tier', 'verdict', 'words', 'hash'], rows)
print('rows read:', len(rows), '| in the sample:', len(samp), '| verdicts:', dict(sorted(n.items())))
print('rows with a verdict other than ok:', sum(1 for r in rows if r[8] != 'ok'))
