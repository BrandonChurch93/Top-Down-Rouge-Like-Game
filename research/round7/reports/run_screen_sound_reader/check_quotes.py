#!/usr/bin/env python3
# Checks that every string in code marks in events.tsv (and NOTES.md if present) stands in the plan copy or the Nov 27 list.
import re, glob, sys
T = '/tmp/lead_cite/tree/'
src = ''
for p in glob.glob(T + 'game-plan/*.md') + [T + 'PLAN.md', '/tmp/dk_integrate/research/round2/sound_asset_list.md',
          '/home/user/workspace/dk_decisions/round7/lead/sound/BRIEF.md', '/home/user/workspace/dk_decisions/round7/lead/sound/READER-SHEET.md']:
    src += open(p, encoding='utf-8', errors='replace').read() + '\n'
flat = re.sub(r'\s+', ' ', src)
bad = {}
total = 0
for f in sys.argv[1:]:
    for q in set(re.findall(r'`([^`]+)`', open(f, encoding='utf-8').read())):
        if q.startswith('/') or re.search(r'\.(md|py|tsv|txt)$', q):
            continue
        total += 1
        if q not in flat:
            bad.setdefault(f, []).append(q)
print('strings in code marks checked:', total, '; not found in the plan copy, the Nov 27 list or the lead files:', sum(len(v) for v in bad.values()))
for f, v in bad.items():
    for q in sorted(v):
        print('  ', f, '|', q[:110])
lines = open(T + 'game-plan/GAME-PLAN-systems.md', encoding='utf-8').read().split('\n')
print('systems line 607 starts:', lines[606][:60]); print('systems line 608 starts:', lines[607][:60])
