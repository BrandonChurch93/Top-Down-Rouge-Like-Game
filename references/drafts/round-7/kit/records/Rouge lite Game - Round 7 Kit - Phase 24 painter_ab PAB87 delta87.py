# delta87.py (PAB87 job 1, painter_ab): MAIN-DELTA-1. GitHub API reads only (gh api), no git, game/ not entered.
# Method: the compare listing stops at 300 files, so the trees are diffed instead: from the root trees of base and head, descend
# (non-recursive tree reads) only into subtrees whose sha differs; a blob path is added, removed or changed where its sha differs.
# The commit that last touched each path: the same tree diff for each commit of the chain against its parent (linear chain checked),
# the latest one that holds the path wins. Tree reads are cached by sha. Writes MAIN-DELTA-1.tsv, MAIN-DELTA-1.md and .delta87-ledger.tsv (mode 'x').
import json, subprocess, time, os, collections
os.environ['TZ'] = 'America/Boise'; time.tzset()
REPO = 'repos/BrandonChurch93/Top-Down-Rouge-Like-Game'; BASE = '8514252fe0ce8543da7299366419db09bc7fed97'
LED = []; C = {}
def api(p):
    for k in range(4):
        r = subprocess.run(['gh', 'api', p], capture_output=True)
        if r.returncode == 0: LED.append((p, len(r.stdout), time.strftime('%I:%M:%S %p'))); return json.loads(r.stdout)
        time.sleep(5 * (k + 1))
    raise SystemExit('api failed: %s %s' % (p, r.stderr[:300]))
def tree(sha):
    if sha not in C:
        t = api(REPO + '/git/trees/' + sha); assert not t.get('truncated'), sha; C[sha] = {e['path']: e for e in t['tree']}
    return C[sha]
def diff(a, b, pre=''):
    A, B = tree(a) if a else {}, tree(b) if b else {}; out = []
    for n in sorted(set(A) | set(B)):
        x, y = A.get(n), B.get(n); p = pre + n
        if x and y and x['sha'] == y['sha'] and x['mode'] == y['mode']: continue
        xt = x and x['type'] == 'tree'; yt = y and y['type'] == 'tree'
        if xt or yt: out += diff(x['sha'] if xt else None, y['sha'] if yt else None, p + '/')
        if (x and not xt) or (y and not yt):
            xb = x if x and not xt else None; yb = y if y and not yt else None
            st = 'added' if not xb else 'removed' if not yb else 'changed'
            out.append((p, st, yb.get('size') if yb else None, xb.get('size') if xb else None, (yb or xb)['type'], (yb or xb)['mode']))
    return out
t0 = time.strftime('%I:%M:%S %p MT, %a %b %d %Y')
HEAD = api(REPO + '/git/ref/heads/main')['object']['sha']
chain = []; c = api(REPO + '/git/commits/' + HEAD)
while c['sha'] != BASE:
    assert len(c['parents']) == 1, ('merge', c['sha']); chain.append(c); c = api(REPO + '/git/commits/' + c['parents'][0]['sha'])
    assert len(chain) < 60
basetree = c['tree']['sha']; chain.reverse()
rows = diff(basetree, chain[-1]['tree']['sha'])
last = {}; prev = basetree; per = []
for cm in chain:
    d = diff(prev, cm['tree']['sha']); per.append((cm['sha'], cm['committer']['date'], cm['message'].split('\n')[0], len(d)))
    for r in d: last[r[0]] = (cm['sha'], cm['committer']['date'])
    prev = cm['tree']['sha']
t1 = time.strftime('%I:%M:%S %p MT')
F = lambda b: format(b, ',')
T = ['path\tstatus\tbytes_at_head\tbytes_at_base\ttype\tmode\tlast_commit\tcommitter_date\tlanding_folder']
LF = ('references/drafts/round-6/', 'research/round6/run-tools/', 'references/drafts/round-7/kit/', 'references/kit/parts/')
for p, st, hb, bb, ty, md in rows:
    lc = last.get(p, ('UNKNOWN', ''))
    T.append('\t'.join(map(str, (p, st, hb if hb is not None else '-', bb if bb is not None else '-', ty, md, lc[0], lc[1], next((f for f in LF if p.startswith(f)), '-')))))
open('MAIN-DELTA-1.tsv', 'x', encoding='utf-8').write('\n'.join(T) + '\n')
cnt = collections.Counter(r[1] for r in rows)
top = collections.defaultdict(lambda: collections.Counter())
for p, st, hb, bb, ty, md in rows:
    k = p.split('/')[0] if '/' in p else '(top files)'; top[k][st] += 1; top[k][st + '_B'] += hb or 0
