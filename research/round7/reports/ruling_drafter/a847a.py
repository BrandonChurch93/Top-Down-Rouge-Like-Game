import re
def rep(fn,a,b):
    t=open(fn).read(); assert t.count(a)==1,(fn,a[:50],t.count(a)); open(fn,'w').write(t.replace(a,b))
# 1. swap bodies of (e) (34) and (e) (37)
L=open('n3.md').read().split('\n')
i=[k for k,l in enumerate(L) if l.startswith('- (e) ')][0]
ln=L[i]
def pos(n):
    exp=1
    for m in re.finditer(r'(?<=[.)]) \((\d+)\) (?=\S)',ln):
        if int(m.group(1))==exp:
            if exp==n: return m.start(),m.end()
            exp+=1
    raise Exception(n)
s34,e34=pos(34); s35,_=pos(35); s37,e37=pos(37); s38,_=pos(38)
b34=ln[e34:s35]; b37=ln[e37:s38]
assert b34.startswith("The bound names stay the breaker's rule") and b37.startswith("One more run of the table")
ln=ln[:e34]+b37+ln[s35:e37]+b34+ln[s38:]
L[i]=ln; open('n3.md','w').write('\n'.join(L))
# 2. references
rep('n3.md',"PROPOSALS of Project Planner; it follows (34) and (35)). His mail of 8:11 AM MT is read.","PROPOSALS of Project Planner; it follows (37) and (35)). His mail of 8:11 AM MT is read.")
rep('n3.md',"a figure before the word it counts, a PROPOSAL of Project Planner for (34): such a figure","a figure before the word it counts, a PROPOSAL of Project Planner for this part, (e) (34) as my mails name it: such a figure")
rep('n3.md',"Third, the rulings of 8:30 AM MT stand in (37): a figure before","Third, the rulings of 8:30 AM MT stand in (34): a figure before")
rep('n3.md',"by one new rule, which that mail names `P2C-194 (e) (34)` and which stands in (37), its second ruling: a figure","by one new rule, (34), its second ruling: a figure")
rep('n3.md',"(8:30 AM MT, to the text tools builder; PROPOSALS of Project Planner; it follows (36)).","(8:30 AM MT, to the text tools builder; PROPOSALS of Project Planner; it follows (36); it stands here, before (35) and (36), by my word of 8:47 AM MT).")
rep('n3.md',"(8:05 AM MT, to the text tools builder; PROPOSALS of Project Planner; it answers the count asked in (33)).","(8:05 AM MT, to the text tools builder; PROPOSALS of Project Planner; it answers the count asked in (33); it stands here, after (36), by my word of 8:47 AM MT).")
rep('n2.md',"(my mail of 8:05 AM MT to the text tools builder, (e) (34)). Second, section 2, G","(my mail of 8:05 AM MT to the text tools builder, (e) (37)). Second, section 2, G")
rep('n4.md',"not `Couched` over `damage +10%`; (e) (37)). The builder's table","not `Couched` over `damage +10%`; (e) (34)). The builder's table")
rep('n4.md',"I ask him why ((e) (34)), so the Title writer's two lines","I ask him why ((e) (37)), so the Title writer's two lines")
# 3. head of (e)
L=open('n3.md').read().split('\n'); ln=L[i]
k=ln.index(' (1) '); h=ln[:k]; assert h.endswith(').')
ln=h[:-2]+"; by my word of 8:47 AM MT parts (34) and (37) stand out of the order of their hours: the figure rule of 8:30 AM MT is (34) and my mail of 8:05 AM MT to the text tools builder is (37), because three files of the text tools with final md5s (`NO-BREAK.md`, `SENTENCES-r4.md`, `KNOWN-WORDS.md`) and my mails of 8:30, 8:34 and 8:38 AM MT name the figure rule so, and the writers quote those; (32), (33), (35), (36), (38) and (39) keep their numbers)."+ln[k:]
L[i]=ln; open('n3.md','w').write('\n'.join(L))
# 4. sources
s=open('sources.py').read()
a="A('e',34,n(2820,2822,2823,2824,2825))"; b="A('e',37,n(2942,2944,2945,2946,2947,2948,2949))"
assert s.count(a)==1 and s.count(b)==1
s=s.replace(a,"A('e',37,n(2820,2822,2823,2824,2825,3034))").replace(b,"A('e',34,n(2942,2944,2945,2946,2947,2948,2949,3034))")
open('sources.py','w').write(s)
