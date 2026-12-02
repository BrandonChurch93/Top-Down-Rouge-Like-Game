# root's own check of painter_ab's draft 17 (final kit report as of landing 13) against the parts data of revision 14
# and against main's tree at 22e6f41f as listed through GitHub's API. Reads only; writes CHECK17-RESULT.md and a K path table.
import csv, json, re, collections, subprocess, sys, os, datetime
P='/home/user/workspace/r6/kit/out/pab53/'
REPO='BrandonChurch93/Top-Down-Rouge-Like-Game'
def rd(p):
    with open(p, newline='') as f: return list(csv.reader(f, delimiter='\t', quoting=csv.QUOTE_NONE))
out=[]; bad=[]
def say(s): out.append(s)
def fail(s): bad.append(s); out.append('NOT MET: '+s)
tree={}
for line in open('main_tree_22e6f41f.tsv'):
    if line.startswith('#') or line.startswith('path\t'): continue
    p,t,s,z=line.rstrip('\n').split('\t'); tree[p]=(t,s,z)
J=json.load(open(P+'land_r13/parts/kit_parts_status.json'))
red={}  # file name -> (status, landing, take)
for fam,pieces in J['redraw_parts'].items():
    for pn,row in pieces.items():
        red[row['file']]=(row['status'],row.get('landing'),row.get('take'),fam+'.'+pn)
say('Redraw rows in revision 14: %d; bins %s'%(len(red), dict(collections.Counter(v[0] for v in red.values()))))
old={}
for pid,states in J['parts'].items():
    for st,row in states.items():
        if isinstance(row,dict) and 'file' in row: old[row['file']]=(row.get('status'),row.get('take'),row.get('picture'))
        elif isinstance(row,dict):
            for vn,r2 in row.items():
                if isinstance(r2,dict) and 'file' in r2: old[r2['file']]=(r2.get('status'),r2.get('take'),r2.get('picture'))
say('Revision-2 rows read: %d'%len(old))
# 1. data table
D=rd(P+'FINAL-KIT-REPORT-DRAFT17.tsv'); H=D[0]; rows=D[1:]
A=[r for r in rows if r[0]=='A']; B=[r for r in rows if r[0]=='B']
ka=[r[1] for r in A]
if ka!=['K%02d'%i for i in range(1,32)]: fail('part A codes are not K01..K31 once each in order: %s'%ka)
else: say('Data table part A: K01 to K31, once each, in order (31 rows).')
ca=collections.Counter(r[3] for r in A); cb=collections.Counter(r[3] for r in B)
say('Data table bins: K pictures %s; entries %s (%d rows)'%(dict(ca),dict(cb),len(B)))
if dict(ca)!={'passed':6,'fault':10,'not judged':15}: fail('K picture bins differ from painter_ab stated 6/10/15')
if dict(cb)!={'fault':15,'not judged':120}: fail('entry bins differ from painter_ab stated fault 15, not judged 120')
codes=[r[1] for r in B]
dup=[c for c,n in collections.Counter(codes).items() if n>1]
if dup: fail('entry codes repeated: %s'%dup)
# 2. md text carries the same counts lines?
md=open(P+'FINAL-KIT-REPORT-DRAFT17.md').read()
# 3. every redraw file named in the md
miss=[f for f in red if f.split('/')[-1] not in md]
say('Redraw files of revision 14 not named anywhere in the report text: %d %s'%(len(miss), miss[:40]))
# 4. K paths
K=rd(P+'FINAL-KIT-REPORT-DRAFT17-K-PATHS.tsv'); KH=K[0]; krows=K[1:]
ks=sorted(set(r[0] for r in krows))
if ks!=['K%02d'%i for i in range(1,32)]: fail('K path table does not cover K01..K31: %s'%ks)
else: say('K path table: %d rows; every one of K01 to K31 has at least one row.'%len(krows))
pat=re.compile(r'references/[A-Za-z0-9_./-]+\.(?:png|webp)')
allp=[]; notree=[]; binbad=[]; nopath=[]
for r in krows:
    ps=pat.findall(r[2])
    if not ps: nopath.append((r[0],r[1],r[2][:80]))
    for p in ps:
        allp.append((r[0],r[1],p))
        if p not in tree or tree[p][0]!='blob': notree.append((r[0],r[1],p))
    # bin against the parts data: first path decides
    if ps:
        p0=ps[0]; fn=p0.split('references/kit/parts/')[-1]
        if fn in red: st=red[fn][0]
        elif fn in old: st=old[fn][0]
        else: st=None
        if st is None: binbad.append((r[0],r[1],p0,'no row in the parts data',r[4]))
        elif st!=r[4]: binbad.append((r[0],r[1],p0,st,r[4]))
say('K path table: %d paths written; not on main at 22e6f41f: %d %s'%(len(allp),len(notree),notree[:10]))
if notree: fail('K path table names paths that are not on main')
say('K path table rows with no references/ path: %d %s'%(len(nopath),nopath[:12]))
say('K path table rows whose bin differs from the parts data row of the first path: %d %s'%(len(binbad),binbad[:12]))
# 5. path to done
T=rd(P+'PATH-TO-DONE-L13.tsv'); trows=T[1:]
say('Path to done: %d rows; who owes: %s; kinds: %s'%(len(trows), dict(collections.Counter(r[0] for r in trows)), dict(collections.Counter(r[1] for r in trows))))
ids_d=set(r[1] for r in rows)
unk=[(r[1],r[2]) for r in trows if r[2] not in ids_d]
say('Path to done ids not found as a code in the data table: %d %s'%(len(unk),unk[:10]))
notpassed=[r[1] for r in rows if r[3]!='passed']
inpath=set(r[2] for r in trows)
say('Not-passed codes of the data table with no path-to-done row: %d %s'%(len([c for c in notpassed if c not in inpath]), [c for c in notpassed if c not in inpath][:40]))
passed_in=[r[2] for r in trows if r[2] in set(x[1] for x in rows if x[3]=='passed')]
say('Passed codes that have a path-to-done row: %d %s'%(len(passed_in),passed_in))
# 6. STAND-IN counts
si_b=[r[1] for r in B if r[5].strip() not in ('','-')]; si_a=[r[1] for r in A if r[5].strip() not in ('','-')]
say('STAND-IN cells filled: entries %d, K pictures %d %s'%(len(si_b),len(si_a),si_a))
# 7. commit ids named in the md after "landing N ("
ids=sorted(set(re.findall(r'landing (\d+) \(([0-9a-f]{7,40})[);,]', md)), key=lambda x:(int(x[0]),x[1]))
say('Landing ids written in the report text: %s'%ids)
open('CHECK17-RESULT.md','w').write('\n'.join('- '+o for o in out)+'\n')
json.dump({'kpaths':allp,'ids':ids},open('check17_work.json','w'))
print('\n'.join(out)); print('NOT MET:', len(bad))
