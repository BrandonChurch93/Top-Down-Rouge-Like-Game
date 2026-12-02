import sys,re; sys.path.insert(0,'/home/user/workspace/dk_decisions/round7/look_diff_collator/_tools')
from parse import allrecs
W='/home/user/workspace/dk_decisions/round7/look_diff_collator/'
RALL=allrecs(); R=RALL
# the Codex shell stands word for word in three files: keep it once (codex_achievements)
R=[r for r in R if not (r['s'] in('codex_armoury','codex_bestiary') and r['head'].startswith('The Codex shell'))]
def clean(t): return re.sub(r'\s+',' ',t).strip()
def fold(prefix,text,limit=380):
    """return list of lines, each <= limit, split at sentence ends"""
    text=clean(text); out=[]; cur=''
    parts=re.split(r'(?<=[.;]) (?=\S)',text)
    for p in parts:
        while len(p)>limit-len(prefix)-14:
            cut=p.rfind(', ',0,limit-len(prefix)-14)
            if cut<60: cut=p.rfind(' ',0,limit-len(prefix)-14)
            parts_head=p[:cut+1]; p=p[cut+1:].lstrip()
            if cur: out.append(cur); cur=''
            out.append(parts_head.strip())
        if cur and len(cur)+1+len(p)>limit-len(prefix)-14:
            out.append(cur); cur=p
        else: cur=(cur+' '+p).strip()
    if cur: out.append(cur)
    res=[]
    for i,o in enumerate(out):
        res.append(f"- {prefix}{' (continued)' if i else ''}: {o}")
    return res
def sid(r): return f"`{r['s']} {r['id']}`" if r['id'] else f"`{r['s']}` under \"{(r['sub'] or r['head'])[:50]}\""
def by_screen(recs):
    d={}
    for r in recs: d.setdefault(r['s'],[]).append(r)
    return d
def section_letter(letter,title,intro,fn,extra=None):
    L=[title,'']+intro+['']
    d=by_screen([r for r in R if r['id'] and letter in r['let'] and r['let']!='MATCH'])
    scr=sorted(set(r['s'] for r in R))
    hasl=set(r['s'] for r in RALL if r['id'] and letter in r['let'] and r['let']!='MATCH')
    none=[s for s in sorted(set(r['s'] for r in RALL)) if s not in hasl]
    for s in sorted(d):
        L.append(f"### {s} ({len(d[s])})"); L.append('')
        for r in d[s]:
            t=r['text'] if r['kind']!='row' else '. '.join(f"{k}: {v.rstrip('.')}" for k,v in r['cells'].items() if v)+'.'
            tag=sid(r)+(f" [{'+'.join(r['let'])}]" if len(r['let'])>1 else '')
            L+=fold(tag,t)
            if extra: L+=extra(r)
        L.append('')
    L.append(f"Screens whose file has no line lettered {letter} (MEASURED by my reading of the letters):"); L.append('')
    cur=''
    for x in (none or ['none']):
        if len(cur)+len(x)>300: L.append('- '+cur.rstrip(', ')); cur=''
        cur+=x+', '
    L.append('- '+cur.rstrip(', ')); L.append('')
    open(W+fn,'w').write('\n'.join(L))
    return sum(len(v) for v in d.values())
DOUBT=re.compile(r"doubt|if the lead|unless|\bask\b|asks|G2R-13|turns? B|R today|PROPOSAL|proposal|disagree|needs? a ruling|\?|should|I would|to be ruled|is ruled|the lead's to|rule (?:it|this|that)|until|stands until|open",re.I)
def doubts(r):
    out=[]
    for sent in re.split(r'(?<=[.?]) (?=[A-Z`(])',clean(r['text'])):
        if DOUBT.search(sent): out.append(sent)
    if not out: return []
    q=' '.join(out)
    return fold(sid(r)+' doubt or ask, quoted', '"'+q+'"')
