# check87.py (PAB87 job 2, painter_ab): plan R27B checked against main's head without changing the plan. GitHub API reads only.
import json, subprocess, time, os, re
os.environ['TZ'] = 'America/Boise'; time.tzset()
REPO = 'repos/BrandonChurch93/Top-Down-Rouge-Like-Game'; HEAD = '52649d18e2206bee48e4fa76c5fa0adea8955181'
PLAN = '/home/user/workspace/r6/marks/out/pab86/land_r27b/STAGE-PLAN-R27B.md'; DEST = 'references/drafts/round-7/kit/records/'
api = lambda p: json.loads(subprocess.run(['gh', 'api', p], capture_output=True, check=True).stdout)
t0 = time.strftime('%I:%M:%S %p MT, %a %b %d %Y')
mainnow = api(REPO + '/git/ref/heads/main')['object']['sha']
txt = open(PLAN, encoding='utf-8').read(); sec = txt.split('## records -> ' + DEST)[1].split('\n## ')[0]
rows = re.findall(r'^\| (.+?) \| `([0-9a-f]{64})` \| ([\d,]+) \| .*? \| `(.+?)` \|$', sec, re.M)
names = [r[0] for r in rows]
t = api(REPO + '/git/commits/' + HEAD)['tree']['sha']; chain = [t]
for part in DEST.strip('/').split('/'):
    tr = api(REPO + '/git/trees/' + t); assert not tr['truncated']
    t = next(e['sha'] for e in tr['tree'] if e['path'] == part); chain.append(t)
rec = api(REPO + '/git/trees/' + t); assert not rec['truncated']
ent = [e['path'] for e in rec['tree']]; blobs = sum(e['type'] == 'blob' for e in rec['tree'])
low = {}
for e in ent: low.setdefault(e.lower(), []).append(e)
exact = [n for n in names if n in ent]; ci = [n for n in names if n.lower() in low and n not in ent]
D = json.load(open('.delta87.json'))
dl = {}
for r in D['rows']: dl.setdefault(r[0].lower(), []).append(r[0])
dest = [DEST + n for n in names]
coll = [(p, dl[p.lower()]) for p in dest if p.lower() in dl]
# folder-case check: any incoming path whose folder chain equals DEST's folder chain by case but not exactly
fold = sorted({r[0] for r in D['rows'] if r[0].lower().startswith(DEST.lower()) or (DEST.lower().startswith(r[0].lower().rsplit('/', 1)[0] + '/') and not DEST.startswith(r[0].rsplit('/', 1)[0] + '/'))})
inrec = [r[0] for r in D['rows'] if r[0].startswith(DEST)]
t1 = time.strftime('%I:%M:%S %p MT')
L = ['check87.py  plan r6/marks/out/pab86/land_r27b/STAGE-PLAN-R27B.md (read only, not changed)  start ' + t0,
 'head checked %s; main read again at start of this check: %s (%s)' % (HEAD, mainnow, 'same' if mainnow == HEAD else 'MOVED'),
 'rows in the plan records section: %d, names unique %s' % (len(rows), len(set(names)) == len(names)),
 'records folder at head: tree %s, %d entries, %d blobs, truncated False; at 21caaf2b it was tree 93fb4e37, 1130 paths, 1128 blobs' % (t, len(ent), blobs),
 'records folder same as the 21caaf2b read: %s' % (t.startswith('93fb4e37') and len(ent) == 1130),
 'tree chain to the folder at head: ' + ' > '.join(x[:8] for x in chain),
 'a) destinations that exist on main at head: exact %d, by case only %d%s' % (len(exact), len(ci), (': ' + '; '.join(exact + ci)) if exact or ci else ''),
 'b) incoming delta paths (MAIN-DELTA-1, 31609 paths) under the records folder: %d; under the case-folded folder chain: %d' % (len(inrec), len(fold)),
 'c) incoming delta paths equal to a planned destination by case: %d%s' % (len(coll), (': ' + '; '.join('%s ~ %s' % c for c in coll)) if coll else ''),
 'failures %d' % (len(exact) + len(ci) + len(coll) + len(fold) + (0 if t.startswith('93fb4e37') else 1)),
 'MEASURED: all lines above. UNKNOWN: commits after %s; the working copy (game/ not entered).' % mainnow[:8],
 'end ' + t1]
open('CHECK-R27B-AT-HEAD.txt', 'x', encoding='utf-8').write('\n'.join(L) + '\n'); print('\n'.join(L))
