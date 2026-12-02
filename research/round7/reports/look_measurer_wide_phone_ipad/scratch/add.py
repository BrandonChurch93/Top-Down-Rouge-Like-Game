# usage: add.py < lines ; each line: shape|ref|screen|element|role|top|bottom|left|right|captop|capbase|err_pt|crop|note  (numbers in pt as read on the green pt rulers)
import sys
K={'side':1846/852,'ipad':1448/1024}
n=0
with open('raw.tsv','a') as o:
    for ln in sys.stdin:
        ln=ln.rstrip('\n')
        if not ln.strip() or ln.startswith('#'): continue
        p=ln.split('|')
        assert len(p)==14,(len(p),ln)
        k=K[p[0]]
        for i in range(5,12):
            v=p[i].strip()
            p[i]=f'{float(v)*k:.1f}' if v else ''
        o.write('\t'.join(p)+'\n'); n+=1
print('added',n)