n5=section_letter('F','## 5. Floors (F)',["Every line a writer lettered F, whole, in the writer's words (STATED by the file named). A long line is folded into `(continued)` lines. A tag such as `[B+F]` means the writer gave the line both letters."],'_parts/05.md')
n6=section_letter('R','## 6. Rulings named (R)',["Every line a writer lettered R, whole: the ruling named and what the painting shows instead, in the writer's words (STATED by the file named).","Under a line, `doubt or ask, quoted` repeats the sentences of that line in which the writer doubts the ruling, asks to change it, or says what happens if G2R-13 changes it. I picked those sentences by a word search (MEASURED: doubt, if the lead, unless, ask, G2R-13, turns B, R today, PROPOSAL, should, a question mark, until, open, and like words); a sentence picked this way may be only a mention. Where no such line follows, I found none of those words."],'_parts/06.md',doubts)
n8=section_letter('C','## 8. Content corrections (C)',["Every line a writer lettered C (the plan corrects the painting's content), in the writer's words (STATED by the file named)."],'_parts/08.md')
print(n5,n6,n8)

# ---------- shared helpers
SH=[('upright',r'upright|portrait'),('sideways',r'sideways|landscape'),('iPad',r'ipad'),('computer',r'computer|desktop')]
def shapes(t):
    t0=t.lower(); out=[n for n,p in SH if re.search(p,t0)]
    if re.search(r'all four|all shapes|every shape|four shapes|^\(?all\)?\b',t0.strip()) and not out: return ['all shapes']
    if re.search(r'wide shapes|three wide',t0) and not out: return ['wide shapes (sideways, iPad, computer)']
    if re.search(r'\bphones\b',t0) and not out: return ['phones']
    if re.search(r'touch shapes',t0) and not out: return ['touch shapes']
    return out
TAIL=re.compile(r' (?:Rebuild(?:s)?(?: [a-z ]{0,30})?:|->|Need(?:s)?:|How I would rebuild)')
def body(r):
    """the painted/composed part of a record, lead letter kept off"""
    if r['kind']=='row':
        c=r['cells']; ks=list(c)
        ref=next((c[k] for k in ks if k.lower().startswith('reference')),None)
        comp=next((c[k] for k in ks if k.lower().startswith('composed')),None)
        dif=next((c[k] for k in ks if k.lower().startswith('difference')),None)
        what=next((c[k] for k in ks if k.lower() in('what','thing','part')),'')
        shp=next((c[k] for k in ks if k.lower()=='shape'),'')
        if dif is not None: t=dif
        else: t=(what+': ' if what else '')+f"Reference: {ref}. Composed: {comp}."
        return (f"({shp}) " if shp else '')+t
    t=clean(r['text'])
    t=re.sub(r'^\[?(?:MATCH|[BRFCK])(?:(?:, or |, | and | or |/)[BRFCK])*\]?\.? ?','',t) if re.match(r'^\[?(?:MATCH|[BRFCK])\b',t) else t
    m=TAIL.search(t)
    return t[:m.start()].strip() if m else t
def one(t,limit=240):
    t=clean(t)
    if len(t)<=limit: return t
    cut=max(t.rfind('. ',0,limit),t.rfind('; ',0,limit))
    if cut<110: cut=t.rfind(' ',0,limit)
    return t[:cut+1].strip()+' [cut here; the rest is in the line]'

# ---------- section 9
L=['## 9. Arrangement, per screen and shape','',
"Each line is one arrangement line of a DIFF.md, in the writer's words (STATED by the file named): what the painting has and what the composed screen has. I kept the part before the writer's `Rebuild` or `Need` and cut any line to about 240 characters; `[cut here]` marks it. Lines the writer marked MATCH are left out.",
"The shape named in front of a line is the shape the writer's line names (MEASURED: read from the line's first words); `not said` means the line names none, which in most files means every shape.",'']
ORDER=['all shapes','upright','sideways','iPad','computer']
arr=[r for r in R if r['id'] and r['cat']=='arr' and r['let']!='MATCH']
d=by_screen(arr)
for s in sorted(d):
    L.append(f"### {s}");L.append('')
    rows=[]
    for i,r in enumerate(d[s]):
        b=body(r)
        ctx=(r['sub']+' ' if re.search(r'phone|ipad|computer',r['sub'],re.I) else '')
        sh=shapes(ctx+b[:110]) or shapes(ctx+b) or ['not said']
        key=min([ORDER.index(x) if x in ORDER else 0 for x in sh])
        if len(sh)>1 and all(x in ORDER for x in sh): key=key+0.5
        rows.append((key,i,sh,r,b))
    for key,i,sh,r,b in sorted(rows,key=lambda x:(x[0],x[1])):
        L.append(f"- {', '.join(sh)} | `{r['s']} {r['id']}` [{'+'.join(r['let']) or 'no letter'}]: {one(b)}")
    L.append('')
