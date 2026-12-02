import sys, statistics, collections, re, subprocess
sys.path.insert(0,'scratch')
import build
rows=[r for r in build.out if not r['ref'].startswith(('R5 r_side','R5 v_side'))]
def has(s,*ks): return any(k.lower() in s.lower() for k in ks)
def cls(r):
    ro,el,sc,no=r['role'],r['element'],r['screen'],r['note']
    if ro=='banner': return 'head word'
    if ro=='header title': return 'head word' if 'SETTINGS' in el else 'header title'
    if ro=='logo': return 'wordmark (DUSK KNIGHT)'
    if ro=='panel title':
        if has(el,'Save status','DESTRIER') or el.strip()=='RESUME': return 'head (box title, detail name, total)'
        return 'panel or prompt title'
    if ro=='header': return 'header plate'
    if ro=='seal':
        if has(el,'STORE','STABLE','CODEX','header'): return 'header seal'
        if has(el,'logo'): return 'wordmark seal'
        if has(el,'View victory'): return 'seal on a button'
        return 'seal on a head'
    if ro in('header back','back'): return 'Back'
    if ro=='pill':
        if has(el,'HUD','Level 21','health','gold pill 624','kills'): return 'HUD pill'
        if has(el,'coin pill'): return 'wallet (coin pill)'
        if has(el,'+150'): return 'reward pill'
        if has(el,'400'): return 'price pill'
        if has(el,'stepper'): return 'chip'
        if has(el,'toggle'): return 'switch'
        if has(el,' of ') and not has(el,'1 of 3'): return 'count pill'
        return 'badge or tag'
    if ro=='badge': return 'badge or tag'
    if ro=='second':
        if has(el,'two lines','LEVEL SELECT','Export save code') and not has(el,'line of LEVEL'): return 'second2 (two-line iron)'
        return 'second'
    if ro=='small':
        if has(el,'gear','pause'): return 'gear, pause box'
        if has(el,'STORE','STABLE','CODEX'): return 'dock'
        return 'small (row button)'
    if ro=='tab':
        if has(el,'chip','land tab'): return 'chip'
        if has(el,'type pill'): return 'badge or tag'
        return 'tab'
    if ro=='name':
        if has(el,'row label'): return 'line: row label'
        if has(el,'Total gold','preview name','detail name','info panel name','info name','Sunderlance (evolved','Sunderlance name pill','Beat Castellan','boss name') or 'DESTRIER' in el: return 'head (box title, detail name, total)'
        if has(sc,'Level up','Evolution','Treasure','Choose one') or has(el,'card'): return 'card name'
        return 'name'
    if ro=='line':
        if has(el,'helper','purse','can buy','Take ranks','No choices','Skip (plain','line of LEVEL SELECT'): return 'line: foot or helper'
        if has(el,'hint plate'): return 'line: HUD hint'
        if has(el,'Uses Knight','couched','still be fused'): return 'line: running'
        if has(el,'Rank','Damage +','Evolves','mount gains','Stage','(sub-line') or el.strip()=='New': return 'line: stat or rank line'
        if has(el,'row label','stat label','Collected','row line','Reward','Health stat'): return 'line: row label'
        return 'line: running'
    if ro=='value':
        if has(el,'total'): return 'value: total (number_l)'
        if has(el,'timer'): return 'value: HUD timer'
        return 'value'
    if ro=='section head': return 'section head'
    if ro=='stat plate': return 'stat tile'
    if ro=='tile':
        if has(el,'stat tile','strip','code field'): return 'stat tile' if has(el,'stat tile','Time /') else 'row'
        if has(el,'row'): return 'row'
        if has(el,'card'): return 'card'
        return 'picture tile'
    if ro=='card': return 'row' if has(el,'row') and not has(el,'row card') else 'card'
    if ro=='pip': return 'bar (XP)' if has(el,'XP') else 'pip'
    return ro
