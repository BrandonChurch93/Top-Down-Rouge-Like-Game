import re,glob,os,json,sys
SN='/home/user/workspace/dk_decisions/round7/look_diff_collator/_snap'
IDRE=re.compile(r'^(?:- )?\*{0,2}((?:[A-Z]{1,2}-)?[A-Za-z]{0,2}\d+[a-z]?)\*{0,2}[.:]? +(.*)$')
TID=re.compile(r'^(?:[A-Z]{1,2}-)?[A-Za-z]{0,2}\d+[a-z]?$')
LET=re.compile(r'^\[?((?:MATCH|[BRFCK])(?:(?:, or |, | and | or |/| )(?:MATCH|[BRFCK])\b)*)\]?(?=[ .:,(]|$)')
def letters(s):
    m=LET.match(s.strip())
    if not m: return ''
    return ''.join(dict.fromkeys(re.findall(r'MATCH|[BRFCK]',m.group(1)))) if 'MATCH' not in m.group(1) else 'MATCH'
def inline_letters(t):
    # evolution style: "Composed: ... B. -> ..." letters stand as their own sentence start
    found=re.findall(r'(?:(?<=[.;:] )|(?<=\) ))((?:[BRFCK])(?:(?: and | or |, |/)[BRFCK])*)(?=[.:,;]| on | for | as | \(| by | where | if | at | in | until| today| \u2014| -)',t)
    out=[]
    for f in found:
        for c in re.findall(r'[BRFCK]',f):
            if c not in out: out.append(c)
    return ''.join(out)
def parse(path):
    scr=os.path.basename(path)[:-3]
    recs=[];head='';cur=None;sub='';hdr=None;tabhead=None;intab=False
    for raw in open(path,encoding='utf-8').read().split('\n'):
        line=raw.rstrip()
        if line.startswith('#'):
            head=line.lstrip('# ').strip();cur=None;sub='';continue
        if not line.strip(): cur=None; intab=False; continue
        if line.startswith('|'):
            cells=[c.strip() for c in line.strip().strip('|').split('|')]
            if not intab: hdr=cells; intab=True; cur=None; continue
            if all(re.match(r'^:?-+:?$',c) for c in cells): cur=None; continue
            if cells and TID.match(cells[0]) and len(cells)>2:
                let=''
                for c in reversed(cells[1:]):
                    l=letters(c)
                    if l and (len(c)<6 or c[len(l) if l!='MATCH' else 5:len(l)+1 if l!='MATCH' else 6] in ':,( .' or True):
                        let=l;break
                recs.append(dict(s=scr,id=cells[0],let=let,head=head,sub=sub,text=' | '.join(cells[1:]),kind='row',cells=dict(zip(hdr[1:],cells[1:]))))
            elif cells and len(cells)>2:
                recs.append(dict(s=scr,id='',let='',head=head,sub=sub,text=' | '.join(cells),kind='trow',cells=dict(zip(hdr,cells)),hdr=hdr))
            cur=None;continue
        intab=False
        if raw[:1] in ' \t' and cur is not None:
            cur['text']+=' '+line.strip();continue
        m=IDRE.match(line)
        if m:
            i,t=m.group(1),m.group(2)
            let=letters(t)
            if let and let!='MATCH':
                for mm in re.finditer(r"(?<![A-Za-z`'])[BRFCK](?![A-Za-z0-9'`-])",t):
                    if mm.start()<34 and mm.group(0) not in let: let+=mm.group(0)
            elif not let:
                let=inline_letters(t)
            cur=dict(s=scr,id=i,let=let,head=head,sub=sub,text=t,kind='line');recs.append(cur);continue
        if line.startswith('- ') :
            cur=dict(s=scr,id='',let='',head=head,sub=sub,text=line[2:],kind='bullet');recs.append(cur);continue
        if len(line)<60 and not line.rstrip().endswith('.') and ':' not in line[:-1]:
            sub=line.strip().rstrip(':')
        cur=dict(s=scr,id='',let='',head=head,sub=sub,text=line,kind='para');recs.append(cur)
    for r in recs:
        r.setdefault('sub','')
        h=(r['head']+' '+r['sub']).lower()
        r['cat']='reb' if re.search(r'rebuild|need|counts|proposal|no reference|keeps|fails',h) else 'arr' if 'arrangement' in h else 'size' if 'size' in h else 'trim' if 'trim' in h else 'floor' if 'floor' in h else 'other'
    for r in recs:
        if r['id'] and r['let'] and r['let']!='MATCH':
            for mm in re.finditer(r"\b([BRFCK]) as well\b|\b([BRFCK]) inside it\b|\b([BRFCK]) for the \w+[;,.]",r['text']):
                c=next(x for x in mm.groups() if x)
                if c not in r['let']: r['let']+=c
    # re-run inline letters after continuation joins for lines without letter
    for r in recs:
        if r['kind']=='line' and not r['let']:
            r['let']=inline_letters(r['text'])
    return recs
def allrecs():
    out=[]
    for p in sorted(glob.glob(SN+'/*.md')): out+=parse(p)
    return out
if __name__=='__main__':
    R=allrecs()
    from collections import Counter
    by={}
    for r in R:
        if r['id']: by.setdefault(r['s'],Counter())[r['let'] or '-']+=1
    for s,c in by.items(): print(s,dict(c))
