T={f:open(f+'.md').read() for f in ('n1','n3','n4','n5')}
def rep(f,a,b):
    assert T[f].count(a)==1,(f,T[f].count(a),a[:70]); T[f]=T[f].replace(a,b)
# (b)(4)
rep('n1',"ruled again by sight at 4:10 AM MT, and the last governs).","ruled again by sight at 4:10 AM MT and made exact at 4:14 AM MT, and the last governs).")
rep('n1',"Running text may be cut between lines, and a row that shows pictures without names at a foot stands (both 2:57 AM MT). A name and its value side by side on one line are read by P2C-193 (aa), each for itself (3:06 AM MT). What this replaces: my correction of 3:06 AM MT, that one label is a name with what stands under it in its row or tile (its further lines, a figure, a price) as `label_bands()` reads it at a brought place's top, is withdrawn for the foot, and with it",
 "The rest of my 3:06 AM correction stands (4:14 AM MT): a text of sentences is running text and is read line by line by P2C-193 (aa); a picture or an icon is no part of a label, so a row that shows pictures without names at a foot stands; a name and its value side by side on one line are read by P2C-193 (aa), each for itself. What this replaces: withdrawn for the foot is the sentence on chains alone, that one label is a name with what stands under it in its row or tile (its further lines, a figure, a price) as `label_bands()` reads it at a brought place's top, and with it")
rep('n1',"The writers get it in `round 4 loaded`.","What the writers' points send to the foot's label rule is one text's own lines in every case, read by me on their `round 3 read` mails (`lead/mail/p195/reads/`; 4:14 AM MT), so the ruling of 4:10 AM MT takes each of them: (n) (4), (s) (4), (u) (3), (w) (4), (x) (3), (aa) (2). The Results' point 2 was the only chain at a foot, and it is reversed ((o) (6)). The writers get it in `round 4 loaded`.")
# writers
rep('n4',"The label rule takes `Damage` over `dealt` alone. He checks after the load.","The label rule takes `Damage` over `dealt` alone: one text's own lines, so the ruling of 4:10 AM MT takes it (4:14 AM MT). He checks after the load.")
rep('n4',"(LR498; 12:51 AM, 1:55 AM, 2:57 AM and 3:06 AM MT).","(LR498; 12:51 AM, 1:55 AM, 2:57 AM, 3:06 AM and 4:14 AM MT).")
rep('n4',"point 2 reversed at 4:10 AM MT).","point 2 reversed at 4:10 AM MT, the only chain at a foot).")
rep('n4',"and a name whole over its hidden figure stands at a foot ((b) (4), (c) (31)). (7)","and a name whole over its hidden figure stands at a foot ((b) (4), (c) (31)). It was the only chain at a foot among the writers' points (4:14 AM MT). (7)")
rep('n5',"(LR503; 12:51 AM, 2:57 AM and 3:51 AM MT).","(LR503; 12:51 AM, 2:57 AM, 3:51 AM and 4:14 AM MT).")
rep('n5',"the library's label rule, with stamp 24 ((b) (4), (c) (23)). (5) D: yes.","the library's label rule, with stamp 24 ((b) (4), (c) (23)). One text's own lines: the ruling of 4:10 AM MT takes it (4:14 AM MT). (5) D: yes.")
rep('n5',"(LR505; 12:51 AM and 2:57 AM MT).","(LR505; 12:51 AM, 2:57 AM and 4:14 AM MT).")
rep('n5',"at a foot and at a brought place (the label rule). (4) His point 3 (the top between a row's name and price on the computer at 150%): stamp 24's label rule. He checks it.","at a foot and at a brought place (the label rule). The head `SINGLE PURCHASES` cut in its second line is one text's own lines: the ruling of 4:10 AM MT takes it (4:14 AM MT; (b) (4)). (4) His point 3 (the top between a row's name and price on the computer at 150%): stamp 24's label rule. He checks it. It is not at a foot: it is the top of a brought place, and the top keeps the chain of `label_bands()`, as built (4:14 AM MT; (b) (2) and (4)).")
rep('n5',"(LR507; 12:51 AM and 2:57 AM MT).","(LR507; 12:51 AM, 2:57 AM and 4:14 AM MT).")
rep('n5',"(4) A: the label rule at the foot (`settle()`, stamp 24; (b) (4)). (5) B: taken. At rest a list","(4) A: the label rule at the foot (`settle()`, stamp 24; (b) (4)). `Gargoyle Hound` parted, `Gargoyle` alone, is one text's own lines: the ruling of 4:10 AM MT takes it (4:14 AM MT). (5) B: taken. At rest a list")
rep('n5',"(LR508; 12:51 AM, 1:55 AM and 2:57 AM MT).","(LR508; 12:51 AM, 1:55 AM, 2:57 AM and 4:14 AM MT).")
rep('n5',"the label rule at the foot (stamp 24; (b) (4)). 4: stands, a rim with no letters.","the label rule at the foot (stamp 24; (b) (4)); `Right-stick` and `Reduce` alone are one text's own lines, and the ruling of 4:10 AM MT takes them (4:14 AM MT). 4: stands, a rim with no letters.")
rep('n5',"(LR517; 12:51 AM, 2:57 AM and 3:06 AM MT).","(LR517; 12:51 AM, 2:57 AM, 3:06 AM and 4:14 AM MT).")
rep('n5',"the label rule in `settle()`, stamp 24 ((b) (4), (c) (23)). The writer counts after the load,","the label rule in `settle()`, stamp 24 ((b) (4), (c) (23)). `Riveted` without `Iron` and `Midnight` without `Chevrons` are one text's own lines, and the ruling of 4:10 AM MT takes them (4:14 AM MT). The writer counts after the load,")
# (ac)(3) gallery second page
t=T['n5'].rstrip('\n'); assert t.endswith("and `GALLERY.tsv` holds the laid files' md5s.")
t+=" A second task to the gallery builder while he waits for the go (4:14 AM MT; whole in `lead/gallery/BY-PIECE-TASK.md`): the kit's path table on main names 126 rows that owe `Brandon's eyes on the composed screens` ((g) (15)); he makes a second page of the gallery, `BY-PIECE.md`, with one section a row and a crop of the piece where each shape draws it largest, cut from the gallery's pictures, and a map from the table's rows to the part ids for me to read. No render; a trial on round 3's set; then one mail. The gallery's go still comes after round 4 is read, at about 7:15 AM MT."
T['n5']=t+'\n'
rep('n3',"and it builds no second review surface for the kit unless I ask;","and it builds no second review surface for the kit unless I ask (the gallery's second page, ordered by me at 4:14 AM MT, is in (ac) (3));")
for f in T: open(f+'.md','w').write(T[f])
s=open('sources.py').read()
def r2(a,b):
    global s
    assert s.count(a)==1,a; s=s.replace(a,b)
r2("4:[n(1557,1752,1996,2008,2014),","4:[n(1557,1752,1996,2008,2014,2021,2022),")
r2("6:[n(1607,1766,1996,2008,2014)],","6:[n(1607,1766,1996,2008,2014,2022)],")
r2("n(1982,1991,2007)],15:[f(I+'REF-CHAT-mail42-dec2-received-409am.txt','whole mail'),n(2016)]},","n(1982,1991,2007)],15:[f(I+'REF-CHAT-mail42-dec2-received-409am.txt','whole mail'),n(2016,2028)]},")
open('sources.py','w').write(s)
