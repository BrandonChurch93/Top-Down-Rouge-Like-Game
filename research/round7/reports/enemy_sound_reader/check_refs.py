# Checks that each plan phrase quoted in NOTES.md and rows stands on the line given. Prints true/false counts only.
import json,sys
T='/tmp/lead_cite/tree/game-plan/'
B=open(T+'ENEMIES-behaviours.md',encoding='utf-8').read().split('\n')
Rr=open(T+'ENEMIES-rosters.md',encoding='utf-8').read().split('\n')
A=open(T+'ENEMIES-animation.md',encoding='utf-8').read()
chk=[(B,36,'the same wind-up sound as the card has'),(B,36,'readable with sound off, reduced effects, or in grey'),
(B,38,'This is why forty Skirmishers cannot fire together'),(B,38,'None reuses the distinctive boss arrival horn'),(B,38,'StartGap'),
(B,40,'attack.<card>.<field>'),(B,303,'a short muffled pop, not the hiss'),(B,378,'each distinct from a damaging ritual chime'),
(B,540,'a light wood creak distinct from the attack'),(B,562,'soft dry rattle, distinct from the parent attack'),(B,478,'never silently repeats'),
(B,595,'No danger fill, arrow or impact sound'),(B,809,'A louder impact never substitutes for lead time'),(B,822,"turn a crowd into a silent health wall"),
(B,551,'Sound: low sizzle.'),(B,573,'Sound: pause then a distinct brittle crackle.'),(B,584,'Sound: dry low hiss then a single raised crack.'),(B,586,'One low impact key as heat spills'),
(B,93,'same Hook crescent and breath/rasp each time'),(B,142,'claws rasp and clipped bark each time'),(B,180,'Sound: deeper version of the plate rasp and low grunt.'),
(B,217,'the fresh snort in the return tells the rider it is not just a skid'),(B,255,'ratchet click, tense string, forked glint'),(B,292,'Rising fuse hiss and a short deep crackle'),
(B,330,'Sound: dry crack and deeper short rattle.'),(B,352,'the second quieter from beneath the crust'),(B,400,'High rising chime and decisive sharp snap.'),(B,426,'Drawn breath and low two-note horn or chant'),
(B,452,'Wing hiss and claw click each time'),(B,104,'short breath and deep cleaver rasp or matching skin sound'),(B,153,'Low rasp and one short bark or hound snarl.'),(B,191,'Sound: heavy plate or bark rasp and low grunt.'),(B,228,'Sound: big rasp, then one low snort or growl.'),
(B,29,'off screen'),(B,25,'Breaker'),(Rr,212,'silent'),(Rr,213,'silent'),(Rr,214,'silent'),(Rr,727,'silent'),(B,521,'Land rule caps and frequency'),(B,553,'2.50'),(B,575,'2.30'),(B,605,'0.80'),(B,607,'leading foot strikes'),(B,608,'Column marches at Walk in straight file')]
res=[]
for f,n,p in chk:
    ok = p.lower() in f[n-1].lower()
    near = None
    if not ok:
        for d in range(-6,7):
            if 0<=n-1+d<len(f) and p.lower() in f[n-1+d].lower(): near=n+d;break
    res.append(dict(file='B' if f is B else 'R',line=n,phrase=p,ok=ok,near=near))
import re
snd=len(re.findall(r'(?i)\b(sound|audio|sfx|cue)\b',A))
json.dump(dict(res=res,anim_hits=snd),open('check_refs.json','w'),indent=1)
bad=[r for r in res if not r['ok']]
print('checked',len(res),'ok',len(res)-len(bad),'bad',len(bad),'| animation sound-word hits',snd)
for r in bad: print(' bad',r['file'],r['line'],'near',r['near'],'|',r['phrase'][:40])
