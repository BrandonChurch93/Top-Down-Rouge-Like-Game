#!/usr/bin/env python3
# Reads the 'Sounds needed' line of every body card in game-plan/boss-cards/ and prints body, file, line, cues.
import re,glob,os,json
root='/tmp/lead_cite/tree/game-plan/boss-cards/'
out=[]
for f in sorted(glob.glob(root+'*.md')):
    head=None
    for i,l in enumerate(open(f,encoding='utf-8'),1):
        if l.startswith('#'):
            head=l.strip().lstrip('#').strip()
        if re.match(r'\s*- Sounds needed', l):
            body=l.split(':',1)[1].strip().rstrip('.')
            parts=re.split(r';\s*stronger form adds', body)
            base=[c.strip().strip('`').strip() for c in parts[0].split(',') if c.strip()]
            dread=[c.strip().strip('`').strip().rstrip('.') for c in parts[1].split(',')] if len(parts)>1 else []
            out.append(dict(file=os.path.basename(f),line=i,head=head,base=base,dread=dread))
json.dump(out,open('card_cues.json','w'),indent=1)
n=sum(len(o['base'])+len(o['dread']) for o in out)
print('bodies',len(out),'cues',n)
for o in out:
    print(o['file'][:3],o['line'],'|',o['head'][:70],'|',len(o['base']),len(o['dread']))
