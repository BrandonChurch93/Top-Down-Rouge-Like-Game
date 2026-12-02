# show.py <build> <name fragment>: coverage rows and cues tied to a name (reading aid)
import sys
from lib import tsv, norm
B=sys.argv[1]; q=norm(sys.argv[2])
cov=tsv(B+'/coverage.tsv'); cues={r['id']:r for r in tsv(B+'/cues.tsv')}
W=int(sys.argv[3]) if len(sys.argv)>3 else 150
seen=set()
for r in cov:
    if q in norm(r['thing']) or q in norm(r['plan_ref']):
        print('%s %s | %s | %s | %s | %s'%(r['kind'][:3],r['group'],r['thing'][:90],r['plan_ref'][:70],r['cue_ids'][:60],r['note'][:70]))
        for c in r['cue_ids'].split('; '):
            if c in cues and c not in seen:
                seen.add(c); x=cues[c]
                print('      %s [%s] WHEN: %s | %ss %s x%s %s'%(c,x['name'][:60],x['plays_when'][:120],x['length_s'],x['loop'],x['takes'],x['tier']))
                print('           LIKE: %s'%x['sounds_like'][:W])
