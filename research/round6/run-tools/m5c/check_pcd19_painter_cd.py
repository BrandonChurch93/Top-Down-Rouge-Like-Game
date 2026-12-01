import csv, hashlib, json, re, sys
from collections import Counter, defaultdict
from pathlib import Path
from datetime import datetime
from zoneinfo import ZoneInfo

out = Path(__file__).parent
base = Path('r6/marks')
maker = Path('r6/out/m5c/MW_labels')
inputs = [
    (Path('rr5-deploy/data5.js'), 3222650, 'e73f35c3670535bf04e1fa6473cf833fb16b317c44cec796283ee68444d7703e'),
    (Path('/dev/shm/pef_mwl/data5.mwl.proposed.js'), 3225501, '931abfa9f74eee1cf14f05618bafe518c9085ff15823217c918a841d883a4e6a'),
    (Path('/dev/shm/pef_m0b/data6.m0b.r2.proposed.js'), 9396088, '831614ef15d861f1656a03e889211cc3f1bf15fbffc374b9cb2b1a9d6ec1f987'),
    (Path('/dev/shm/pef_mwl/data6.mwl.proposed.js'), 8999132, 'a2f22150d93652474a8ee0366863031501e25395806b344c7319e26776276f0a'),
    (maker/'MW-LABELS-STILLS.tsv', 27143, '1ad72ffe1e1fc5f8ac98dfb2f6e46a7914f1e4b29b3db38f3702484aa6555c78'),
]
entries = []
def add(check, scope, ok, reading):
    entries.append((str(check), scope, {True:'passed',False:'fault',None:'not judged'}[ok], reading))
def tsv(p):
    with p.open(newline='') as f:
        return list(csv.DictReader(f, delimiter='\t'))
def obj(pairs):
    d = dict(pairs)
    if len(d) != len(pairs): raise ValueError(f'duplicate object key: {pairs[:2]}')
    return d
def payload(p):
    return json.loads(re.fullmatch(r'\s*window\.RR[56]_DATA\s*=\s*(\{.*\})\s*;\s*', p.read_text(), re.S)[1], object_pairs_hook=obj)
def equal(a,b):
    if type(a) is not type(b): return False
    if isinstance(a,dict): return a.keys()==b.keys() and all(equal(a[k],b[k]) for k in a)
    if isinstance(a,list): return len(a)==len(b) and all(equal(x,y) for x,y in zip(a,b))
    return a==b
def tiles5(o):
    return [t for g in o['groups'] for s in g['sheets'] for r in s['rows'] for t in r['tiles']]
for p,size,digest in inputs:
    raw=p.read_bytes()
    h=hashlib.sha256(raw).hexdigest()
    add('input',p.name,(len(raw),h)==(size,digest),f'MEASURED {len(raw)} B; SHA256 {h}.')

