#!/usr/bin/env python3
"""rec.py <writer> '<time MT>' '<line>' : append one ready line to READY.tsv, then list who has not answered."""
import sys, json
R='/home/user/workspace/dk_decisions/round7/lead/farm/r3/READY-23B.tsv'
who,t,line=sys.argv[1],sys.argv[2],sys.argv[3].replace('\t',' ').replace('\n',' ')
open(R,'a',encoding='utf-8').write(f'{who}\t{t}\t{line}\n')
own=json.load(open('/home/user/workspace/dk_decisions/round7/lead/farm/r3/own_lines.json'))
got={l.split('\t')[0] for l in open(R,encoding='utf-8').read().split('\n')[1:] if l.strip()}
print('answered', len(got&set(own)), 'of', len(own), '| not yet:', ' '.join(sorted(set(own)-got)))
