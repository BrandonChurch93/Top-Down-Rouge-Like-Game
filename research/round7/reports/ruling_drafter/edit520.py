import re
T={f:open(f+'.md').read().split('\n') for f in ('n5',)}
def count(ln):
    exp=1
    for m in re.finditer(r'(?<=[.)]) \((\d+)\) (?=\S)',ln):
        if int(m.group(1))==exp: exp+=1
    return exp-1
def app(let,n,txt,hdr=None):
    for f,L in T.items():
        for i,ln in enumerate(L):
            if ln.startswith('- (%s) '%let):
                assert count(ln)==n-1,(let,count(ln)); ln=ln.rstrip()+' (%d) '%n+txt
                if hdr:
                    k=ln.index(' (1) '); h=ln[:k]; assert h.endswith(').'),h; ln=h[:-2]+hdr+').'+ln[k:]
                L[i]=ln; return
    raise Exception(let)
app('s',9,r'''His line of 5:21 AM is taken (5:21 AM MT). `outfitter.py` 5add72f46454286400f0541126e07591 is live (MEASURED by me at 5:21 AM MT) and is the one the snapshot takes, with `loadout.py` d20678ddc0025af3729b8cb9f5d1927c. The 15 brought tops are cured and no known item stands for them; two of them, one phone and the iPad's `tab_dyes` at 150%, are on my look list. Nothing more is owed before `round 4 drawn`. The 13 of (8) were 15: STATED by the Loadout writer, 5:21 AM, MEASURED by him with no render, 5:18 to 5:21 AM MT (`lead/mail/p196/ready4/loadout_521am.txt`): his count of 13 was short by two (iPad `tab_dyes` at 125% and 150%); all 15 cured, none stays; lint PASS, MISS 0.''',"; the tops cured, 5:21 AM MT")
for f in T: open(f+'.md','w').write('\n'.join(T[f]))
s=open('sources.py').read()
a="order=[chr(97+i) for i in range(26)]+['aa','ab','ac']"
assert s.count(a)==1
s=s.replace(a,"A('s',9,n(2283),f(P+'ready4/loadout_521am.txt','whole mail'))\n"+a)
open('sources.py','w').write(s)
print('ok')
