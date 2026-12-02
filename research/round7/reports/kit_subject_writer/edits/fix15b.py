# CHECK-2 of kit_checker, B1 (KIT-15, R2): 01 line 53, the last sentence. Ran once.
def rep(p,a,b):
    s=open(p,encoding='utf-8').read(); assert s.count(a)==1,(a[:60],s.count(a)); open(p,'w',encoding='utf-8').write(s.replace(a,b))
rep('out/kit/01-BRIEF.md',
 "The three play reviews are a PROPOSAL of Project Planner, sent to him on Dec 2, 2026, about 10:58 AM MT, and not answered when this kit was written; they are in `kit/08-BUILD-ORDER.md`.",
 "The three play reviews are a PROPOSAL of Project Planner, put to him on Dec 2, 2026, about 10:58 AM MT. His words of Dec 2, 2026, 2:07 PM MT (quoted in `AGENTS.md`, Who decides and who is asked) name review checks and no number of them. The three stay a PROPOSAL that he may change in the chat; they are in `kit/08-BUILD-ORDER.md`.")
