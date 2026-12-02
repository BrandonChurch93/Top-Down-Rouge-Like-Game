import json,re,sys
r=json.load(open('roster.json'))
for x in r:
    if x['section']!='regular' or x['land'] not in sys.argv[1:]: continue
    f=x['fields']
    look=f['Look'].split(':',1)[1].strip()
    atk=f['Attack on this body'].split(':',1)[1].strip()
    atk=re.sub(r'\((LR\d+|no ground|Hook per|Cut-in per)[^)]*\)','',atk)
    atk=re.sub(r'; no ground mark for a regular[^)]*\)',')',atk)
    tw=f['Land twist'].split(':',1)[1].strip()
    print(f"#{x['n']} {x['name']} [{x['f_behaviour']}] {x['key']}\n LOOK: {look[:250]}\n ATK: {atk[:330]}\n TWIST: {tw[:90]}\n BEST: {f['Bestiary entry'].split(':',1)[1].strip()[:170]}")
