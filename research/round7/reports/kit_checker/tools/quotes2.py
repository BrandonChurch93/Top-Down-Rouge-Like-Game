#!/usr/bin/env python3
# quotes2.py <dir> : check 3 after ruling KIT-15. Every passage in double quotation marks of the kit is an
# exact part of PLAN.md at 5cf695e2, or of one of the two files of Dec 2, 2026 that hold his later words
# (HIS-DEC2-AFTERNOON.txt, PARTNER-KIT-CHECK.answer.txt), or is a name the template quotes.
# A passage from one of the two files must stand on a line that names the file and types the time of the message.
import re,sys,glob,json,os
HERE=os.path.dirname(os.path.abspath(__file__))
root=sys.argv[1] if len(sys.argv)>1 else 'merged'
M='/home/user/workspace/dk_decisions/round7/lead/mail/p196/'
plan=open(os.path.join(HERE,'..','PLAN.md'),encoding='utf-8').read()
his=open(M+'HIS-DEC2-AFTERNOON.txt',encoding='utf-8').read()
par=open(M+'PARTNER-KIT-CHECK.answer.txt',encoding='utf-8').read()
# his words in the afternoon file, by message: (time, text of each quoted paragraph)
msgs={}
cur=None
for l in his.split('\n'):
    m=re.match(r'^(\d)\. Dec 2, 2026, (\d+:\d\d PM) MT',l)
    if m: cur=(m.group(1),m.group(2)); msgs[cur]=[]; continue
    if cur and l.startswith('"') and l.rstrip().endswith('"'): msgs[cur].append(l.strip()[1:-1])
    elif cur and not l.strip(): pass
    elif cur and not l.startswith('"'): cur=None
host=re.search(r'His words to Partner today, 1:23 PM MT: "([^"]+)"',par).group(1)
TPL='/home/user/workspace/studio-workflow'
def less_account(text):
    """the text of a file of studio-workflow less the two pieces that KIT-28 and KIT-30 leave out: the paragraph that begins What his
    account showed, with the blank line after it, and the sentence that begins Why he upgraded:, to its full stop, with the space before it.
    Both are dropped as the file is read: they are not kept, not tested and not printed."""
    out, skip = [], False
    for l in text.split('\n'):
        if l.startswith('What his account showed'): skip = True; continue
        if 'Why he upgraded:' in l: l = re.sub(r' ?Why he upgraded:.*?\.(?= |$)', '', l)
        if skip:
            if not l.strip(): skip = False
            continue
        out.append(l)
    return '\n'.join(out)
tq=set()
for dp,dn,fn in os.walk(TPL):
    if '.git' in dp: continue
    for f in fn:
        if f.endswith(('.md','.json')):
            for q in re.findall(r'"([^"\n]+)"',less_account(open(os.path.join(dp,f),encoding='utf-8',errors='replace').read())): tq.add(q)
files=[root+'/AGENTS.md']+sorted(glob.glob(root+'/kit/*.md'))+[root+'/kit/addenda/README.md']
cnt=dict(passages=0,plan=0,afternoon=0,host=0,template=0,other=0); faults=[]; rows=[]
def test(where,q,line):
    cnt['passages']+=1
    if q in plan: cnt['plan']+=1; return
    hit=[(k,p) for k,ps in msgs.items() for p in ps if q in p]
    if hit:
        cnt['afternoon']+=1; (num,tm),_=hit[0]
        ok_file='HIS-DEC2-AFTERNOON.txt' in line; ok_time=(tm+' MT') in line and 'Dec 2, 2026' in line
        rows.append((where,'message '+num,tm,'file named' if ok_file else 'FILE NOT NAMED','time ok' if ok_time else 'TIME MISSING OR WRONG',q[:60]))
        if not(ok_file and ok_time): faults.append((where,'his words of message %s: %s %s'%(num,'' if ok_file else 'file not named;','' if ok_time else 'date or time %s MT not on the line'%tm),q[:60]))
        return
    if q in host:
        cnt['host']+=1
        ok_whole=(q==host); ok_time='1:23 PM MT' in line and 'Dec 2, 2026' in line; ok_file='PARTNER-KIT-CHECK.answer.txt' in line or 'relayed' in line.lower() or 'Partner' in line
        rows.append((where,'host words','1:23 PM','whole' if ok_whole else 'PART ONLY','time ok' if ok_time else 'TIME MISSING OR WRONG',q[:60]))
        if not ok_time: faults.append((where,'his words on the host: Dec 2, 2026, 1:23 PM MT not on the line',q[:60]))
        return
    if q in tq: cnt['template']+=1; return
    cnt['other']+=1; faults.append((where,'IN NONE OF THE THREE FILES AND NOT A NAME OF THE TEMPLATE',q[:90]))
for f in files:
    for i,l in enumerate(open(f,encoding='utf-8'),1):
        for m in re.finditer(r'"([^"]+)"',l): test('%s:%d'%(os.path.relpath(f,root),i),m.group(1),l)
c=json.load(open(root+'/config/showcase.json'))
def walk(o,p='',parent=None):
    if isinstance(o,dict):
        for k,v in o.items():
            if k=='hisWords' and isinstance(v,str):
                test('config%s.hisWords'%p, v, json.dumps(o))
            walk(v,p+'.'+k,o)
    elif isinstance(o,list):
        for n,v in enumerate(o): walk(v,p+'[%d]'%n,o)
walk(c)
print('messages read from HIS-DEC2-AFTERNOON.txt:',{k:len(v) for k,v in msgs.items()})
print('counts:',cnt)
for r in rows: print('  ',' | '.join(r))
print('FAULTS:',len(faults))
for x in faults: print('  ',x)
