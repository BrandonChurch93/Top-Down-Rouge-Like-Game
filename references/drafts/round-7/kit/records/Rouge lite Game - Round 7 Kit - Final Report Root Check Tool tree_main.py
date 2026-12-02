# root: list main's tree at one commit through GitHub's API (read only). Writes a TSV: path, type, blob sha, size.
import json, subprocess, sys, os
REPO='BrandonChurch93/Top-Down-Rouge-Like-Game'
def api(p):
    r=subprocess.run(['gh','api',p],capture_output=True,text=True)
    if r.returncode!=0: raise SystemExit('api fail %s: %s'%(p,r.stderr[:300]))
    return json.loads(r.stdout)
head=api('repos/%s/commits/main'%REPO)
sha=head['sha']; when=head['commit']['committer']['date']; parents=[p['sha'] for p in head['parents']]
root_tree=head['commit']['tree']['sha']
def descend(tree_sha, parts):
    for name in parts:
        t=api('repos/%s/git/trees/%s'%(REPO,tree_sha))
        hit=[e for e in t['tree'] if e['path']==name and e['type']=='tree']
        if not hit: raise SystemExit('no tree %s'%name)
        tree_sha=hit[0]['sha']
    return tree_sha
rows=[]; trunc=[]
for base in ('references/kit/parts','references/drafts/round-7/kit','research/round6/run-tools/follow-up'):
    ts=descend(root_tree, base.split('/'))
    t=api('repos/%s/git/trees/%s?recursive=1'%(REPO,ts))
    if t.get('truncated'): trunc.append(base)
    for e in t['tree']:
        rows.append((base+'/'+e['path'], e['type'], e['sha'], str(e.get('size','-'))))
out='main_tree_%s.tsv'%sha[:8]
with open(out,'w') as f:
    f.write('# main at %s, committer date %s, parents %s; listed by root through GitHub API; truncated: %s\n'%(sha,when,','.join(parents),trunc or 'none'))
    f.write('path\ttype\tblob_or_tree_sha\tsize_bytes\n')
    for r in sorted(rows): f.write('\t'.join(r)+'\n')
print(sha, when, 'parents', parents, 'rows', len(rows), 'blobs', sum(1 for r in rows if r[1]=='blob'), 'truncated', trunc, out)
