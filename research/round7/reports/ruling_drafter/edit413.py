import re
p='n1.md'; t=open(p).read()
a="and a row that shows pictures without names at a foot stands (both 2:57 AM MT)."
assert t.count(a)==1
t=t.replace(a,a+" A name and its value side by side on one line are read by P2C-193 (aa), each for itself (3:06 AM MT).")
open(p,'w').write(t)
s=open('sources.py').read()
def rep(a,b):
    global s
    assert s.count(a)==1,a; s=s.replace(a,b)
rep("4:[n(1557,1752)],5:[n(1558)]","4:[n(1557,1752,1996,2008,2014),f(P+'R4-LIB-B-RULED-B.txt','whole file')],5:[n(1558)]")
rep("23:[n(1685)],","23:[n(1685,1996)],")
rep("26:[n(1688)],","26:[n(1688,1998)],")
rep("30:[n(1951)]},","30:[n(1951)],31:[f(P+'in_library_404am.txt','whole mail'),n(1995,1996,1997,1998,1999,2014),f(P+'R4-LIB-B-RULED-B.txt','whole file')]},")
rep("5:[n(1717,1718,1719,1720,1933,1963),","5:[n(1717,1718,1719,1720,1933,1963,2006),")
rep("in/REF-CHAT-mail32 to mail41')","in/REF-CHAT-mail32 to mail42')")
rep("n(1982,1991)]},","n(1982,1991,2007)],15:[f(I+'REF-CHAT-mail42-dec2-received-409am.txt','whole mail'),n(2016)]},")
rep("6:[n(1607,1766)],","6:[n(1607,1766,1996,2008,2014)],")
open('sources.py','w').write(s)