open(W+'_parts/09.md','w').write('\n'.join(L))
print('s9',len(arr))

# ---------- section 4: painted sizes
PM=re.compile(r'\b(painted|painting|reference|ref\b|the board|sheet shows)',re.I)
CM=re.compile(r'\b(composed|mine\b|my\b|kit\b)',re.I)
NUM=re.compile(r'\d')
GROUPS=[('title, display',r'title|lettering|display|heading|`[A-Z ]{4,}`.*capital|capitals'),('button',r'button|plate word|continue|buy\b|start\b|collect|skip|cancel|confirm|back\b|tool'),
 ('name',r'\bname'),('body',r'body|line\b|lines\b|description|help|note|caption|label|word|text|type|numeral|number|price|count|value'),
 ('tab',r'\btabs?\b'),('banner, crest, divider',r'banner|crest|seal|divider|rule\b|ribbon'),('card, tile, picture',r'card|tile|picture|portrait|medallion|figure|mount|art'),
 ('icon, pip, pill',r'icon|pip|pill|badge|coin|padlock|arrow|gear|tag'),('panel, prompt, plate',r'panel|prompt|plate|header|row|strip|box|frame|pane|wallet|well|bar\b|width|height|size')]
def group(th):
    t=th.lower()
    for g,p in GROUPS:
        if re.search(p,t): return g
    return 'other'
def unit(t):
    u=[x for x in ('pt','px','%') if re.search(r'\d ?'+re.escape(x)+r'(?![a-z])',t) or (x!='%' and re.search(r'\b'+x+r'\b',t))]
    return ', '.join(u) if u else 'not written on the line'
def cell(t,n=150):
    t=clean(t).strip(' .;,:').replace('|','/')
    return t if len(t)<=n else t[:t.rfind(' ',0,n)]+' [cut]'
rows=[]
def add(th,sh,pa,co,un,r,idx):
    rows.append(dict(g=group(th),th=cell(th,70),sh=sh,pa=cell(pa),co=cell(co) if co else 'not given on the line',un=un,s=r['s'],src=(r['id'] or ('table "'+r['head'][:38]+'"')),k=idx))
