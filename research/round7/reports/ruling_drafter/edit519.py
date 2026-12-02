import re
T={f:open(f+'.md').read().split('\n') for f in ('n1','n2','n4','n5')}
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
app('a',12,r'''The snapshot moves to 6:00 AM MT (my note of 5:19 AM MT and my mails of 5:17 AM MT); this replaces the last sentence of (10) as to the snapshot's minute. The ready lines stand word for word in `lead/mail/p196/ready4/<writer>.txt` and one line each in `lead/farm/r4/READY.tsv`. In by my note of 5:19 AM MT, sixteen: ending 5:01, world_map 5:02, saves 5:04, land_view 5:04, hud 5:04, boss 5:05, pause 5:05, packs 5:07, chest 5:08, settings 5:09, stable 5:09, loadout 5:11, level_up 5:12, title 5:14, upgrades 5:14, results 5:16 AM MT. Not yet in at that note: codex, evolve, lessons, store. My answers to the ready lines stand in the writers' points.''',"; the snapshot moved to 6:00 AM MT, noted 5:19 AM MT")
app('d',15,r'''STATED by the tool builder, 5:17 AM (`lead/mail/p196/in_tool_517am.txt`): the cutter's points 2 and 4 stand in scratch (`/tmp/compose_tool_builder/r6/lays4/`, 30 files, 2.4 MB; scratch `lay.py` 9af7567b502671e82ca07fb3445b0358, not live); nothing live changed, no draw. Not answered yet (my note of 5:19 AM MT): his word comes with the snapshot; nothing is loaded before the farm has drawn.''',"; the tool builder's 5:17 AM mail noted 5:19 AM MT")
app('l',9,r'''His mail of 5:13 AM needs no answer (my note of 5:19 AM MT): his plan edits are 11 (LR496-11 on plan line 914, the iPad step). Taken by silence. He cites the `Own words` rule from `R4-RULINGS-A.txt` (2:57 AM MT).''',"; his 5:13 AM mail noted 5:19 AM MT")
def rep(f,a,b):
    t='\n'.join(T[f]); assert t.count(a)==1,a[:60]; T[f]=t.replace(a,b).split('\n')
rep('n4',"I rule G's cure after my look at `hand_focus_first_card` on the iPad. Nothing more is owed before `round 4 drawn`.","I rule G's cure after my look at `hand_focus_first_card` on the iPad. Nothing more is owed before `round 4 drawn`. STATED by the Level up writer, 5:12 AM, MEASURED by him with no render on stamp 24a (`lead/mail/p196/ready4/level_up.txt`): lint PASS, MISS 0; the six cosmetic moments build, all shapes and sizes.")
for f in T: open(f+'.md','w').write('\n'.join(T[f]))
s=open('sources.py').read()
a="order=[chr(97+i) for i in range(26)]+['aa','ab','ac']"
assert s.count(a)==1
s=s.replace(a,"""A('a',12,n(2266,2271,2211,2221)); A('d',15,n(2273),f(P+'in_tool_517am.txt','whole mail')); A('l',9,n(2270),f(P+'in_boss_513am.txt','whole mail')); A('i',12,f(P+'ready4/level_up.txt','whole mail'))
A('n',8,n(2267)); A('x',8,n(2267)); A('j',11,n(2267))
"""+a)
open('sources.py','w').write(s)
print('ok')
