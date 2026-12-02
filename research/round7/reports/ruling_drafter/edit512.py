import re
T={f:open(f+'.md').read().split('\n') for f in ('n4','n5')}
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
                    k=ln.index(' (1) '); h=ln[:k]; assert h.endswith(').'); ln=h[:-2]+hdr+').'+ln[k:]
                L[i]=ln; return
    raise Exception(let)
app('j',10,r'''His ready line of 5:08 AM is taken and `chest.py` 9e1bf6cc709808f77d927f156350d9c4 noted (5:10 AM MT). My word on his two points, each a PROPOSAL of Project Planner. First, centre the pair: this replaces (1)'s last clause, that the pair moves left before it shrinks. That word (my mail names it as of 12:52 AM MT) was for a pair that would lose its words' size; 5 or 6 pt of a plate is not seen, and a pair 5 or 6 pt off the axis of the cards over it is. The condition: Redraw's and Collect's words keep the step of the ladder and the lines they have now, at the three sizes on the iPad and the sideways phone. Where a word would step down or take a line more, that layout keeps the pair as it stands and he names it. So `PAIR_KEPT` becomes the width the pair holds centred, and the comment at line 1180 says so with this minute. Second, the seal stays dropped: `seal='fit'` does its work, TREASURE keeps its size and the list keeps the width the narrower rail gave it. One chest holds one rail width through its views, so no seal comes and goes inside a chest. He sends one line by 5:45 AM MT: the new md5, the layouts that moved, PASS and MISS. If the count does not hold, he puts 9e1bf6cc709808f77d927f156350d9c4 back and says so; the off-centre pair is then a known item of his with the cure in words. The snapshot takes what stands at its minute.''',"; his ready line answered, 5:10 AM MT")
app('x',7,r'''His ready line of 5:09 AM is taken, and yes to his PROPOSAL (5:10 AM MT). A window's top through a stepper or a toggle is a fault of the same kind as a top through letters, so he installs f195b813 now: his own top stays only where the library's `place()` stands at it unmoved with C passing. The seven cured under B are what I asked in (6) (the rows share the room, `LABEL ROSE` from the trial, Controls at 150% back at 442). He sends one line when it is live: the whole md5 of `settings.py`, the counts at the three sizes, and that no top stands in a control and none through letters. The snapshot takes what stands at its minute.''',"; his ready line answered, 5:10 AM MT")
for f in T: open(f+'.md','w').write('\n'.join(T[f]))
s=open('sources.py').read()
a="order=[chr(97+i) for i in range(26)]+['aa','ab','ac']"
assert s.count(a)==1; s=s.replace(a,"A('j',10,n(2200,2201,2202,2203)); A('x',7,n(2195))\n"+a)
open('sources.py','w').write(s)
print('ok')
