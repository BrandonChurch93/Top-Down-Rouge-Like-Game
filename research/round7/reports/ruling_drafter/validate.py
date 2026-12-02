import re,sys,os,glob
L='/home/user/workspace/dk_decisions/round7/lead/'
t=open(L+'drafts/P2C-194-part1.md').read()
lines=t.rstrip('\n').split('\n')
letters=[chr(97+i) for i in range(26)]+['aa','ab','ac']
ok=True
def bad(*a):
    global ok; ok=False; print('BAD',*a)
if len(lines)!=len(letters): bad('line count',len(lines))
parts={}
for ln,let in zip(lines,letters):
    m=re.match(r'- \((\w+)\) [^(]+\((LR\d+)',ln)
    if not m or m.group(1)!=let: bad('head',let,ln[:80])
    # parts consecutive: find top-level " (n) " markers in order
    nums=[int(x) for x in re.findall(r'(?<=[.)]) \((\d+)\) (?=\S)',ln)]
    # sequence check: extract increasing chain
    exp=1; seq=[]
    for n in nums:
        if n==exp: seq.append(n); exp+=1
    parts[let]=exp-1
    # check via strict: first occurrence of each
    if let not in('ab','ac') and exp-1<1: bad('no parts',let)
print('parts',parts)
for ch,name in (('\u2014','em'),('\u2013','en'),('\u2212','minus'),('\u201c','lq'),('\u201d','rq'),('\u2018','lsq'),('\u2019','rsq')):
    if ch in t: bad('char',name,t.count(ch))
for w in ('scrape','crawl'):
    if re.search(w,t,re.I): bad('word',w)
# double quotes
qs=re.findall(r'"[^"]*"',t)
print('quotes:',len(qs)); [print('  ',q[:110]) for q in qs]
if t.count('"')%2: bad('odd quotes')
# cross refs
for m in re.finditer(r'\(\(?([a-z]{1,2})\) \((\d+)\)(?: to \((\d+)\))?',t):
    pass
for m in re.finditer(r'(P2C-\d+ |rule |rules |Seam rule |his |His |my |point )?\(([a-z]{1,2})\) \((\d+)\)',t):
    pre,let,n=m.group(1),m.group(2),int(m.group(3))
    if pre: continue
    if let not in parts: bad('xref letter',m.group(0)); continue
    if n>parts[let]: bad('xref part',m.group(0),'max',parts[let], t[max(0,m.start()-60):m.end()+20])
# bare old refs: (xx) with two letters not preceded by P2C-193 and not our letters
for m in re.finditer(r'(.{0,40})\((a[a-z]|b[a-l])\)(.{0,12})',t):
    pre=m.group(1); let=m.group(2)
    if re.search(r'P2C-\d+ $',pre) or re.search(r'P2C-193 \([a-z]+\)(, \([a-z]+\))* and $',pre) or re.search(r'P2C-193 \([a-z]+\), $',pre): continue
    if let in('aa','ab','ac') and (re.match(r' \(\d+\)',m.group(3)) or re.search(r'^- $',pre) or True):
        # ours if followed by part number or line head
        if re.match(r' \(\d+\)',m.group(3)) or pre.endswith('- ') or pre=='' : continue
    print('CHECK bare letter:',m.group(0))
# md5s / long hex present in sources
src=''
for f in [L+'mail/p193/NOTES.md']+glob.glob(L+'mail/p196/in_*.txt')+glob.glob('in_collator_*.txt')+glob.glob(L+'mail/p195/reads/*')+glob.glob(L+'mail/in/REF-CHAT-mail[34][0-9]*')+glob.glob(L+'mail/TO-REF-CHAT-mail2[3-9]*')+glob.glob(L+'mail/TO-REF-CHAT-mail30*')+[L+'mail/p194/TO-LIB-stamp24.txt',L+'farm/r3/SNAPSHOT.txt',L+'farm/r3/RECEIVED.tsv',L+'integrate3/rulings_out/P2C-193.md']:
    try: src+=open(f,errors='replace').read()
    except Exception as e: print('nosrc',f)
for h in set(re.findall(r'\b[0-9a-f]{8,64}\b',t)):
    if not re.search(r'[a-f]',h) or not re.search(r'\d',h): continue
    if h not in src: bad('hex not in sources',h)
missing=[]
for c in set(re.findall(r'`([^`]+)`',t)):
    if c not in src:
        missing.append(c)
print('code strings not verbatim in sources:',len(missing))
for c in sorted(missing): print('   ',c)
print('chars',len(t),'OK' if ok else 'FAILED')
