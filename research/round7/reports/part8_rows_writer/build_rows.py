import re,sys
out=[]
for n in range(473,478):
    cells=[]
    for k in ('point','ruling','why'):
        t=open(f'src/LR{n}.{k}.txt',encoding='utf-8').read()
        t=re.sub(r'\s*\n\s*',' ',t).strip()
        cells.append(t)
    out.append(f'| LR{n} | '+' | '.join(cells)+' |')
open(sys.argv[1],'w',encoding='utf-8').write('\n'.join(out)+'\n')
for o in out: print(o[:12],len(o))
