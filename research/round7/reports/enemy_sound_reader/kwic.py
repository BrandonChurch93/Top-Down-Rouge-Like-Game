#!/usr/bin/env python3
# Keyword windows only (3 words each side), grim words masked. Never prints a whole plan line.
import json,re,sys
MASK=re.compile(r'^(blood\w*|gor[ey]\w*|flesh\w*|corpse\w*|wound\w*|rot\w*|flay\w*|sever\w*|entrail\w*|gut\w*|viscera\w*|bleed\w*|dead|death\w*|kill\w*|slaughter\w*|butcher\w*|throat\w*|impal\w*|mutilat\w*|carcass\w*|decay\w*|pus|maggot\w*|drown\w*|hang\w*|noose\w*|tortur\w*|scream\w*|stab\w*|slash\w*|slit\w*|strangl\w*|chok\w*|burn\w*|scar\w*|stitch\w*|skin\w*|eyeless|eye\w*|teeth|tooth\w*|fang\w*|bloat\w*|swollen|bile\w*|vomit\w*)$',re.I)
r={x['n']:x for x in json.load(open('roster.json'))}
field=sys.argv[1]; kws=set(sys.argv[2].split(',')); ns=[int(a) for a in sys.argv[3:]]
for n in ns:
    x=r[n]; f=x['fields']
    t=(f.get(field) or f.get('Attacks') or '').split(':',1)[-1]
    w=re.findall(r"[A-Za-z'\-]+",t)
    out=[]; last=-9
    for i,a in enumerate(w):
        if a.lower().strip("'s") in kws or a.lower() in kws:
            if i-last<4: continue
            last=i
            seg=['~' if MASK.match(b) else b for b in w[max(0,i-3):i+4]]
            out.append(' '.join(seg))
    print(n,x['name'][:22],'|',' / '.join(out)[:300])