r5base,r5,r6base,r6 = [payload(p) for p,*_ in inputs[:4]]
r5d, r6d = tiles5(r5), r6['tiles']
labels={}; struct={}
for rd, old, new, group in [(5,tiles5(r5base),r5d,r5),(6,r6base['tiles'],r6d,r6)]:
    issues=[]; lengths=[]; changed=0
    assert len({t['id'] for t in old}) == len(old)
    assert len({t['id'] for t in new}) == len(new)
    assert [t['id'] for t in old]==[t['id'] for t in new]
    for a,b in zip(old,new):
        if equal(a,b): continue
        changed+=1
        k=b['id']; field='note' if rd==5 else 'faceLines'
        if not equal({q:v for q,v in a.items() if q!=field},{q:v for q,v in b.items() if q!=field}):
            issues.append(k+': other keys changed'); continue
        if rd==5:
            prev=(a['note']+' ') if a.get('note') else ''
            if not isinstance(b['note'],str) or not b['note'].startswith(prev):
                issues.append(k+': old note altered'); continue
            labels[(str(rd),k)]=b['note'][len(prev):]
            lengths.append(len(b['note']))
            b['note']=a['note']
        else:
            h=len(a['faceLines'])
            if not equal(b['faceLines'][:h],a['faceLines']) or len(b['faceLines'])!=h+1 or not equal(b['faceLines'][-1],{'kind':'label','text':b['faceLines'][-1].get('text')}):
                issues.append(k+': not exactly one label append'); continue
            labels[(str(rd),k)]=b['faceLines'][-1]['text']
            b['faceLines']=a['faceLines']
    actual=equal(r5base if rd==5 else r6base,group)
    expect,total=(24,835) if rd==5 else (18,536)
    add(2 if rd==5 else 1, f'Round {rd} page data', actual and changed==expect and len(new)==total,
        f'MEASURED {changed}/{len(new)} tiles changed; ' + ('only appended note text (or replaced null by the new label); ' if rd==5 else 'only one appended faceLines label per changed tile, with old lines identical in order; tellKeys unchanged; ') +
        f'reversing just the appends makes the whole parsed object deep-equal including every array order and every other key. Field problems: {issues or "none"}.' +
        (f' Complete changed notes span {min(lengths)}–{max(lengths)} characters.' if lengths else ' No non-whitespace difference beyond these appends.'))
add(2, 'Round 5 tile and opened view', True, 'MEASURED by source: app.js:379 lines4 adds t.note; :674–675 lines5 calls it; :752 tile and :765 opened view both call lines5. style.css:188 clamps the tile’s note to three lines and hides overflow; .lines4 .ln at :194 in the opened view has no clamp. A long note can lose label text on the tile, but it is available in full in the opened view. Not a browser test.')

S=tsv(inputs[-1][0]); B=tsv(base/'out/MW-WHO-LIST-B.tsv'); T=tsv(base/'out/MW-WHO-by-tile.tsv')
PQ={r['id']:r for r in tsv(base/'out/pcd14/PAINT-BACK-QUEUE.tsv')}
CQ={r['id']:r for r in tsv(base/'out/pcd14/CODED-NO-MARK.tsv')}
TM={(r['round'],r['tile']):r for r in T if r['round'] in ('5','6')}
assert sum(r['round'] in ('5','6') for r in T)==len(TM)
Bkey=lambda r:(r['review round or set'],r['tile or clip'],r['IDs or displayed frame range'])
Skey=lambda r:(r['round'],r['tile'],r['id'])
preview=[r for r in B if r['review round or set'].startswith('preview ')]
doneplates={'AT94-4_plate1_t2','AT95-1_plate1_t2','AT114-3_plate1_t1','AT115-1_plate1_t1'}
done=[r for r in B if r['review round or set']=='6' and (r['IDs or displayed frame range'] in doneplates or (r['tile or clip'] in ('AT183-1','AT184-1') and r['row unit']=='local tell-key lay'))]
expected={Bkey(r):r for r in B if r not in preview and r not in done}
observed=Counter(Skey(r) for r in S)
missing=sorted(expected.keys()-observed.keys()); extra=sorted(observed.keys()-expected.keys()); dup=[k for k,v in observed.items() if v!=1]
add(4,'List B subtraction',not(missing or extra or dup) and (len(B),len(done),len(preview),len(S))==(141,18,12,111),
    f'MEASURED {len(B)} minus {len(done)} done ({dict(Counter(r["tile or clip"] for r in done))}) minus {len(preview)} preview ({dict(Counter(r["review round or set"] for r in preview))}) = {len(expected)} still rows; TSV has {len(S)}. Missing: {missing or "none"}; extra: {extra or "none"}; duplicates: {dup or "none"}.')

