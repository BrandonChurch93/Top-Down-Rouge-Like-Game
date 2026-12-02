import re,sys,collections
import hw
F=hw.flat(None)
P=lambda o:str(o.get('part') or '')
N=lambda o:str(o.get('name') or '')
ST=lambda o:str(o.get('state') or '')+' '+str(o.get('states') or '')
NOTE=lambda o:str(o.get('note') or '')
E=[
('2.7','button.tool.spent',lambda s,m,sh,o,p:(s in('level_up','banish_confirm','teach_captions') and re.match(r'tool (hold|banish|reroll)',N(o)) and 'disabled' in ST(o)) or (s=='chest' and N(o).startswith('Redraw') and 'disabled' in ST(o))),
('3.25','bar.boss.dread',lambda s,m,sh,o,p:P(o).startswith('bar.boss.dread')),
('3.29','tag.ready',lambda s,m,sh,o,p:P(o)=='frame.ready' or N(o).startswith('ready star') or 'Evolve Ready' in N(o)),
('3.5','plate.pointed',lambda s,m,sh,o,p:P(o)=='plate.pointed'),
('O1','parchment floor',lambda s,m,sh,o,p:P(o) in('floor.parchment','panel.parchment.frame','panel.parchment') or 'strip of parchment' in NOTE(o)),
('O3','toggle.track off',lambda s,m,sh,o,p:N(o).endswith(' toggle') or P(o).startswith('toggle')),
('O4','node.open',lambda s,m,sh,o,p:P(o)=='node' or P(o).startswith('node.open')),
('O5','flourish rule',lambda s,m,sh,o,p:'flourish rule' in (N(o)+NOTE(o)).lower()),
('O6','ribbon New',lambda s,m,sh,o,p:N(o)=='badge New'),
('O7','input signs',lambda s,m,sh,o,p:s in('teach_captions','remap_keys','hud') and (P(o).startswith('key.') or P(o).startswith('cap.') or re.match(r'(touch icon|touch stick|stick ring|stick knob|controller icon|key cap)',N(o)))),
('O9','slot.hud',lambda s,m,sh,o,p:s=='hud' and P(o)=='slot'),
('O10','plate.lock.stable',lambda s,m,sh,o,p:s=='stable' and (N(o) in('detail plate','foot bar','padlock on the detail plate') or N(o).startswith('lock line'))),
('RI.22','wing',lambda s,m,sh,o,p:N(o).startswith('mount cue')),
('RI.25','six element marks',lambda s,m,sh,o,p:'icon.element' in (P(o)+str(o.get('icon') or '')+str(o.get('picture') or ''))),
('RI.26','nine emblems',lambda s,m,sh,o,p:'emblem' in N(o).lower()),
]
SH={'computer':0,'ipad':1,'sideways_phone':2,'upright_phone':3}
out=[]
for e,piece,sel in E:
    rows=hw.uses(sel,F,True)
    # merge names that differ only by trailing identity inside one screen and shape
    G=collections.OrderedDict()
    for r in rows:
        nmk=re.sub(r'(emblem achievement_).*',r'\1<id>',r['name']); nmk=re.sub(r'^line (\w+) icon',r'line <element> icon',nmk)
        nmk=re.sub(r'^(key cap) .*',r'\1 <key>',nmk)
        if e in('3.29',) : nmk=re.sub(r'^(weapon slot|relic slot) # ',r'slot # ',nmk)
        G.setdefault((r['screen'],r['shape'],nmk,r['parts']),[]).append(r)
    for (scr,sh,nmk,parts),rs in G.items():
        def pb(t):
            m=re.match(r'([\d.]+) x ([\d.]+)(.*)',t); return (float(m.group(1)),float(m.group(2)),m.group(3)) if m else None
        L=[pb(r['largest']) for r in rs if r['largest']]; S=[pb(r['smallest']) for r in rs if r['smallest']]
        lg=max(L,key=lambda b:b[0]*b[1]) if L else None; sm=min(S,key=lambda b:b[0]*b[1]) if S else None
        cont=max((r['content'] for r in rs),key=len)
        out.append((e,piece+' | drawn as: '+nmk+' ['+parts+']',scr,sh,max(r['layouts'] for r in rs),('%g x %g%s'%lg) if lg else '',('%g x %g'%sm[:2]) if sm else '',cont))
out.sort(key=lambda r:([x[0] for x in E].index(r[0]),r[2],SH.get(r[3],9),r[1]))
with open('HELD-USES.tsv','w') as f:
    f.write('entry\tpiece\tscreen\tshape\tlayouts\tlargest box\tsmallest box\tcontent\n')
    for r in out: f.write('\t'.join(str(x).replace('\t',' ').replace('\n',' ') for x in r)+'\n')
c=collections.Counter(r[0] for r in out); print(len(out),dict(c)); print('bad',hw.BAD)
