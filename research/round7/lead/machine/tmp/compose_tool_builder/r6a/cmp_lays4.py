#!/usr/bin/env python3
"""Release 6a: a folder made again by remake_lays4.py against r6/lays4 as its FILES.tsv lists it. No browser.
A file made by lay.py must be the same byte for byte; a record (.lay.json) that is not is compared as JSON less "path_from_the_tool_folder"
(the place of a scratch layout as seen from the tool's folder: it differs with the folder the tool lies in).   python3 cmp_lays4.py <folder>      exit 0: all the same"""
import sys, os, json, hashlib, csv
A = '/tmp/compose_tool_builder/r6/lays4'; B = sys.argv[1]; NOT_MADE = {'POINTS-2-4.md', 'replay_way3.py', 'trigger-cap-sizes.json'}
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
def strip(o):
    if isinstance(o, dict): return {k: strip(v) for k, v in o.items() if k != 'path_from_the_tool_folder'}
    return [strip(v) for v in o] if isinstance(o, list) else o
rows = list(csv.DictReader(open(A + '/FILES.tsv'), delimiter='\t')); same = js = bad = 0; n = 0
for r in rows:
    if r['file'] in NOT_MADE: continue
    n += 1; p = os.path.join(B, r['file'])
    if not os.path.isfile(p): print('MISSING', r['file']); bad += 1
    elif sha(p) == r['sha256'] == sha(os.path.join(A, r['file'])): same += 1
    elif r['file'].endswith('.lay.json') and strip(json.load(open(p))) == strip(json.load(open(os.path.join(A, r['file'])))): js += 1
    else: print('OTHER', r['file']); bad += 1
extra = sorted(set(os.path.relpath(os.path.join(d, x), B) for d, _, fs in os.walk(B) for x in fs) - {r['file'] for r in rows})
print(f'{n} files of lays4 that lay.py or the remake writes: {same} the same byte for byte, {js} records the same as JSON less "path_from_the_tool_folder", {bad} other or missing; files made that lays4 does not list: {extra or "none"}')
sys.exit(1 if bad or extra else 0)