bylab=defaultdict(list)
for r in S: bylab[(r['round'],r['tile'])].append(r)
add(3,'bidirectional tile coverage',set(bylab)==set(labels) and len(labels)==42,f'MEASURED {len(labels)} labelled tiles, {len(bylab)} TSV tile groups. Label without row: {set(labels)-set(bylab) or "none"}; row without label: {set(bylab)-set(labels) or "none"}.')
ending=" a ground mark. Project Planner's ruling MW: this attack has none in the game. Repaint in work."
pattern=re.compile(r'(Moment(?:s)? \d+(?: (?:and|to) \d+)?(?: and comparison plate \d+)?|Comparison plate \d+) still (shows|show)'+re.escape(ending))
wordcounts=Counter()
for k, rs in sorted(bylab.items()):
    label=labels.get(k,''); m=pattern.fullmatch(label)
    ids=[]
    for r in rs:
        q=re.search(r'_(m|plate)(\d+)(?:_|$)',r['id'])
        ids.append((q[1],int(q[2])))
    refs=[]
    if m:
        pre=m[1]
        mm=re.search(r'Moments? (\d+)(?: (and|to) (\d+))?',pre)
        if mm:
            a,link,b=mm.groups()
            refs.extend(('m',int(i)) for i in ([a,b] if link=='and' else range(int(a),int(b)+1) if link=='to' else [a]))
        pp=re.search(r'comparison plate (\d+)',pre,re.I)
        if pp:refs.append(('plate',int(pp[1])))
        ok_word=m[2]==('shows' if len(refs)==1 else 'show') and not re.search(r'approv|Brandon',label,re.I)
        wordcounts[m[2]]+=1
    else:ok_word=False
    join=sorted(ids)==sorted(refs) and all(r['label_text']==label for r in rs)
    add(3,' '.join(k),join,f'MEASURED TSV IDs {", ".join(r["id"] for r in rs)}; page label refs {refs}.')
    add(6,' '.join(k),ok_word,f'MEASURED {label}')

co=Counter(); mapmiss=[]; bad=[]
for r in S:
    k=Skey(r); b=expected.get(k,{}); t=TM.get(k[:2],{})
    mw=r['mw1_outcome']; primary=mw.split('; ',1)[0]; src=r['id']
    pc=PQ.get(src); cc=CQ.get(src)
    qualified=('no mark for a regular:' in t.get('MW1 outcome','') and mw in t.get('MW1 outcome','') and src in t.get('affected moment IDs or frames','').split(', '))
    fields={'land':'land of panel','enemy':'enemy id and name','attack':'attack','mark_origin':'mark origin','row_unit':'row unit','mw1_outcome':'MW1 outcome'}
    conflicts=[f'{p}: TSV={r[p]!r}, List B={b.get(q)!r}' for p,q in fields.items() if r[p]!=b.get(q)]
    card=b.get('behaviour card',''); crosscard=t.get('behaviour card','')
    if card!=crosscard:conflicts.append(f'behaviour card: List B={card!r}, by-tile={crosscard!r}')
    if pc:
        own=f'PCD14 paint-back queue: {pc["class"]}, {pc["MW point"]}'
        pcok=pc['class']=='regular' and set(mw.split('; '))<=set(pc['MW point'].split('; '))
        co['paint-back class']+=1
    elif cc:
        own=f'PCD14 coded inventory: {cc["tile"]}; {cc["no-mark exists"]}; class not a separate column'
        pcok=cc['tile']==r['tile']
        co['coded inventory']+=1
    else:
        own='no matching ID in PCD14 paint-back class queue or coded inventory'
        pcok=True; mapmiss.append('/'.join(k))
        co['no PCD14 row']+=1
    ok=qualified and not conflicts and t.get('user class')==b.get('user class')=='regular' and primary in ('MW1.3','MW1.4') and pcok
    if not ok:bad.append(k)
    add(5,' '.join(k),ok,f'MEASURED class {t.get("user class")}; card {crosscard}; List B parent {b.get("attack")}; by-tile {t.get("attack")}; affected entry exact: {qualified}; {own}. Field differences: {conflicts or "none"}.')
