import re,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from fam import FAM,WRITERS
W='/home/user/workspace/dk_decisions/round7/look_diff_collator/'
SCREENS=[s for _,l in FAM for s in l]
ALIAS={'level up':'level_up','levelup':'level_up','evolve or fuse':'evolve_fuse_choice','evolve fuse choice':'evolve_fuse_choice','choice':'evolve_fuse_choice','leave':'leave_prompt','leave prompt':'leave_prompt',
'end run':'end_run_confirm','end the run':'end_run_confirm','end run confirm':'end_run_confirm','restart':'restart_confirm','restart confirm':'restart_confirm','controller lost':'controller_lost','abandon':'abandon_confirm','abandon confirm':'abandon_confirm',
'buy':'buy_confirm','buy confirm':'buy_confirm','buy prompt':'buy_confirm','refund':'refund_confirm','refund confirm':'refund_confirm','refund prompt':'refund_confirm','delete':'delete_save','delete save':'delete_save','import':'import_save','import save':'import_save',
'banish':'banish_confirm','banish confirm':'banish_confirm','banish prompt':'banish_confirm','revive':'revive_prompt','revive prompt':'revive_prompt','post revive':'post_revive','resume panel':'resume_panel','resume':'resume_panel','save notices':'save_notices',
'ending':'campaign_ending','campaign ending':'campaign_ending','mount won':'mount_won','main menu':'main_menu','main':'main_menu','remap':'remap_keys','remap keys':'remap_keys','world map':'world_map','land view':'land_view',
'codex achievements':'codex_achievements','achievements':'codex_achievements','codex armoury':'codex_armoury','armoury':'codex_armoury','codex bestiary':'codex_bestiary','bestiary':'codex_bestiary','codex':'codex_achievements','codex shell':'codex_achievements','shell':'codex_achievements',
'boss bar':'boss_bar','boss warning':'boss_warning','found banner':'found_banner','teach captions':'teach_captions','lessons':'teach_captions','land rules':'land_rules','app icon':'app_icon','kit swatch':'kit_swatch','forge':'upgrades'}
for s in SCREENS: ALIAS[s]=s; ALIAS[s.replace('_',' ')]=s
def find_screens(txt):
    """screens named in a short text, in order of appearance"""
    t=txt.lower().replace('`','')
    hits=[]
    for a in sorted(ALIAS,key=len,reverse=True):
        for m in re.finditer(r'(?<![a-z_])'+re.escape(a)+r'(?![a-z_])',t):
            if not any(m.start()<e and m.end()>b for b,e,_ in hits): hits.append((m.start(),m.end(),ALIAS[a]))
    out=[]
    for _,_,s in sorted(hits):
        if s not in out: out.append(s)
    return out
ALIAS.update({'fallen':'revive_prompt','post-revive':'post_revive','the choice':'evolve_fuse_choice'})
WOFS={x:l for _,l in WRITERS for x in l}
SHAPE=re.compile(r"all (?:four )?shapes|all four|every shape|upright|sideways|iPad|computer|both phones|both shapes|the three|wide shapes|every Text|Text size|;|\bsheet\b",re.I)
def lead_screens(txt,folder,is_cell=False):
    """screens named at the head of a question (before the shape words), in order"""
    t=txt
    if not is_cell:
        t=re.sub(r'\(([^)]*)\)',lambda m:'('+m.group(1).replace(';',',')+')',t)
        t=re.split(r'\. |: ',t,maxsplit=1)[0][:160]
        m=SHAPE.search(t)
        if m: t=t[:m.start()]
    if re.search(r'all (?:three|four|five|my)(?: [A-Za-z]+)? (?:screens|views)|both screens|^\s*both\s*$|^\s*all\s*$',t,re.I):
        l=WOFS.get(folder,[folder]); return [folder]+[x for x in l if x!=folder]
    return find_screens(t)
def clean(t): return re.sub(r'\s+',' ',t).strip()
def cells(l): return [c.strip() for c in re.split(r'(?<!\\)\|',l.strip().strip('|'))]
PROP=re.compile(r'\b(I would\b|I propose\b|I ask\b|I suggest\b)')
PROP2=re.compile(r'(My proposal:|PROPOSAL:|Proposal:|My PROPOSAL:|PROPOSAL \(|Would do:|I\'d )')
WHY=re.compile(r'(?<=[.;)] )Why: ?|(?<=[.;] )Because\b')
def split_item(t):
    q,p,w=t,'',''
    m=PROP.search(t) or PROP2.search(t)
    if m: q,p=t[:m.start()].strip(),t[m.start():].strip()
    m=WHY.search(p) if p else WHY.search(q)
    if m:
        if p: p,w=p[:m.start()].strip(),p[m.start():].strip()
        else: q,w=q[:m.start()].strip(),q[m.start():].strip()
    return q,p,w
