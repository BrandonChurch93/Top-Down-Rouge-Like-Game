#!/usr/bin/env python3
"""fill_r4.py : fill round 4's common part from the live tree and fill.json; write lead/farm/TO-WRITERS-round4.md
and lead/mail/p196/R4-LOADED-A.txt (kind A batch: @@ SHARED + @@ <writer>). {T} stays for render_one.py.
fill.json keys: IN, OUT, READY-BY, LIB-NOTE, TOOL-NOTE. Prints the md5s it read and any placeholder left."""
import json, hashlib, os, re, sys
H = os.path.dirname(os.path.abspath(__file__)); LEAD = os.path.dirname(os.path.dirname(H))
LIVE = '/home/user/workspace/dk_compose'
def md5(p): return hashlib.md5(open(os.path.join(LIVE, p), 'rb').read()).hexdigest()
F = json.load(open(os.path.join(H, 'fill.json')))
V = {'MEASURE': md5('dk/measure.py'), 'STRINGS': md5('dk/strings.py'), 'COMPOSE': md5('compose.py'), 'RULES': md5('rules.json'),
     'PARTS': md5('parts/parts.json'), 'IDS': str(len(json.load(open(os.path.join(LIVE, 'parts/parts.json'))))), 'LAY': md5('lay.py'),
     'WIDGETS': md5('dk/widgets.py'), 'CHROME': md5('dk/chrome.py'), 'TILES': md5('dk/tiles.py'), 'TABS2': md5('dk/tabs2.py'), 'HUD': md5('dk/hud.py')}
V.update(F)
s = open(os.path.join(LEAD, 'farm', 'TO-WRITERS-round4.draft.md')).read()
for k, v in V.items(): s = s.replace('{' + k + '}', v)
left = sorted(set(re.findall(r'\{[A-Z0-9-]+\}', s)) - {'{T}'})
own = json.load(open(os.path.join(H, 'own_lines.json')))
for k in own:
    for kk, v in V.items(): own[k] = own[k].replace('{' + kk + '}', v)
    left += re.findall(r'\{[A-Z0-9-]+\}', own[k])
open(os.path.join(LEAD, 'farm', 'TO-WRITERS-round4.md'), 'w').write(s)
out = '@@ SHARED\n' + s.rstrip('\n') + '\nYours:\n'
for k in own: out += '@@ ' + k + '\n- ' + own[k] + '\n'
out += '@@ END\n'
open(os.path.join(LEAD, 'mail', 'p196', 'R4-LOADED-A.txt'), 'w').write(out)
for k in ('MEASURE', 'STRINGS', 'COMPOSE', 'RULES', 'PARTS', 'IDS', 'LAY', 'WIDGETS', 'CHROME', 'TILES', 'TABS2', 'HUD'): print(k, V[k])
print('left:', left); print('dash:', bool(re.search('[\u2014\u2013]', out))); print('chars shared', len(s), 'writers', len(own))
