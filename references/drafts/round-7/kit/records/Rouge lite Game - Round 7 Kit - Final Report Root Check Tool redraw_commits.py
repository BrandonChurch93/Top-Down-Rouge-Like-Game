# root: for every file under references/kit/parts/redraw/ on main at 22e6f41f, ask GitHub's API which commits touched it.
# Reads only. Writes REDRAW-ON-MAIN.tsv.
import json, subprocess, csv, datetime, time, urllib.parse
REPO='BrandonChurch93/Top-Down-Rouge-Like-Game'
files=[]
for line in open('main_tree_22e6f41f.tsv'):
    if line.startswith('#') or line.startswith('path\t'): continue
    p,t,s,z=line.rstrip('\n').split('\t')
    if t=='blob' and p.startswith('references/kit/parts/redraw/'): files.append((p,s,z))
def api(p):
    for k in range(3):
        r=subprocess.run(['gh','api',p],capture_output=True,text=True)
        if r.returncode==0: return json.loads(r.stdout)
        time.sleep(2)
    raise SystemExit('api fail %s: %s'%(p,r.stderr[:300]))
def mt(iso):
    d=datetime.datetime.strptime(iso,'%Y-%m-%dT%H:%M:%SZ')-datetime.timedelta(hours=7)
    return d.strftime('%b %-d %-I:%M:%S %p MT')
rows=[]
for p,s,z in files:
    c=api('repos/%s/commits?sha=22e6f41f91f18db7ca32f2760d45e3d6a4f83b32&path=%s&per_page=100'%(REPO,urllib.parse.quote(p)))
    cs=[(x['sha'],x['commit']['committer']['date'],x['commit']['message'].split('\n')[0]) for x in c]
    first=cs[-1]; last=cs[0]
    rows.append([p.split('/')[-1],z,s,first[0],mt(first[1]),first[2],(last[0] if last[0]!=first[0] else '-'),(mt(last[1]) if last[0]!=first[0] else '-'),(last[2] if last[0]!=first[0] else '-'),str(len(cs))])
with open('REDRAW-ON-MAIN.tsv','w',newline='') as f:
    w=csv.writer(f,delimiter='\t',quoting=csv.QUOTE_NONE,escapechar='\\')
    w.writerow(['file under references/kit/parts/redraw/','bytes on main','blob sha','first commit on main that carries the file','its time','its title','newest commit that changed the file, if another','its time','its title','commits that touched it'])
    w.writerows(rows)
print('rows',len(rows),'changed later',sum(1 for r in rows if r[6]!='-'))