idx=0
for r in R:
    idx+=1
    if r['cat']=='reb' or r['let']=='MATCH': continue
    if r['kind']=='trow' and r['cat']=='size':
        h=r['hdr']; thing=r['cells'][h[0]]
        for col in h[1:]:
            v=r['cells'].get(col,'')
            if not NUM.search(v): continue
            sep=' / ' if ' / ' in v else ', '
            i=v.rfind(sep)
            pa,co=(v[:i],v[i+len(sep):]) if i>0 else (v,'')
            sh=shapes(col); 
            un='px (of 1920)' if 'omputer' in col else 'pt'
            add(thing,', '.join(sh) or col,pa,co,un+' (by the table\'s heading)',r,idx)
        continue
    if not r['id']: continue
    if r['kind']=='row':
        c=r['cells']; ks=list(c)
        ref=next((c[k] for k in ks if k.lower().startswith('reference')),None)
        comp=next((c[k] for k in ks if k.lower().startswith('composed')),None)
        dif=next((c[k] for k in ks if k.lower().startswith('difference')),None)
        what=next((c[k] for k in ks if k.lower() in('what','thing','part')),'')
        shp=next((c[k] for k in ks if k.lower()=='shape'),'')
        if dif is not None:
            if r['cat']!='size' or not NUM.search(dif): continue
            m=NUM.search(dif); th=dif[:m.start()].strip() or dif[:40]; rest=dif[m.start():]
            i=rest.rfind(', '); pa,co=(rest[:i],rest[i+2:]) if i>0 else (rest,'')
            add(th,shp or 'not said',pa,co,unit(dif) if unit(dif)!='not written on the line' else ('px' if 'computer' in shp.lower() else 'pt')+' (file\'s rule; not on the line)',r,idx)
        else:
            if not (ref and NUM.search(ref)) or (r['cat']!='size' and not re.search(r'\d ?(pt|px|%)',ref)): continue
            th=what or re.split(r'[:,(]| about | is | are ',ref)[0]
            add(th,shp or ', '.join(shapes(ref)) or 'not said',ref,comp or '',unit(ref+' '+(comp or '')),r,idx)
        continue
    t=body(r)
    if r['cat'] not in('size','arr','trim','floor'): continue
    th=re.split(r'(?<=[A-Za-z`)\]])[.:] ',t,maxsplit=1)[0]
    cursh=shapes(th)
    last=None
    for piece in re.split(r'(?<=[.;]) (?=\S)',t):
        sh=shapes(piece) or cursh
        if shapes(piece): cursh=shapes(piece)
        pm=PM.search(piece); cm=None
        if pm:
            cm=CM.search(piece,pm.end())
            pa=piece[pm.start():cm.start()] if cm else piece[pm.start():]
            co=piece[cm.start():] if cm else ''
            if NUM.search(pa) and (r['cat']=='size' or re.search(r'\d ?(pt|px|%)|\d by \d',pa)):
                add(th,', '.join(sh) or 'not said',pa,co,unit(piece),r,idx); last=rows[-1] if not co else None
                continue
        cm=CM.search(piece)
        if cm and last is not None and NUM.search(piece[cm.start():]):
            last['co']=cell(piece[cm.start():]); 
            if last['un']=='not written on the line': last['un']=unit(piece)
            last=None
G=[g for g,_ in GROUPS]+['other']
rows.sort(key=lambda x:(G.index(x['g']),x['s'],x['k']))
L=['## 4. Painted sizes the writers read','',
"One row per painted size a writer wrote down, with the composed size where the same line gives it. The painted and composed cells are the writer's own clauses, copied (STATED by the file named); numbers are not rounded or averaged. `about` is the writer's word. A cell marked `[cut]` is cut at about 150 characters.",
"The first column is my grouping, made by matching words in the writer's name for the thing (MEASURED by word match, not a judgement): `title, display`, `button`, `name`, `body` (lines, words, numerals, labels), `tab`, banner and crest, card and tile, icon and pill, panel and plate, other. A row may sit in the wrong group; the writer's word is in column two.",
"Unit: as written on the line. Where a line gives none, the files' rule is pt on phones and iPad and px of 1920 on the computer. Many writers read a letter size as the height of the capitals; the line says which.",
"The split between painted and composed is made at the writer's word `composed` or `mine`; where a row reads oddly, read the line named.",
"Rows were picked by a search for a painted or reference clause that holds a number (MEASURED: "+str(len(rows))+" rows). Size lines with no number in them are not here.",'']
cur=None
for x in rows:
    if x['g']!=cur:
        cur=x['g']; L+=['',f"### Group: {cur}",'','| Thing (writer\'s word) | Shape | Painted size | Composed size | Unit | Screen | DIFF line id |','| --- | --- | --- | --- | --- | --- | --- |']
    L.append(f"| {x['th']} | {x['sh']} | {x['pa']} | {x['co']} | {x['un']} | {x['s']} | {x['src']} |")
L.append('')
open(W+'_parts/04.md','w').write('\n'.join(L))
print('s4',len(rows))

