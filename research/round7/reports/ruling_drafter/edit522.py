import re,sys
def run(files,adds,srcline,hdrs={}):
    T={f:open(f+'.md').read().split('\n') for f in files}
    def count(ln):
        exp=1
        for m in re.finditer(r'(?<=[.)]) \((\d+)\) (?=\S)',ln):
            if int(m.group(1))==exp: exp+=1
        return exp-1
    for let,n,txt,hdr in adds:
        done=False
        for f,L in T.items():
            for i,ln in enumerate(L):
                if ln.startswith('- (%s) '%let):
                    assert count(ln)==n-1,(let,count(ln)); ln=ln.rstrip()+' (%d) '%n+txt
                    if hdr:
                        k=ln.index(' (1) '); h=ln[:k]; assert h.endswith(').'),h; ln=h[:-2]+hdr+').'+ln[k:]
                    L[i]=ln; done=True
        assert done,let
    for f in T: open(f+'.md','w').write('\n'.join(T[f]))
    s=open('sources.py').read()
    a="order=[chr(97+i) for i in range(26)]+['aa','ab','ac']"
    assert s.count(a)==1
    open('sources.py','w').write(s.replace(a,srcline+"\n"+a))
    print('ok')