ORDER=['head word','title plate','seal on a head','seal on a button','panel or prompt title','wordmark (DUSK KNIGHT)','wordmark seal','header title','header plate','header seal','Back','wallet (coin pill)','gear, pause box','hero','main','second','second2 (two-line iron)','small (row button)','dock','tool','tab','chip','switch','head (box title, detail name, total)','name','card name','line: row label','line: running','line: stat or rank line','line: foot or helper','line: HUD hint','value','value: total (number_l)','value: HUD timer','section head','badge or tag','count pill','price pill','reward pill','HUD pill','slot','pip','bar (XP)','card','picture tile','stat tile','row','panel','gap']
for r in rows: r['k']=cls(r)
extra=[]
for r in rows:
    if r['k']=='head word' and r['h']:
        e=dict(r); e['k']='title plate'; e['cap']=None; extra.append(e); r['h_keep']=r['h']
    if r['k']=='header plate' and r['cap']:
        e=dict(r); e['k']='header title'; e['h']=None; e['w']=None; extra.append(e); r['cap']=None
rows+=extra
f1=lambda v:'-' if v is None else f'{v:.1f}'
def lmm(v): return '-' if not v else f'{min(v):.1f} / {statistics.median(v):.1f} / {max(v):.1f} (n {len(v)})'
def short(r): return f"{r['screen']} [{r['ref'].split(' t')[0]}] {r['element']}"
def clusters(rs):
    key=lambda r: r['cap'] if r['cap'] else (r['h'] or 0)
    rs=sorted(rs,key=key); out=[]; cur=[]
    for r in rs:
        if cur and key(r)>key(cur[-1])*1.18 and key(r)-key(cur[-1])>1.5: out.append(cur); cur=[]
        cur.append(r)
    if cur: out.append(cur)
    return out
def item(r):
    p=[]
    if r['h']: p.append(f"plate {r['h']:.1f}"+(f" by {r['w']:.1f}" if r['w'] else ''))
    elif r['w']: p.append(f"wide {r['w']:.1f}")
    if r['cap']: p.append(f"capitals {r['cap']:.1f}")
    return f"{short(r)}: "+', '.join(p)
now=subprocess.check_output('TZ=America/Boise date "+%-I:%M %p Mountain Time, %a %b %-d, %Y"',shell=True,text=True).strip()
o=[]
o.append('# SUMMARY: sideways phone and iPad, every painted screen family, inside a run and outside it\n')
nref={s:len({r['ref'] for r in rows if r['shape']==s}) for s in ('side','ipad')}
o.append(f"Written {now} (clock read). {sum(1 for r in rows if r['shape']=='side')} rows from {nref['side']} sideways references and {sum(1 for r in rows if r['shape']=='ipad')} rows from {nref['ipad']} iPad references. Every number is MEASURED on a ruler crop (`crops/`) unless marked STATED or UNKNOWN. Full rows, errors and crop names are in `MEASURES.md`; the three arrangement lines per reference are at its end.\n")
o.append('How to read it. pt = picture px / 2.167 on the sideways phone (1846 px over 852 pt) and / 1.414 on the iPad (1448 over 1024). The ruler error is 1 to 2 picture px: about 0.5 to 0.9 pt sideways, 0.7 to 1.4 pt on the iPad. On large gold title words the bevel and glow make the edge soft: one file read twice (the Round 5 revive picture is byte for byte the Round 6 `UI65-4_m1 take 2`) gave FALLEN 24.2 and 26.0, so title capitals carry plus or minus 1 pt; plates and small words repeated within 0.5 pt. Derived size = capital height / 0.676 (Vollkorn Bold) and is derived, not measured.\n')
o.append('The paintings do not agree with each other. The same role is painted at clearly different sizes from screen to screen, far outside the error, and on the sideways phone one screen (Level up) is painted in four builds. Use the clusters, not the medians.\n')
o.append('Not counted twice: `/tmp/ref/r_side.webp` (identical to `UI65-4_m1 take 2`) and `/tmp/ref/v_side.webp` (the same painting as `UI66-3_m4_c`; it measured within 1 pt of it everywhere). Their rows stay in `MEASURES.md` as a repeat reading. `/tmp/ref/d_side_m3.webp` is another painting than `UI66-3_m5_c` (it has the boss line) and is counted.\n')
o.append('The Level up title banner was measured before this task and is STATED by the task mail, not by me: iPad plate 63.6, seal 38 lapping 14, capitals 25.8; sideways plate 24, seal 16, capitals 12.7. It is not in the tables below.\n')
for shape,title in (('side','Sideways phone (852 by 393 pt)'),('ipad','iPad (1024 by 768 pt)')):
    o.append(f'\n## {title}\n\n### Per role\n\nAll in pt; least / median / most.\n')
    o.append('| role | rows | plate h | plate w | capital h | derived size at the median capital |\n|---|---|---|---|---|---|')
    by=collections.OrderedDict((k,[]) for k in ORDER)
    for r in rows:
        if r['shape']==shape: by.setdefault(r['k'],[]).append(r)
    for k,rs in by.items():
        if not rs: continue
        hs=[r['h'] for r in rs if r['h']]; ws=[r['w'] for r in rs if r['w']]; cs=[r['cap'] for r in rs if r['cap']]
        if k=='head word': hs=[]; ws=[]
        o.append(f"| {k} | {len(rs)} | {lmm(hs)} | {lmm(ws)} | {lmm(cs)} | {('%.1f'%(statistics.median(cs)/0.676)) if cs else '-'} |")
    o.append('\n### Clusters, role by role\n\nEach role sorted by capital height (by plate height where it has no word); a new letter starts where the next value is more than 18 percent and 1.5 pt above the last.\n')
    for k,rs in by.items():
        if not rs: continue
        cl=clusters(rs); parts=[]
        for i,c in enumerate(cl):
            parts.append(f"({chr(97+i)}) "+'; '.join(item(r) for r in c)+'.')
        o.append(f"- **{k}** ({len(rs)}): "+' '.join(parts))
