import re,sys; sys.path.insert(0,'/home/user/workspace/dk_decisions/round7/look_diff_collator/_tools')
from parse import allrecs
W='/home/user/workspace/dk_decisions/round7/look_diff_collator/'
src=open(W+'_parts/02_hand.md').read().split('\n')
def cells(l): return [c.strip() for c in l.strip().strip('|').split('|')]
# split file: before table, table rows, after
i0=next(i for i,l in enumerate(src) if l.startswith('| # |'))
i1=next(i for i in range(i0,len(src)) if not src[i].startswith('|'))
rows=[cells(l) for l in src[i0+2:i1]]
groups=[];
for c in rows:
    base=c[0].split(' ')[0]
    if groups and groups[-1][0]==base: groups[-1][1].append(c)
    else: groups.append([base,[c]])
ADD={ # base: (extra screens, extra ids, extra wish)
 '1a':(['victory','found_banner'],'victory A11, T1; found_banner 13',"a short kind with the red pennant (`title_banner(short=True)`, `ribbon.red`; K if that piece is not the pennant); the kit's `panel.crest` at a notice plate's top edge \"if the lead rules a crest on passing notices\""),
 '1c':(['buy_confirm'],'buy_confirm S1, T1, T2',"`chrome.prompt(crest=True)`; the ruled prompt title size and colour"),
 '2':(['buy_confirm','victory'],'buy_confirm S4; victory A14, S3',"a taller main button beside three lower ones on one line"),
 '3':(['victory'],'victory A4',"the field with no HUD under the panel (`chrome.parent` or `chrome.hud` with the HUD off; \"one word from the lead\")"),
 '5':(['victory'],'victory A6, T4, T5, S6',"a block frame with a heading seat; `w.section_strip(gold=True)`; `pill.dark` seated on the frame's edge"),
 '6':(['victory'],'victory A10, T3',"the divider part with a centre star over a total row"),
 '9':(['buy_confirm'],'buy_confirm A3',"`chrome.prompt` width per shape"),
 '21':(['victory','buy_confirm'],'victory A5, S5; buy_confirm A5',"a shared stat plate (icon, rule, label, value; two arrangements); `chrome.prompt(facts=)` drawn as plates (kit `plate.stat`)"),
 '24':(['buy_confirm'],'buy_confirm A1, A2, S2',"`chrome.prompt(art=, price=)` laying the tile beside a price pill; the price pill part"),
 '25':(['victory'],'victory A7, A8, A10',"the results row with a plate and `lit=`, and `icon=`; the total row at a `total` size"),
 '33':(['victory'],'victory T8',"the focus style of G2R-13 (a bright double gold rim on the plate itself)"),
 '34':(['victory'],'victory A3',"a fade on the scroll frame's cut edge and a stop on a whole row (MEASURED by that writer: no `fade` in `dk/` today)"),
}
ADD2={
 '1a':[(['defeat','revive_prompt'],'defeat T1; revive_prompt T1',"`title_banner` with the divider; the kit's `divider` at the title's width on every shape")],
 '2':[(['defeat','revive_prompt'],'defeat A15; revive_prompt A3, S3',"a taller main button; two equal buttons, on the sideways phone the tall kind (75); equal shares in `side_panel` (or `buttons_widths(..., equal=True)`)")],
 '5':[(['defeat'],'defeat A7, T4, T5',"framed blocks with a heading seat; `w.section_strip(gold=True)` seated on the frame's top edge")],
 '6':[(['defeat','teach_captions'],'defeat A11, T3; teach_captions 12, 13, 21',"a gold rule each side of the words (the kit's `divider` halves)")],
 '21':[(['defeat'],'defeat A5',"three `plate.stat` pieces, stacked or in a row as painted")],
 '25':[(['defeat'],'defeat A8, A9, A11',"a dim state for the coin on the results row")],
 '22':[(['revive_prompt'],'revive_prompt A1, A3',"`side_panel(within=, side=)` already takes the side; the rider's ring box from the HUD module; equal button shares in `side_panel`")],
 '33':[(['defeat'],'defeat T8',"the focus style of G2R-13 (a thick bright double gold rim)")],
 '34':[(['defeat'],'defeat A12',"a fade on the scroll frame's edge for the case that still scrolls")],
}
ADD3={ # the three Codex files, in at 9:58 PM MT
 '1a':[(['codex_bestiary'],'codex_bestiary E11',"`chrome.title_banner`'s crest over an entry's name")],
 '1b':[(['codex_achievements','codex_armoury','codex_bestiary'],'codex_achievements S1, S2 (shell lines, the same words in codex_armoury and codex_bestiary)',"the library's menu header \"as G2R-13 rules it\"; the header takes a row of tabs between the title and the wallet; \"a word from the lead, because draft D8 centres the title under the crest and the painted Codex has crest and title at the left with the tabs beside them\"")],
 '14':[(['codex_achievements','codex_armoury','codex_bestiary'],'codex_achievements S9 (shell lines, the same words in codex_armoury and codex_bestiary)',"the library's Back with the bold gold arrow (draft D8, LR-K5)")],
 '22':[(['codex_achievements','codex_armoury','codex_bestiary'],'codex_achievements S10 (shell lines, the same words in codex_armoury and codex_bestiary)',"a library panel as high as its rows (grid, list, detail and entry text each in a panel)")],
 '5':[(['codex_achievements','codex_armoury','codex_bestiary'],'codex_achievements S5 (shell lines, the same words in codex_armoury and codex_bestiary); codex_armoury W5',"a panel that takes a pill on its top edge (the count; PROPOSAL); a group box with a pill on its top edge")],
 '34':[(['codex_achievements','codex_armoury','codex_bestiary'],'codex_achievements S12 (shell lines, the same words in codex_armoury and codex_bestiary)',"\"confirm the Scroll can draw its bar inside a panel's rim\"")],
 '26':[(['codex_achievements','codex_armoury','codex_bestiary'],'codex_achievements S7, S8 (shell lines, the same words in codex_armoury and codex_bestiary); codex_armoury W1; codex_bestiary G8',"tab words and tab height by G2R-13 (upright: a larger size if it \"still fits ACHIEVEMENTS in a third of the row\"); the chip row at sub-tab size; land chip size")],
 '25':[(['codex_achievements','codex_bestiary'],'codex_achievements A2, A17; codex_bestiary E6',"a row card with a thin rim; a plate row with a pill at its left")],
 '29':[(['codex_achievements'],'codex_achievements A6, A12',"a bar that takes its count inside; \"the library's word on the bar's fill colour and a taller bar (count inside on wide shapes)\"")],
 '10':[(['codex_achievements','codex_bestiary'],'codex_achievements A6; codex_bestiary E7',"a gold plate that is not a button; an iron plate that is not a button (attack plates about 40 pt high)")],
 '7':[(['codex_achievements','codex_armoury','codex_bestiary'],'codex_achievements A13; codex_armoury W12, W13, W16; codex_bestiary G7, G9, G10',"a picture tile with a thin rim; a cell with a thin rim (picture fills the cell); a parchment picture tile; the cell's warm field; \"the library's word on how a dark shape is drawn so it reads on the dark cell\"")],
 '6':[(['codex_achievements','codex_armoury','codex_bestiary'],'codex_achievements A17, A18; codex_armoury W18; codex_bestiary E11',"`w.divider` upright; rule with a diamond under a name")],
}
for base,g in groups:
    if base in ADD or base in ADD2 or base in ADD3:
      for scr,ids,wish in ([ADD[base]] if base in ADD else [])+ADD2.get(base,[])+ADD3.get(base,[]):
        c=g[0]
        m=re.match(r'^(\d+): (.*)$',c[3])
        names=[x.strip() for x in m.group(2).split(',')]+scr
        c[3]=f"{len(names)}: "+', '.join(sorted(set(names)))
        g.append([base+' (more)','the same',wish,', '.join(scr),ids])