# ---------- section 7: questions
Q=re.compile(r"\?(?!`)|PROPOSAL|\bproposal|needs? a ruling|need a rule|to be ruled|is ruled|if ruled|the lead (?:rules|decides|may|must|should|to|can|picks|chooses|says)|ask(?:s|ed)? (?:of )?the lead|word from the lead|for the lead|to the lead|lead's (?:call|word|choice|to )|if the lead|unless told|unless the lead|\bI ask\b|UNKNOWN|which ruling|say so if|tell me|one of the two|your call|a ruling:",re.I)
def sents(t): return re.split(r'(?<=[.?]) (?=[A-Z`(\[])',clean(t))
L=['## 7. Questions to the lead','',
"Per screen: every sentence in which a writer asks a question, says something needs a ruling, writes UNKNOWN, or marks a PROPOSAL, quoted (STATED by the file named). I picked the sentences by a word search over every line of each file (MEASURED: a question mark, PROPOSAL, proposal, needs a ruling, to be ruled, if ruled, the lead with a verb, for the lead, UNKNOWN, unless told, which ruling, say so if); a sentence picked this way may be only a mention, and a question worded without those words is not here.",
"A source `under \"...\"` names the heading of a line that has no id. A quote over about 300 characters is cut with `[cut]`.",'']
nq=0
qd={}
for r in R:
    if r['kind']=='trow' and r['cat']=='other': continue
    seen=set()
    askhead=re.search(r'^Asked|proposals',r['head'],re.I) is not None
    for snt in sents(r['text'] if r['kind']!='row' else r['text']):
        if re.match(r'^(Labels|Letters|How measured)\b',snt) or 'PROPOSAL (mine)' in snt or 'PROPOSAL marks' in snt: continue
        if (Q.search(snt) or askhead) and snt not in seen:
            seen.add(snt); qd.setdefault(r['s'],[]).append((r,snt))
for s in sorted(qd):
    L.append(f"### {s} ({len(qd[s])})");L.append('')
    for r,snt in qd[s]:
        q=snt if len(snt)<=300 else snt[:snt.rfind(' ',0,300)]+' [cut]'
        src=sid(r)+(' (in the rebuild or needs list)' if r['cat']=='reb' and r['id'] else '')
        if re.search(r'^Asked|proposals',r['head'],re.I): src=f"`{r['s']}` under \"{r['head'][:50]}\""

        L.append(f"- {src}: \"{q}\""); nq+=1
    L.append('')
open(W+'_parts/07.md','w').write('\n'.join(L)); print('s7',nq)

