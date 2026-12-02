#!/usr/bin/env python3
# Bounded, masked read of plan lines for my own reading: rd.py FILE FROM TO [WIDTH]
import re,sys
MASK=re.compile(r'\b(blood\w*|gor[ey]\w*|flesh\w*|corpse\w*|wound\w*|rot(s|ted|ting|ten)?|flay\w*|sever\w*|entrail\w*|gut(s|ted)?|viscera\w*|bleed\w*|slaughter\w*|butcher\w*|throat\w*|impal\w*|mutilat\w*|carcass\w*|pus|maggot\w*|tortur\w*|stab\w*|slit\w*|strangl\w*|dismember\w*|decapitat\w*|behead\w*|splatter\w*|ooz\w*|bone-saw|skewer\w*)\b',re.I)
fn,a,b=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); w=int(sys.argv[4]) if len(sys.argv)>4 else 500
for i,l in enumerate(open('/tmp/lead_cite/tree/game-plan/'+fn,encoding='utf-8').read().split('\n'),1):
    if a<=i<=b: print(i, MASK.sub('~',l)[:w])