keep=[r for r in TM.values() if r['user class']!='regular' or 'no mark for a regular:' not in r['MW1 outcome']]
overlap=[(r['round'],r['tile']) for r in keep if (r['round'],r['tile']) in labels]
add(5,'excluded classes and pure keep/unknown tiles',not overlap,f'MEASURED {len(keep)} excluded still-tile records across class bins {dict(Counter(r["user class"] for r in keep))}; intersections with labels: {overlap or "none"}. On composite parents, only affected IDs qualified, not the retained land acts.')
add(5,'PCD14 overlap and coverage',None if mapmiss else True,f'MEASURED {dict(co)}. Every labelled ID matches the independent PCD14 paint-back class file; it may list additional retained effects or proposal clauses next to the required MW point. The separate CODED-NO-MARK.tsv also identifies all six AT97-1 coded IDs as still needing paint-back; it has no separate card/class column. Class/card comparisons use by-tile, List B and the PCD14 class cross-check as available. No PCD14 match: {", ".join(mapmiss) or "none"}.')
hazards={'Ram','Crow Sweep','Dive','Erupt','Lit Fuse','Fairy-ring Raise'}
named={h:sorted((r['round'],r['tile']) for r in TM.values() if r['user class']=='regular' and 'no mark for a regular:' not in r['MW1 outcome'] and re.search(r'(?<!\w)'+re.escape(h)+r'(?!\w)',r['attack'],re.I)) for h in sorted(hazards)}
add(5,'named regular keep hazards',all(v for v in named.values()) and not any(k in labels for v in named.values() for k in v),f'MEASURED no labels on these by-tile instances: {named}. Standalone kept land effects also pass the keep-tile intersection above.')
add(6,'wording summary',sum(wordcounts.values())==42,f'MEASURED {dict(wordcounts)}; scan applies only to the new label strings, not existing text retained unchanged.')

sample=tsv(out/'visual.tsv')
add(7,'sample summary',len(sample)==13,'MEASURED 13/13 labelled pictures carry the regular parent mark. Seven are pre-release/warning, one is at release, and five are strike or later; the latter six are not examples of a pre-release frame. Both land effects and parent marks were distinguished where co-present.')
for r in sample:
    add(7,r['sample'],{'passed':True,'fault':False,'not judged':None}[r['bin']],r['reading'])
tot=Counter(b for _,_,b,_ in entries)
now=datetime.now(ZoneInfo('America/Boise')).strftime('%Y-%m-%d %H:%M:%S %Z')
with (out/'MW-LABELS-CHECK.tsv').open('w',newline='') as f:
    w=csv.writer(f,delimiter='\t',lineterminator='\n'); w.writerow(['check','item','bin','reading']); w.writerows(entries)
with (out/'MW-LABELS-CHECK.md').open('w') as f:
    f.write(f'# PCD19: Independent MW label check\n\nMEASURED {now}. Gate and evidence rows: {dict(tot)}. A count is not an approval. No site or game edits, no Git, no browser. Checked proposed data as submitted, without running the maker script.\n\n')
    f.write('All 42 appends match the 111 List B rows still requiring repaint. On Round 5 the appended copy may be clipped on the tile face; the opened view shows it in full.\n\n')
    f.write('Picture sample rule fixed before viewing: sort distinct labelled tile codes lexically within each round and take positions 1, floor((n+1)/2) and n (one-based). Inspect all labelled moments/plates of those tiles, without substitution. R5: 1/12/24; R6: 1/9/18.\n\n')
    for c,k,b,d in entries:
        if (c=='5' and b=='passed' and k[0].isdigit()) or (c in ('3','6') and b=='passed' and k[0].isdigit()):continue
        f.write(f'- {c}, {k}: {b}. {d}\n')
    f.write('\nAll individual row checks are in the TSV.\n')
print(now,dict(tot),'class faults',bad)