wr = sum((r[2] or 0) for r in rows if r[1] in ('added', 'changed'))
sub = [r for r in rows if r[4] == 'commit']
L = ['# MAIN-DELTA-1 (painter_ab, PAB87 job 1)', '',
 'MEASURED through the GitHub API only (gh api; no git command, game/ not entered). Base %s (root\'s clone HEAD, STATED by root). Head %s, read at %s; the walk ended %s. Chain: %d commits, each with one parent (MEASURED), base reached.' % (BASE, HEAD, t0, t1, len(chain)), '',
 '## How the 300-file cap of the compare listing was passed', '',
 '- The compare listing (compare/8514252f...main) returned 300 files, its cap, for 11 commits. It was not used for paths.',
 '- Instead the two root trees were diffed: non-recursive tree reads, going down only into subtrees whose sha differs. Every tree read was checked as not truncated. A path is added, changed or removed where its blob sha or mode differs.',
 '- The same diff was run for each of the 11 commits against its parent; the last commit holding a path is the one named. %d tree reads, %d API calls in all (ledger .delta87-ledger.tsv).' % (len(C), len(LED)), '',
 '## Totals (MEASURED)', '',
 '- Paths that differ: %d (added %d, changed %d, removed %d).' % (len(rows), cnt['added'], cnt['changed'], cnt['removed']),
 '- A fast-forward would write into the working copy added plus changed: %s B in %d files (bytes at head, from the tree entries). Removed: %d files, %s B at base, which it would delete.' % (F(wr), cnt['added'] + cnt['changed'], cnt['removed'], F(sum(r[3] or 0 for r in rows if r[1] == 'removed'))),
 '- Submodule entries (type commit) among them: %d.' % len(sub), '',
 '| top-level folder | added | B added | changed | B changed (at head) | removed |', '|---|---:|---:|---:|---:|---:|']
for k in sorted(top, key=lambda k: -(top[k]['added_B'] + top[k]['changed_B'])):
    v = top[k]; L.append('| %s | %d | %s | %d | %s | %d |' % (k, v['added'], F(v['added_B']), v['changed'], F(v['changed_B']), v['removed']))
L += ['', '## The 11 commits (MEASURED)', '', '| commit | committer date (UTC) | paths it changed | first line |', '|---|---|---:|---|']
L += ['| %s | %s | %d | %s |' % (s[:8], d, n, m.replace('|', '/')) for s, d, m, n in per]
L += ['', '## Twenty largest files written (added or changed, bytes at head)', '']
L += ['- %s B, %s, %s, %s' % (F(r[2]), r[1], last[r[0]][0][:8], r[0]) for r in sorted([r for r in rows if r[2]], key=lambda r: -r[2])[:20]]
L += ['', '## Paths under root\'s four landing folders', '']
for f in LF:
    ps = [r for r in rows if r[0].startswith(f)]
    L.append('### %s: %d paths' % (f, len(ps)))
    byc = collections.Counter(last[r[0]][0][:8] for r in ps)
    L.append('- by commit: ' + (', '.join('%s %d' % kv for kv in byc.most_common()) or 'none'))
    L += ['- %s, %s, %s B, %s' % (r[0], r[1], F(r[2] or 0), last[r[0]][0][:8]) for r in ps[:400]]
    if len(ps) > 400: L.append('- ... %d more in the tsv' % (len(ps) - 400))
    L.append('')
L += ['## UNKNOWN', '',
 '- What the fast-forward costs on / beyond these bytes: git objects (.git), the index, and how r6/tools/gitff6.py writes. Bytes here are file sizes, not blocks.',
 '- Whether main moved after %s: the head was read once, at the start.' % t0,
 '- Who pushed each commit: the commit\'s author and committer fields are in the ledger reads, not judged here.',
 '- The working copy itself (game/) was not read, so whether it is really at 8514252f is STATED by root, not measured by me.', '']
open('MAIN-DELTA-1.md', 'x', encoding='utf-8').write('\n'.join(L))
with open('.delta87-ledger.tsv', 'x') as f: f.write('api path\tbytes\tclock MT\n' + ''.join('%s\t%d\t%s\n' % x for x in LED))
json.dump(dict(head=HEAD, basetree=basetree, headtree=chain[-1]['tree']['sha'], t0=t0, t1=t1, rows=rows, last=last, per=per, authors=[(c['sha'][:8], c['author']['name'], c['committer']['name']) for c in chain]), open('.delta87.json', 'x'))
print(HEAD, t0, t1, len(rows), dict(cnt), wr, len(C), len(LED))