groups.append(['42',[['42','Notice ribbon or caption plate (`w.caption`, `ribbon.notice`)',"The caption ribbon drawn on `plate.pointed` (thin gold rim, pointed ends, solid face) or a plain plate with cut corners, inset about 6 pt over and under the words in place of the 13 pt band; `w.caption` and the writer's `notice()` on that piece, or a new part `ribbon.notice`; the icon as high as the plate's inside (about 23 pt on phones)",'3: found_banner, land_rules, teach_captions','found_banner 8, 9, 10, 11, 14; land_rules 11, 12, 16; teach_captions 8, 18, 25, 32'],
 ['42 (more)','the same',"\"the lead's word on which end: pointed (Round 5) or cut corners (Round 6)\"; a sentence-end break on `text()` (\"asked 9:00 PM, declined for tonight\"), or leave to set the break in the module; the caption role's size per shape, a serif (bold serif) caption style, \"whether a short lesson may take a larger step than a sentence\"",'found_banner, land_rules, teach_captions','found_banner 6, 7; land_rules 5, 6, 9, 10; teach_captions 5, 16, 24, 30 (each file\'s rebuild list)']]])
groups.append(['43',[['43',"Codex's own asks","Gold plus and arrow marks at tile size; `dk.art` to give the land painting behind a body (\"UNKNOWN whether a painting of every land is in the index (K where it is not)\"); a decision asked on the four Armoury sub-tabs as a jump row over the one list (PROPOSAL)",'2: codex_armoury, codex_bestiary','codex_armoury W1, W19; codex_bestiary E1']]])
def cnt(g):
    m=re.match(r'^(\d+):',g[1][0][3]); return int(m.group(1)) if m else 1
