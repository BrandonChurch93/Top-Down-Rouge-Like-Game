import re
exec(open('apply_lib.py').read()) if False else None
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
app('l',8,r'''His ready line of 5:05 AM is taken, and yes to his PROPOSAL (5:07 AM MT). The got-away plate shows one sentence, filled anew each time it comes, so its words box takes the lines of its own words ((b) (6); his note names P2C-51 (b)), and the longest sentence is held by its own moment `bar_got_away_longest` and by `longest_away()`. `boss_bar.py` 1655c3c94c9d1fcf6459f2e02b0b507f and `boss_warning.py` 89f183134531213491e955c339dc2657 are the ones the snapshot takes. His five `STUD AIR` plates are noted for my look on round 4. Nothing more is owed before `round 4 drawn`.''',"; his ready line answered, 5:07 AM MT")
app('n',7,r'''His ready line of 5:05 AM is taken, the five md5s noted, with one word on `pause_stats` on the sideways phone at 150% (5:07 AM MT). MEASURED by me on the library builder's count of stamp 24 (`/tmp/layout_library_builder/kq28/W/pause/pause_stats__sideways_phone__1.5.W.json` beside its `.A.json`): the list's window is 154.5 pt in a room of 186.5, so its foot stands at 318 and 32 pt of bare floor lie over the column's foot at 350, where stamp 23B left 6; the same three whole rows are in view in both. That is the fault I ruled on the Settings and the Outfitter ((b) (16)), and the cure is theirs: where a label's rise leaves the same whole rows in view, the rows share the whole room and nothing is given up, so the window keeps its room and its foot cuts between two rows; the window that stands carries `LABEL ROSE` from the trial (`lst.label_rise`) beside his own note. A sliver's rise under one line stays as it is (bare floor, my word of Dec 1, 9:41 PM MT). If his count holds it at the three sizes on the four shapes by 5:45 AM MT, he sends one line: the new md5 of `pause.py`, the layouts that moved, PASS and MISS. If it does not hold, or anything else moves, he puts b4ab70cec76734d675348a9ff87f79ae back and says so: it is then a known item of his with that cure in words. The snapshot takes what stands at its minute.''',"; his ready line answered, 5:07 AM MT")
t='\n'.join(T['n5']).rstrip('\n'); assert t.endswith("or the row leaves the path as not used.")
t+=" STATED by the gallery builder, 5:07 AM (`lead/mail/p196/in_gallery_507am.txt`): the draft stands, `lead/gallery/BY-PIECE-FAULTS.draft.tsv`, 16 lines under one head line, md5 48058f57b710e2d7a9c49bb4e04cfb44; his rows are my 16, 18 parts. No word of mine on the draft stands in `lead/mail/p193/NOTES.md` up to its last entry."
T['n5']=(t+'\n').split('\n')
for f in T: open(f+'.md','w').write('\n'.join(T[f]))
s=open('sources.py').read()
a="order=[chr(97+i) for i in range(26)]+['aa','ab','ac']"
assert s.count(a)==1; s=s.replace(a,"A('l',8,n(2184)); A('n',7,n(2189,2190)); A('ac',4,f(P+'in_gallery_507am.txt','whole mail'))\n"+a)
open('sources.py','w').write(s)
print('ok')