open('scratch/summary_auto.md','w').write('\n'.join(o)+'\n')
import pickle; pickle.dump(rows,open('scratch/rows.pkl','wb'))
print(len(rows))

# ---------- hand sections ----------
TAP={'main','second','second2 (two-line iron)','small (row button)','dock','tool','tab','chip','switch','Back','gear, pause box','hero'}
h=[]
h.append('\n## Seals: where each one stands (the lap)\n\nFrom the note written at the ruler for each seal. Height by width in pt. Some early notes give the stand in picture px: divide by 2.167 on the sideways phone and by 1.414 on the iPad (sideways: Pause 43 px is 19.8 pt, Victory 48 px is 22.2 pt, Defeat 35 px is 16.2 pt, Buy confirm 36 px is 16.6 pt, FALLEN 49 px is 22.6 pt, SETTINGS 65 px is 30.0 pt; iPad: Pause 41 px is 29.0 pt, Victory 73.5 px is 52.0 pt).\n')
for shape,title in (('side','Sideways phone'),('ipad','iPad')):
    h.append(f'\n{title}:\n')
    for r in sorted([r for r in rows if r['shape']==shape and r['k'] in('seal on a head','header seal','wordmark seal','seal on a button')],key=lambda r:(r['k'],r['h'] or 0)):
        h.append(f"- {r['k']}, {r['screen']} [{r['ref'].split(' t')[0]}]: {f1(r['h'])} by {f1(r['w'])}. {r['note']}")
h.append('\n## Painted under the floors\n\nThe floors: capital height 7.5 pt for any word; 44 pt for the height of a thing that is tapped.\n')
for shape,title in (('side','Sideways phone'),('ipad','iPad')):
    lo=sorted([r for r in rows if r['shape']==shape and r['cap'] and r['cap']<7.5 and r['k']!='title plate'],key=lambda r:r['cap'])
    h.append(f"\n{title}: {len(lo)} measured words under 7.5 pt of capital height"+(':' if lo else '.')+'\n')
    for r in lo: h.append(f"- {r['cap']:.1f}: {short(r)} (role: {r['k']})")
    tp=sorted([r for r in rows if r['shape']==shape and r['k'] in TAP and r['h'] and r['h']<44],key=lambda r:r['h'])
    h.append(f"\n{title}: {len(tp)} measured tapped things under 44 pt of height"+(':' if tp else '.')+'\n')
    for r in tp: h.append(f"- {r['h']:.1f}: {short(r)} (role: {r['k']})")
open('scratch/summary_hand_auto.md','w').write('\n'.join(h)+'\n')
