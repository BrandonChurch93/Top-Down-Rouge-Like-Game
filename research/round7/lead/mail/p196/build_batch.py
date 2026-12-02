#!/usr/bin/env python3
"""build_batch.py <src.tmpl> <dst.txt> : fill {FOOT} {SENT} {BAL} {STUDS} {G} {NIN} from parts_rules.txt; report what is left and bad characters."""
import re, sys
P=dict(l.split('=',1) for l in open('parts_rules.txt').read().strip().split('\n'))
s=open(sys.argv[1]).read()
for k,v in P.items(): s=s.replace('{'+k+'}',v.strip())
left=[x for x in re.findall(r'\{[A-Za-z-]+\}',s) if x!='{T}']
bad=[c for c in ('\u2014','\u2013','"','\u201c','\u201d') if c in s]
open(sys.argv[2],'w').write(s)
secs=re.findall(r'^@@ (\S+)$',s,flags=re.M)
print(sys.argv[2],len(s),'chars; sections',len(secs),secs,'; left',left,'; bad',bad)