def parse(path,folder):
    """returns (head lines, items). item: dict(id, screens, shape, q, p, w, raw)"""
    L=open(path).read().split('\n')
    head=[];items=[];cur=None;hscr=None;cols=None;htxt=''
    def flush():
        nonlocal cur
        if cur and not cur['id'] and re.match(r'^[A-Z]{0,3}\d+[a-z]? \| ',cur['raw']):
            c=[x.strip() for x in clean(cur['raw']).split(' | ')]
            q=' | '.join(x for x in c[3:] if not re.match(r'(I would|Why)\b',x)); pp=' '.join(x for x in c[3:] if x.startswith('I would')); ww=' '.join(x for x in c[3:] if x.startswith('Why'))
            ss=lead_screens(c[1],folder,True)
            items.append(dict(id=c[0],screens=ss or [folder],shape=c[2] if len(c)>2 else '',q=q,p=pp,w=ww,named=bool(ss),raw=cur['raw'],head=htxt)); cur=None
        if cur:
            t=clean(cur['raw'])
            ss=lead_screens(t,folder) or ([hscr] if hscr else [])
            q,p,w=split_item(t)
            cur.update(screens=ss or [folder],shape='',q=q,p=p,w=w,named=bool(ss),head=htxt)
            items.append(cur); cur=None
    for l in L:
        if re.match(r'^#{1,4} ',l):
            flush(); cols=None; htxt=l.lstrip('# ').strip()
            if not l.startswith('# '):
                f=find_screens(htxt); hscr=f[0] if f else None
            if l.startswith('# ') or not items: head.append(htxt)
            continue
        if l.startswith('|'):
            flush(); c=cells(l)
            if all(re.match(r'^:?-+:?$',x) for x in c): continue
            if cols is None: cols=c; continue
            d=dict(zip(cols,c)); idc=next((k for k in cols if k.strip() in('#','No','No.','Id','id','N')),cols[0])
            sc=next((k for k in cols if re.search(r'screen',k,re.I)),None); sh=next((k for k in cols if re.search(r'shape',k,re.I)),None)
            pc=next((k for k in cols if re.search(r'would|proposal|propose',k,re.I)),None); wc=next((k for k in cols if re.search(r'\bwhy\b|reason',k,re.I)),None)
            ss=lead_screens(d.get(sc,''),folder,True) if sc else []
            qcols=[k for k in cols if k not in(idc,sc,sh,pc,wc)]
            q=' '.join((f"{k}: {d.get(k,'')}" if len(qcols)>1 else d.get(k,'')) for k in qcols if d.get(k,''))
            items.append(dict(id=d.get(idc,''),screens=ss or ([hscr] if hscr else [folder]),shape=d.get(sh,'') if sh else '',q=clean(q),p=clean(d.get(pc,'')) if pc else '',w=clean(d.get(wc,'')) if wc else '',named=bool(ss),raw=l,head=htxt,qlabel=qcols[0] if len(qcols)==1 else ''))
            continue
        cols=None
        m=re.match(r'^\s{0,3}(?:[-*] )?((?:[A-Z]{0,3}-?)?\d+[a-z]?)[.):] +(.*)$',l) or re.match(r'^\s{0,1}[-*] ()(.*)$',l)
        if m:
            flush(); cur=dict(id=m.group(1),raw=m.group(2)); continue
        if not l.strip(): 
            flush(); continue
        if cur: cur['raw']+=' '+l.strip()
        elif not items or True:
            head.append(clean(l)) if len(head)<6 and not items else items.append(dict(id='',screens=[hscr or folder],shape='',q=clean(l),p='',w='',named=False,raw=l,head=htxt,para=True))
    flush()
    for i in items:
        if re.match(r'(~~|STRUCK\b|Struck\b)',i['q']): i['para']=True; i['struck']=True
    return head,items
if __name__=='__main__':
    for f in sorted(os.listdir(W+'_open/snap')):
        folder=f.split('__')[0]
        h,it=parse(W+'_open/snap/'+f,folder)
        print('==',f,len(it),'items;',sum(1 for i in it if i.get('para')),'paras; no proposal:',[i['id'] for i in it if not i['p']])
        from collections import Counter
        print('  ',dict(Counter(i['screens'][0] for i in it)))
        if len(sys.argv)>1:
            for i in it: print('   ',i['id'],i['screens'],'|',i['shape'][:30],'| Q:',i['q'][:int(sys.argv[1])],'| P:',i['p'][:60],'| W:',i['w'][:40])
