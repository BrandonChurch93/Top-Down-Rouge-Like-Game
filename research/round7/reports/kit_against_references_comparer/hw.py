import json,glob,os,re,collections
BAD=[]
LAY='/home/user/workspace/dk_compose/layouts/'
def flat(scale=1.0):
    out=[]
    for f in sorted(glob.glob(LAY+'*/*.json')):
        if '/_example' in f: continue
        try: j=json.load(open(f))
        except Exception as e:
            BAD.append(f); continue
        ts=j.get('text_scale',1.0)
        if scale is not None and ts!=scale: continue
        scr=f.split('/')[-2]; mom=os.path.basename(f)[:-5]; sh=j.get('shape')
        def walk(o,par):
            if isinstance(o,dict):
                if 'name' in o or 'part' in o:
                    o['_ts']=ts; out.append((scr,mom,sh,o,par))
                for k,v in o.items():
                    if isinstance(v,(list,dict)): walk(v,o if ('name' in o) else par)
            elif isinstance(o,list):
                for v in o: walk(v,par)
        walk(j.get('elements'),None)
    return out
def box(o):
    b=o.get('box')
    return (b[2],b[3]) if isinstance(b,list) and len(b)==4 else None
def nm(o): return re.sub(r'[0-9.]+','#',str(o.get('name')))
def q(pat,scr=None,fields=('name','part','note','state','icon','picture','text','text_key'),show=30,notelen=120,F=None):
    F=F or flat(); C=collections.OrderedDict()
    for s,mom,sh,o,par in F:
        if scr and not re.search(scr,s): continue
        t=' '.join(str(o.get(k,'')) for k in fields)
        if re.search(pat,t,re.I):
            k=(s,nm(o)[:60],str(o.get('part')),str(o.get('state')),str(o.get('note'))[:notelen])
            d=C.setdefault(k,{'n':0,'moms':set(),'sh':set(),'boxes':[]})
            d['n']+=1; d['moms'].add(mom); d['sh'].add(sh[:2]); b=box(o)
            if b: d['boxes'].append(b)
    for k,d in list(C.items())[:show]:
        bs=d['boxes']; mx=max(bs,key=lambda b:b[0]*b[1]) if bs else None; mn=min(bs,key=lambda b:b[0]*b[1]) if bs else None
        print(d['n'],len(d['moms']),''.join(sorted(d['sh'])),'|',' | '.join(k),'| max',mx,'min',mn)
    print('rows',len(C))
def txt(o):
    t=o.get('text') or o.get('text_key')
    if t: return str(t)
    for c in (o.get('children') or []):
        if isinstance(c,dict):
            t=c.get('text') or c.get('text_key')
            if t: return str(t)
    return ''
def uses(sel,F,by_name=False,cont=None):
    A=collections.OrderedDict()
    for s,mom,sh,o,par in F:
        if not sel(s,mom,sh,o,par): continue
        k=(s,sh)+((nm(o)[:50],) if by_name else ())
        d=A.setdefault(k,{'moms':set(),'n':0,'boxes':[],'cont':set(),'parts':set(),'notes':set()})
        d['moms'].add(mom); d['n']+=1; b=box(o)
        if b: d['boxes'].append(b+(o.get('_ts'),))
        c=(cont(o,par) if cont else txt(o)) or ''
        if c: d['cont'].add(c[:60])
        d['parts'].add(str(o.get('part'))+('/'+str(o.get('state')) if o.get('state') else '')); 
        if o.get('note'): d['notes'].add(str(o['note'])[:200])
    rows=[]
    for k,d in A.items():
        bs=d['boxes']; b1=[b for b in bs if b[2]==1.0]; flag='' if (b1 or not bs) else ' (layout on disk at %g%%)'%(100*min(b[2] for b in bs)); bs=[b[:2] for b in (b1 or bs)]; mx=max(bs,key=lambda b:b[0]*b[1]) if bs else ('','') ; mn=min(bs,key=lambda b:b[0]*b[1]) if bs else ('','')
        lc=max(d['cont'],key=len) if d['cont'] else ''
        rows.append(dict(screen=k[0],shape=k[1],name=(k[2] if by_name else ''),layouts=len(d['moms']),n=d['n'],largest=('%g x %g'%mx+flag) if bs else '',smallest='%g x %g'%mn if bs else '',content=lc,parts=','.join(sorted(d['parts'])),notes=' // '.join(sorted(d['notes']))[:260]))
    return rows
def show(rows,notes=False):
    for r in rows: print(r['screen'],r['shape'][:4],r['name'],'| lay',r['layouts'],'n',r['n'],'| max',r['largest'],'| min',r['smallest'],'|',r['content'],'|',r['parts'],('| '+r['notes']) if notes else '')
def show2(rows,by='screen',lim=60,notes=False):
    G=collections.OrderedDict()
    for r in rows:
        k=(r['screen'],r['name']) if by=='name' else (r['screen'],)
        G.setdefault(k,[]).append(r)
    for k,rs in list(G.items())[:lim]:
        agg={}
        for r in rs:
            a=agg.setdefault(r['shape'][:2],dict(l=0,n=0,mx=None,mn=None,c='',p=set()))
            a['l']=max(a['l'],r['layouts']); a['n']+=r['n']
            for kk,f in (('mx',max),('mn',min)):
                v=r['largest' if kk=='mx' else 'smallest']
                if v:
                    t=tuple(float(x) for x in v.split(' (')[0].split(' x '))
                    a[kk]=t if a[kk] is None else f(a[kk],t,key=lambda b:b[0]*b[1])
            if len(r['content'])>len(a['c']): a['c']=r['content']
            a['p']|=set(r['parts'].split(','))
            a['f']='*' if '(layout' in r['largest'] else ''
        print(' '.join(k),'::',' ; '.join('%s L%d n%d %s..%s%s'%(s,a['l'],a['n'],'%gx%g'%a['mn'] if a['mn'] else '','%gx%g'%a['mx'] if a['mx'] else '',a.get('f','')) for s,a in sorted(agg.items())),'|',max((a['c'] for a in agg.values()),key=len)[:50],'|',','.join(sorted(set().union(*[a['p'] for a in agg.values()])))[:90],('| '+rs[0]['notes'][:230]) if notes else '')
    print('groups',len(G))
