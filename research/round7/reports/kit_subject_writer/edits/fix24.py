# KIT-24 (Dec 2, 2026), M4a: 01 line 14, what this build holds is a working reading, not a question to him. Ran once.
def rep(p,a,b):
    s=open(p,encoding='utf-8').read(); assert s.count(a)==1,(a[:60],s.count(a)); open(p,'w',encoding='utf-8').write(s.replace(a,b))
rep('out/kit/01-BRIEF.md',
 "What this build holds: the whole game the plan describes. That is a reading of Project Planner on his words of Dec 1, 2026 (below), which he is asked to confirm (PROPOSAL; `PLAN.md`, `## Open, for Brandon`). He has named nothing to cut.",
 "What this build holds: PROPOSAL of Project Planner, a working reading on his words of Dec 1, 2026 (below; `PLAN.md`, `## Open, for Brandon`): the whole game the plan describes. The build goes on with it. He may say otherwise. That it is a working reading and not a question put to him is Partner's reading of Dec 2, 2026, 3:32 PM MT (`research/round7/lead/mail/p196/PARTNER-KIT-CHECK-2.answer.txt`, mend 4). He has named nothing to cut.")
