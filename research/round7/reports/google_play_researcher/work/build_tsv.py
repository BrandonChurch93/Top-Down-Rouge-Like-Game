import sys,glob,os,importlib,re
sys.path.insert(0,'work')
allc=[]
for m in sorted(glob.glob('work/claims_*.py')):
    allc+=importlib.import_module(os.path.basename(m)[:-3]).C
order={k:i for i,k in enumerate("AMBLDPTGC")}
allc.sort(key=lambda r:(order[r[0][0]],int(r[0][1:])))
def url(f):
    u=open('pages/'+f+'.txt').readline().strip()[5:]
    return u.replace('#webviews','')
def clean(s): return re.sub(r'\s+',' ',s.replace('\t',' ')).strip()
rows=["id\tclaim\tlabel\tlink\tpage's own words (short)\tdate read\twhat it means for Dusk Knight"]
ids=set()
for (i,cl,lab,f,q,mean) in allc:
    assert i not in ids,i; ids.add(i)
    link=' ; '.join(url(x) for x in f.split('+'))
    q2=clean(q).replace('`','')
    quote=('"'+q2+'"') if q2 else '(page does not say)'
    rows.append('\t'.join([i,clean(cl),lab,link,quote,'Dec 1, 2026',clean(mean)]))
open('claims.tsv','w').write('\n'.join(rows)+'\n')
print(len(rows)-1,'rows')
