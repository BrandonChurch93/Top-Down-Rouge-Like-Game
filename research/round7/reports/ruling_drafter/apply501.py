import re
exec(open('new501a.py').read()); exec(open('new501b.py').read())
ALL=dict(NEW); ALL.update(W)
files={f:open(f+'.md').read().split('\n') for f in ('n1','n2','n3','n4','n5')}
def count(ln):
    exp=1
    for m in re.finditer(r'(?<=[.)]) \((\d+)\) (?=\S)',ln):
        if int(m.group(1))==exp: exp+=1
    return exp-1
done=set()
for f,L in files.items():
    for i,ln in enumerate(L):
        m=re.match(r'- \(([a-z]+)\) ',ln)
        if not m or m.group(1) not in ALL: continue
        let=m.group(1); c=count(ln)
        for n,txt in ALL[let]:
            assert n==c+1,(let,n,c); ln=ln.rstrip()+' (%d) '%n+txt; c+=1
        # header
        k=ln.index(' (1) '); h=ln[:k]; assert h.endswith(').'),h
        if let in W:
            add="; round 4's own lines, 5:00 AM MT" if let!='t' else "; 4:17 AM MT; round 4's own lines, 5:00 AM MT"
            h=h[:-2]+add+')."'[:-1]
        ln=h+ln[k:]
        L[i]=ln; done.add(let)
assert done==set(ALL),set(ALL)-done
T={f:'\n'.join(L) for f,L in files.items()}
def rep(f,a,b):
    assert T[f].count(a)==1,(f,T[f].count(a),a[:70]); T[f]=T[f].replace(a,b)
rep('n1',"and my ruling of 4:10 AM MT on the label rule at a foot; PROPOSALS","my ruling of 4:10 AM MT on the label rule at a foot, and the load of round 4 in (16); PROPOSALS")
rep('n1',"The writers get it in `round 4 loaded`.","The writers got it in `round 4 loaded` (5:00 AM MT), with the two notes: a foot that rose by the rule says `LABEL ROSE` in its note; a window that cannot meet the rule within half its height stands by the line rule and says `LABEL AT FOOT`. The rule stands as loaded ((16)).")
rep('n1',"round 3: 12:51 AM to 1:55 AM MT).","round 3: 12:51 AM to 1:55 AM MT; the load of round 4: 4:48 to 5:00 AM MT).")
rep('n2',"12:24 AM MT, last word 4:10 AM MT).","12:24 AM MT, last word 5:01 AM MT).")
rep('n2',"12:51 AM MT, last word 4:10 AM MT).","12:51 AM MT, last word 4:57 AM MT).")
rep('n2',"The result of `check_lay --quick` on the live tree: it comes after the load and is not written here yet.","The result of `check_lay --quick` on the live tree (STATED by the tool builder, 4:55 AM): exit 0, 84 calls, 0 not as they should be ((14)).")
rep('n2',"(the HUD writer's line of 3:01 AM: pitches 5, 5, 4, 5 on the sideways phone).","(the HUD writer's line of 3:01 AM: pitches 5, 5, 4, 5 on the sideways phone). At the load F, H and I are in and G is out ((32)).")
rep('n2',"(STATED by the Chest writer, 3:05 AM: it is the tool's part; (d) (6)).","(STATED by the Chest writer, 3:05 AM: it is the tool's part; (d) (6)). At the load J, K, L, M, N and O are out and are known items ((32)).")
rep('n3',"What he counted with it is in (23).","What he counted with it is in (23). Live since the load: the copy was mended at 4:48:23 AM MT, md5s as wanted, both read only ((a) (10)).")
rep('n3',"12:51 AM MT, last word 4:02 AM MT).","12:51 AM MT, last word 5:01 AM MT).")
rep('n3',"the reference chat's Mails 40, 41 and 42 in (13), (14) and (15);","the reference chat's Mails 40 to 44 in (13) to (17);")
rep('n3',"the reference chat's Mails 32 to 42 stand word for word","the reference chat's Mails 32 to 44 stand word for word")
rep('n3',"(the gallery's second page, ordered by me at 4:14 AM MT, is in (ac) (3));","(the gallery's second page, ordered by me at 4:14 AM MT, is in (ac) (3); my Mail 31 will say that the gallery and its page by piece are where Brandon sees the kit, noted 4:16 AM MT);")
for f in T: open(f+'.md','w').write(T[f])
print('ok')
