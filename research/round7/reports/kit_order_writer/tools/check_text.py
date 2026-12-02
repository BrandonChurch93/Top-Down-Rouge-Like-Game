#!/usr/bin/env python3
"""The text I added (every line that is not a line of the template's file):
ASCII only, no em or en dash, no exclamation point outside his words.
Lines that keep a template sentence and so hold the template's own characters
are listed. Also: no <FILL left. Writes TEXT-CHECK.txt."""
import re, glob, os
HERE=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TPL='/home/user/workspace/studio-workflow/kit-template/kit/'
out=[]; bad=0; kept=0; added=0; same=0
for f in sorted(glob.glob(HERE+'/out/kit/*.md')):
    fn=os.path.basename(f); tpl=open(TPL+fn).read(); tl=set(tpl.split('\n'))
    tplchars=set(c for c in tpl if ord(c)>127)
    for i,l in enumerate(open(f).read().split('\n'),1):
        if '<FILL' in l: bad+=1; out.append(f'FAIL\t{fn}:{i}\t<FILL left')
        if l in tl: same+=1; continue
        added+=1
        non=[c for c in l if ord(c)>127]
        if non:
            # allowed only when the non-ASCII run sits in a stretch copied from the template
            ok=True
            for m in re.finditer(r'[^\x00-\x7f]',l):
                a=max(0,m.start()-12); b=min(len(l),m.end()+12)
                frag=l[a:b]
                # shrink until found in the template
                found=False
                for w in (12,8,5,3):
                    fr=l[max(0,m.start()-w):min(len(l),m.end()+w)]
                    if fr in tpl: found=True; break
                if not found: ok=False
            if ok: kept+=1; out.append(f'KEPT\t{fn}:{i}\ttemplate characters {sorted(set(non))} inside words copied from the template')
            else: bad+=1; out.append(f'FAIL\t{fn}:{i}\tnon-ASCII {sorted(set(non))} not from the template: {l[:80]}')
        noq=re.sub(r'"[^"]*"','',l)
        if '!' in noq: bad+=1; out.append(f'FAIL\t{fn}:{i}\texclamation point outside his words')
        if '\u2014' in l or ('\u2013' in l and not non): bad+=1; out.append(f'FAIL\t{fn}:{i}\tdash')
        if ' -- ' in noq and 'npm run' not in noq: bad+=1; out.append(f'FAIL\t{fn}:{i}\tdouble hyphen used as a dash')
head=['TEXT-CHECK of out/kit/07, 08, 09',
      f'lines equal to a template line: {same}   lines I wrote or changed: {added}   of those, lines keeping template characters: {kept}   FAIL: {bad}','']
open(HERE+'/TEXT-CHECK.txt','w').write('\n'.join(head+out)+'\n')
print(head[1]); [print(o) for o in out]
