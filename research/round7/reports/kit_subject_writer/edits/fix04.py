import re
def rep(s,a,b,n=1):
    assert s.count(a)==n,(a[:60],s.count(a)); return s.replace(a,b)
# ---- 02
p='work/02-body.md'; s=open(p).read()
s=rep(s,"He is shown the pair: the same moment of a run on the upright phone, once flat and once tilted, in `references/drafts/round-6/extra/ground/pair/`",
        "He had not said flat or tilted when this kit was written. The pair is the same moment of a run on the upright phone, once flat and once tilted, in the folder `references/drafts/round-6/extra/ground/pair/`")
L=s.split('\n')
i=[k for k,l in enumerate(L) if l.startswith('- Developer/review menu (optional):')][0]
L[i]=("- Developer/review menu (optional): none. The `live` mode holds nothing a visitor cannot see. At a play review Brandon reaches a later level or land with a save code the Builder gives him, taken in by the game's own import (`game-plan/GAME-PLAN-exact-rules.md`, H8). The Builder's own tools for jumping about and for setting a build live outside `live` (`kit/05-ARCHITECTURE.md`, Modes).")
i=[k for k,l in enumerate(L) if l.startswith('- Rejected directions from earlier rounds')][0]
L[i]=("- Rejected directions from earlier rounds (`references/drafts/`): those that bear on the subject stand here, in his words, so that the build never drifts back toward them. The whole list in his words is `kit/04-LOOK.md`, section 1, Never, and by picture `references/approved/REJECTED.tsv`.")
j=i+1
while j<len(L) and re.match(r'  \d+\. ',L[j]):
    L[j]=re.sub(r'^  \d+\. ','  - ',L[j]); j+=1
print('rejected items turned to bullets:',j-i-1)
open(p,'w').write('\n'.join(L))
# ---- 01
p='out/kit/01-BRIEF.md'; s=open(p).read()
s=rep(s," The game has 8 lands of 10 levels. Each rise"," The lands are the units `land-1` to `land-8` (`config/showcase.json`, `units`), and the counts of the game are the plan's (`game-plan/README.md`, `## The plan in brief`). Each rise")
s=rep(s,"see `kit/03-METHOD.md`, The prompt opening, and","see `kit/03-METHOD.md`, The film, and")
s=rep(s,"That file was being laid on `main` on Dec 2, 2026 and is not in commit `5cf695e2`.","That file was laid by Project Planner on Dec 2, 2026, after commit `5cf695e2`; it is in the commit that `plan.commit` names (`config/showcase.json`).")
s=rep(s,"the number is his to state and arrives as an addendum. The config key is `sound.elevenLabsCredits`.","the number is his to state. He states it in the build chat (the Builder logs his words and the date, sets `sound.elevenLabsCredits` and says so in the next status), or to Project Planner (then it arrives as an addendum). Until one of the two, no call, not even a test.")
s=rep(s,"He has stated no number, so no call is made, not even a test (`kit/shared/HOUSE-RULES.md`, rule 17), until he states one.","He has stated no number (`kit/shared/HOUSE-RULES.md`, rule 17).")
open(p,'w').write(s)
