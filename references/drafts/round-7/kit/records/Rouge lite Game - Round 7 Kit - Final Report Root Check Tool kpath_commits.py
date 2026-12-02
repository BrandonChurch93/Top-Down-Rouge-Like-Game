# root: for every path written in painter_ab's K path table (draft 17), ask GitHub's API which commits touched it on main.
# Reads only. Writes K-PATHS-ON-MAIN.tsv: K, part id, path, on main at 22e6f41f, bytes, blob sha, first commit, its time (MT), newest commit if another.
import json, subprocess, csv, datetime, sys, time, urllib.parse
REPO='BrandonChurch93/Top-Down-Rouge-Like-Game'
W=json.load(open('check17_work.json'))
tree={}
for line in open('main_tree_22e6f41f.tsv'):
    if line.startswith('#') or line.startswith('path\t'): continue
    p,t,s,z=line.rstrip('\n').split('\t'); tree[p]=(t,s,z)
def api(p):
    for k in range(3):
        r=subprocess.run(['gh','api',p],capture_output=True,text=True)
        if r.returncode==0: return json.loads(r.stdout)
        time.sleep(2)
    raise SystemExit('api fail %s: %s'%(p,r.stderr[:300]))
def mt(iso):
    d=datetime.datetime.strptime(iso,'%Y-%m-%dT%H:%M:%SZ')-datetime.timedelta(hours=7)
    return d.strftime('%b %-d %-I:%M:%S %p MT')
cache={}; rows=[]
for k,pid,p in W['kpaths']:
    if p not in cache:
        c=api('repos/%s/commits?sha=22e6f41f91f18db7ca32f2760d45e3d6a4f83b32&path=%s&per_page=100'%(REPO,urllib.parse.quote(p)))
        cache[p]=[(x['sha'],x['commit']['committer']['date'],x['commit']['message'].split('\n')[0]) for x in c]
    cs=cache[p]; first=cs[-1] if cs else None; last=cs[0] if cs else None
    t=tree.get(p)
    rows.append([k,pid,p,'yes' if t else 'NO',t[2] if t else '-',t[1] if t else '-',
                 first[0] if first else '-', mt(first[1]) if first else '-', first[2] if first else '-',
                 (last[0] if (last and last[0]!=first[0]) else '-'), (mt(last[1]) if (last and last[0]!=first[0]) else '-'), str(len(cs))])
with open('K-PATHS-ON-MAIN.tsv','w',newline='') as f:
    w=csv.writer(f,delimiter='\t',quoting=csv.QUOTE_NONE,escapechar='\\')
    w.writerow(['K','part id','path','on main at 22e6f41f','bytes','blob sha','first commit on main that carries the path','its time','its title','newest commit that changed it, if another','its time','commits that touched it'])
    w.writerows(rows)
print('rows',len(rows),'paths',len(cache),'not on main',sum(1 for r in rows if r[3]=='NO'),'no commit',sum(1 for r in rows if r[6]=='-'))