for base,g in groups:
    m=re.match(r'^(\d+): (.*)$',g[0][3])
    if m:
        names=sorted(set(x.strip().split(' (')[0] for x in m.group(2).split(',')))
        g[0][3]=f"{len(names)}: "+', '.join(names)
fam=[g for g in groups if g[0] in('1a','1b','1c')]
rest=sorted([g for g in groups if g[0] not in('1a','1b','1c') and g[0]!='41'],key=lambda g:-cnt(g))+[g for g in groups if g[0]=='41']
out=src[:i0+2]
n=1
for g in fam+rest:
    if g[0] not in('1a','1b','1c'):
        n+=1; lab=str(n)
    else: lab=g[0]
    for c in g[1]:
        c[0]=lab+(' (more)' if 'more' in c[0] else '')
        out.append('| '+' | '.join(c)+' |')
out+=src[i1:]
txt='\n'.join(out)
famset=set()
for g in fam:
    m=re.match(r'^(\d+): (.*)$',g[1][0][3]); famset|=set(x.strip() for x in m.group(2).split(','))
txt=re.sub(r'together \d+ of \d+ screens \(all but [^)]*\)',f"together {len(famset)} of {len(set(r['s'] for r in allrecs()))} screens read (MEASURED: all but "+', '.join(sorted(set(r['s'] for r in allrecs())-famset))+')',txt)
open(W+'_parts/02.md','w').write(txt)
# existence check of ids
R=allrecs(); have={}
for r in R:
    if r['id']: have.setdefault(r['s'],set()).add(r['id'])
bad=[]
for f in ('_parts/02.md','_parts/03.md'):
    for l in open(W+f):
        if not l.startswith('|'): continue
        c=cells(l)
        for chunk in c[-1].split(';'):
            chunk=chunk.strip()
            m=re.match(r'^([a-z_]+) (.*)$',chunk)
            if not m or m.group(1) not in have: continue
            s=m.group(1)
            for tok in re.split(r', | to | and ',re.sub(r'\(.*?\)','',m.group(2))):
                tok=tok.strip()
                if re.match(r'^(?:[A-Z]{1,2}-)?[A-Za-z]{0,2}\d+[a-z]?$',tok) and tok not in have[s]: bad.append((f[-5:],s,tok))
print('bad ids:',bad)
for g in fam+rest: print(g[1][0][0],cnt(g),g[1][0][1][:50])
