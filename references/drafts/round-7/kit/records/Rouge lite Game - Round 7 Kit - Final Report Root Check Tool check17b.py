# root's second check of draft 17: (a) the md's K path section equals the K path TSV cell for cell;
# (b) each redraw row's ledger entry is a code of the data table, and how the entry's bin sits with its pieces' bins.
import csv, json, re, collections
P='/home/user/workspace/r6/kit/out/pab53/'
def rd(p):
    with open(p, newline='') as f: return list(csv.reader(f, delimiter='\t', quoting=csv.QUOTE_NONE))
out=[]
md=open(P+'FINAL-KIT-REPORT-DRAFT17.md').read().split('\n')
i0=[i for i,l in enumerate(md) if l.startswith('## K01 to K31: the landed piece to draw')][0]
i1=[i for i,l in enumerate(md) if i>i0 and l.startswith('## ')][0]
rows=[l for l in md[i0:i1] if l.startswith('| K') and not l.startswith('| K |')]
K=rd(P+'FINAL-KIT-REPORT-DRAFT17-K-PATHS.tsv')[1:]
def cells(l): return [c.strip() for c in l.strip().strip('|').split(' | ')]
diff=0
if len(rows)!=len(K): out.append('md K rows %d, tsv rows %d'%(len(rows),len(K)))
for a,b in zip(rows,K):
    ca=cells(a)
    if [x.replace('\\|','|') for x in ca]!=[x.strip() for x in b]: diff+=1; 
out.append('The K path section of the report (.md) against the K path table (.tsv): %d rows against %d; rows that differ cell for cell: %d'%(len(rows),len(K),diff))
J=json.load(open(P+'land_r13/parts/kit_parts_status.json'))
D=rd(P+'FINAL-KIT-REPORT-DRAFT17.tsv')[1:]
B={r[1]:r for r in D if r[0]=='B'}
ent=collections.defaultdict(list); noent=[]
for fam,pieces in J['redraw_parts'].items():
    for pn,row in pieces.items():
        m=re.search(r'entr(?:y|ies) ([A-Za-z0-9.]+)', row.get('ledger') or '')
        if not m: noent.append(row['file']); continue
        ent[m.group(1)].append((row['file'].split('/')[-1],row['status'],row.get('landing')))
out.append('Redraw rows with no ledger entry written: %d %s'%(len(noent),noent[:12]))
miss=[e for e in ent if e not in B]
out.append('Ledger entries named on redraw rows that are not a code of the data table: %d %s'%(len(miss),miss))
fa=[]; odd=[]
for e,ps in sorted(ent.items()):
    if e not in B: continue
    sts=set(s for _,s,_ in ps); b=B[e][3]
    if 'fault' in sts: fa.append((e,b,[(f,s) for f,s,_ in ps if s=='fault'], len(ps)))
    exp='not judged' if 'not judged' in sts else ('passed' if sts=={'passed'} else 'fault')
    if exp!=b: odd.append((e,b,sorted(sts),len(ps)))
out.append('Entries with a fault piece (%d): %s'%(len(fa),fa))
out.append('Entries whose bin is not what "any piece not judged = not judged; else fault" gives from the landed pieces (%d): %s'%(len(odd),odd))
fe=[(c,r[4][:40],r[6][:60]) for c,r in B.items() if r[3]=='fault']
out.append('The %d fault entries: %s'%(len(fe),fe))
print('\n'.join(out))
open('CHECK17B-RESULT.md','w').write('\n'.join('- '+o for o in out)+'\n')
