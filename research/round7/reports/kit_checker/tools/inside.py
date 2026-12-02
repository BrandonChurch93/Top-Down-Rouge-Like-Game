#!/usr/bin/env python3
"""For each kit line: a repo file named in code marks, then the code-marked names and
'section N' numbers that follow it up to the next file. Checks each stands in that file
at 5cf695e2. Usage: inside.py <file.md> ..."""
import re,subprocess,sys,functools
REPO='/tmp/dk_integrate'; C='5cf695e2'
@functools.lru_cache(None)
def show(p):
    r=subprocess.run(['git','-C',REPO,'show',f'{C}:{p}'],capture_output=True)
    return r.stdout.decode('utf-8','replace') if r.returncode==0 else None
def norm(s): return s.replace('\u2019',"'").replace('\u2018',"'")
for f in sys.argv[1:]:
    bad=0;n=0
    for i,l in enumerate(open(f,encoding='utf-8'),1):
        cur=None
        for m in re.finditer(r'`([^`]+)`|sections? ([0-9]+(?:(?:, | and |, and )[0-9]+)*)|section ([A-Z])\b',l):
            if m.group(1):
                t=m.group(1)
                if re.search(r'\.(md|json|tsv|py|mjs)$',t) and '/' in t or t in('PLAN.md',):
                    cur=t if show(t) is not None else None; continue
                if cur is None: continue
                if '/' in t and not ' ' in t: cur=None; continue
                if t.startswith('npm ') or t.startswith('?') : continue
                n+=1
                if norm(t) not in norm(show(cur)):
                    bad+=1; print(f'{f.split("/")[-1]} L{i}: `{t}` not in {cur}')
            elif cur:
                nums=re.findall(r'[0-9]+',m.group(2)) if m.group(2) else [m.group(3)]
                for s in nums:
                    n+=1
                    txt=show(cur)
                    if not re.search(r'^#+ *(§ ?)?%s[\.\) ]'%re.escape(s),txt,re.M) and not re.search(r'^#+ .*\b%s[\.\)]'%re.escape(s),txt,re.M):
                        bad+=1; print(f'{f.split("/")[-1]} L{i}: section {s} no heading in {cur}')
    print(f'{f}: {n} names checked inside their file, {bad} not found')