# ---------- section 10: one writer on another's screen
WR={'title':'T','main_menu':'T','resume_panel':'T','abandon_confirm':'T','campaign_ending':'E','credits':'E','app_icon':'E','kit_swatch':'E','pause':'P','leave_prompt':'P','end_run_confirm':'P','restart_confirm':'P','controller_lost':'P','level_up':'L','banish_confirm':'L','evolution':'V','evolve_fuse_choice':'V','fusion':'V','delete_save':'S','import_save':'S','remap_keys':'S','save_notices':'S','upgrades':'U','refund_confirm':'U','loadout':'O','outfitter':'O','stable':'M','mount_won':'M','boss_bar':'B','boss_warning':'B','store':'R','buy_confirm':'R'}
NAMES={'title':r'\bTitle screen|\bthe Title\b|`title`','main_menu':r'Main menu|\bMain\b(?! action)|`main_menu`','resume_panel':r'Resume panel|Resume card|`resume_panel`','abandon_confirm':r'Abandon|`abandon_confirm`',
'campaign_ending':r'Ending\b|`campaign_ending`','credits':r'\bCredits\b','app_icon':r'App icon|`app_icon`','kit_swatch':r'[Kk]it swatch|`kit_swatch`','pause':r'\bPause\b(?! box)|\bPause\'s|`pause`','leave_prompt':r'Leave prompt|`leave_prompt`',
'end_run_confirm':r'End the run|`end_run_confirm`','restart_confirm':r'Restart\b|`restart_confirm`','controller_lost':r'[Cc]ontroller lost|`controller_lost`','level_up':r'Level[- ]up|`level_up`','banish_confirm':r'Banish prompt|`banish_confirm`',
'evolution':r'\bEvolution\b|`evolution`','evolve_fuse_choice':r'`evolve_fuse_choice`|[Cc]hoice screen','fusion':r'\bFusion\b|`fusion`','delete_save':r'Delete prompt|`delete_save`|DELETE SAVE','import_save':r'Import prompt|`import_save`','remap_keys':r'Remap|`remap_keys`','save_notices':r'`save_notices`|[Ss]ave notices',
'upgrades':r'\bUpgrades\b|\bForge\b|`upgrades`','refund_confirm':r'Refund prompt|`refund_confirm`','loadout':r'\bLoadout\b|`loadout`','outfitter':r'\bOutfitter\b(?! as)|`outfitter`','stable':r'\bStable\b|`stable`','mount_won':r'Mount won|`mount_won`','boss_bar':r'[Bb]oss bar|`boss_bar`','boss_warning':r'[Bb]oss warning|`boss_warning`',
'store':r'\bStore\b|`store`','buy_confirm':r'Buy prompt|`buy_confirm`','chest':r'\bChest\b|`chest`','hud':r'\bHUD\b','land_view':r'Land view|`land_view`','settings':r'\bSettings\b|`settings`','world_map':r'World [Mm]ap|`world_map`','victory':r'\bVictory\b|`victory`','defeat':r'\bDefeat\b|`defeat`','found_banner':r'[Ff]ound banner|`found_banner`',
'codex':r'\bCodex\b','revive':r'\bRevive\b|`revive_prompt`|`post_revive`','teach':r'`teach_captions`|[Tt]each captions','land_rules':r'Land rules|`land_rules`'}
GEN=re.compile(r"\b[A-Za-z' ]{2,24} writer(?:'s)?\b|not my part|not mine|another writer|other writers|shared with|the same (?:part|piece|head) as|all (?:the )?writers",re.I)
L=['## 10. Things said by one writer that touch another\'s screen','',
"Per screen (the file that says it): each sentence that names another writer, another writer's screen, or a part said to be shared with one, quoted (STATED by the file named). I picked the sentences by a search for the screens' names and for the words `writer`, `not my part`, `not mine`, `shared with` (MEASURED). Screens of the same writer are left out. A quote over about 300 characters is cut with `[cut]`.",'']
for _c in ('codex_achievements','codex_armoury','codex_bestiary'): WR[_c]='codex'
n10=0;d10={}
for r in R:
    if r['kind']=='trow' and r['cat']=='other': continue
    me=WR.get(r['s'],r['s'])
    for snt in sents(r['text']):
        hit=[]
        for n,pat in NAMES.items():
            if n==r['s'] or WR.get(n,n)==me: continue
            if n=='hud' and r['s'] in('boss_bar','boss_warning','evolution','evolve_fuse_choice','fusion','chest','level_up','found_banner','pause'): 
                if not re.search(r"HUD writer|HUD's (?:writer|file|module)|the HUD (?:must|should|needs|has to)",snt): continue
            if re.search(pat,snt): hit.append(n)
        g=GEN.search(snt)
        if g and not hit and re.search(r'layout writer|writer for|writer, Mon',snt) and not r['id']: continue
        if hit or g:
            d10.setdefault(r['s'],[]).append((r,snt,hit))
for s in sorted(d10):
    L.append(f"### {s} ({len(d10[s])})");L.append('')
    seen=set()
    for r,snt,hit in d10[s]:
        if snt in seen: continue
        seen.add(snt)
        q=snt if len(snt)<=300 else snt[:snt.rfind(' ',0,300)]+' [cut]'
        L.append(f"- {sid(r)} touches {', '.join(hit) if hit else 'another writer (named in the quote)'}: \"{q}\""); n10+=1
    L.append('')
open(W+'_parts/10.md','w').write('\n'.join(L)); print('s10',n10)
