"""Records only. Run from workspace with python3 -B. Outputs must not exist."""
import csv
import hashlib
import io
import json
import os
import re
import subprocess
from collections import Counter, defaultdict
from pathlib import Path

KIT = Path('r6/kit')
OUT = KIT/'out/pcd41'
R = KIT/'redraw'
O = KIT/'out'
R17 = O/'root_r17'
PG = O/'root_pg/land17'
M3 = O/'pab68/land_mend3'
P15 = O/'pcd34/PCD34-REDRAW.tsv'
P17 = O/'pab53/land_r16/parts/kit_parts_status.tsv'
P18 = M3/'parts/kit_parts_status.tsv'
MEND = 'Redraw Mend 3 (4dae2c7efe2bb9baf2f46c0354f7788a1d632b5e)'
PLAQUE = 'redraw/plaque.land.plaque.png'
OLD_P = '3753e3b7278de523d41bc53cd42e414482dece6aa625ad11b338d0b22bd09c88'
NEW_P = '41c361a3127f6fc35588d858ed9925bc1a2848862b090889fb946b779f7bbe43'
FLOOR = 1288490188
BINS = ('passed','fault','not judged')
HASHES = {
    R/'LEDGER.tsv':'9f75c4a97eb4b558850f63084e3e6bd1c3d5d49704915da027477ee43783ae18',
    R/'LEDGER.md':'c0c388b465fa0700cd899b62b8da2fdf4c6aa20b396b6c903294e6b3d9c016c1',
    P18:'9a10728aa5534d3c52f0d0fcaff2d22d017a9f3e98582444f87f1b1c39f3afb9',
}
LAND = {
 'R17A':('ccb7300ff3b87616deca41db7396a1421ff0feb9','Dec 1 19:05:16','Records only.',R17/'STAGE-PLAN-ROOT-R17A.md'),
 'R17B':('c34d1c64d9b91a2f1b6c615724cc0854780b3b8c','Dec 1 19:41:56','Final report as of 16, path to done, pass 15 and their records.',R17/'STAGE-PLAN-ROOT-R17B.md'),
 '17':('3309ae6afaacc27df5540b71e780d8aef8cc60b0','Dec 1 21:39:41','31 files: five panel.gold raws, cuts and records. Draft paths, no parts data change.',PG/'STAGE-PLAN-ROOT-L17.md'),
 '18':('10fbe75044f7508af3fc311b3a5f17337112694a','Dec 1 22:19:17','50 files: panel scratch lays/sheet, slot, floor, cap and KBA-REDRAW-55. Draft paths, no parts data change.',PG/'STAGE-PLAN-ROOT-L18.md'),
 'Mend 3':('4dae2c7efe2bb9baf2f46c0354f7788a1d632b5e','Dec 2 02:43:56','Revision 18, one replacement at the same installed path, no bin move.',M3/'STAGE-PLAN-M3.md'),
 '19':('c672ecd2beece7fd2edb0c391d01dc02f809797a','Dec 2 03:35:26','43 records: KBA-REDRAW-56 to 61, edge test and Mails 26–30. No parts data change.',O/'pab69/land_r19/STAGE-PLAN-R19.md'),
}
PP = [
 ('224b12a0a46a2628e2ea2f03001c6d1cb43ff175','Dec 1 21:00:49','Round 2 K measure','mail_pp_dec1_2301.txt:3'),
 ('7c40ba5901be3d8dbf9de9e0921a4d1c745c410c','Dec 2 01:05:15','Ten release 6 scratch lays','mail_pp_dec2_0107.txt:3–5'),
 ('fd26dcc9708ea0d11e865ea0145dc9f0159ac8d1','Dec 2 02:00:30','Ten scratch records rewritten, not the rasters','mail_pp_dec2_0201.txt:3–8'),
 ('c48d04576347d6894879f053790d72595a2ba8e2','Dec 2 02:04:31','Round 3 K measure, replacing the round 2 record where they differ','mail_pp_dec2_0205.txt:3'),
 ('833d94abc24bceee2670463ee26954c5af311a96','Dec 2 02:12:57','Four round 2 layouts','mail_pp_dec2_0213.txt:3–8'),
]
DETAIL = {
 '3.7':('landed, not judged; Take C selected for Planner’s release 6, draft only',
        'STATED Project Planner, Mail 24 point 3 and Mail 29 point 3: “Take C is the one I lay”; round 4 loads the draft cut, while the installed L3 file stays. Root pick 397 was a working pick.'),
 '3.18':('landed, not judged; same take, row 0 cleared by Mend 3',
         'STATED painter_ab (PAB-REDRAW-40), root pick 430 and Planner Mail 30 point 1: the standing R3.18 take 3 was mended by code, not repainted. Round 4 takes the landed file; no stand-in was built.'),
 '3.25':('landed, not judged; Dread floor selected for release 6, draft only',
         'STATED Project Planner, Mail 24 point 4 and Mail 29 point 3: his composer takes the draft floor from the landed track, stretched once, never tiled; the L13 Dread frame is not replaced.'),
 'O9F':('landed by code, not judged; Take 2 selected for release 6, draft only',
         'STATED Project Planner, Mail 24 point 4 and Mail 29 point 3: the 440 px coded Take 2 replaces the upscaled slot on his composer’s release 6, not the installed L14 Take 1.'),
}
NOTES = {
 'RI.8':'STATED root pick 385: Brandon’s eyes are owed in the path to done; this owner correction moves no bin or landing.',
 '1.12':'STATED root pick 420 and Planner Mail 26 point 6: installed plate.row.row is undrawn and owes no measure; drawn plate.row and normal_t3 are not that id.',
 'A1.1':'STATED root pick 440, taken by Project Planner in Mail 30 point 5: corner plates stand 1 px proud; no outer-line mend for frame_1.',
 'O7':'STATED Planner Mail 24 point 4 and Mail 29 point 3: cap.trigger.wide Take 1 is to replace the widened key stand-in in the composer, draft only. Indexed beside this existing input-cap entry for lookup only; it is not an O7 paint order or an installed O7 part.',
}
REPORT = R17/'land_r17b'/'Rouge lite Game - Round 7 Kit - Final Report As Of Landing 16 painter_ab'
KBA61 = R/'inbox/x_mail_dec2/MAIL-0320AM-knight_builder_a-KBA-REDRAW-61-ROOT-ONLY-hand-in.txt'

def sha(b):
    return hashlib.sha256(b).hexdigest()

def room():
    v=os.statvfs(OUT)
    assert v.f_bavail*v.f_frsize >= FLOOR, 'STOP: free disk below floor'

def stage(name, data):
    room()
    b=data.encode('utf-8')
    assert len(b)<2_000_000, (name,len(b))
    with (OUT/name).open('xb') as f:
        f.write(b)

def readtsv(p):
    with p.open(newline='') as f:
        rd=csv.DictReader(f,delimiter='\t')
        return rd.fieldnames,list(rd)

def encoded(fields, rows):
    s=io.StringIO(newline='')
    w=csv.DictWriter(s,fields,delimiter='\t')
    w.writeheader()
    w.writerows(rows)
    return s.getvalue()

def tally(rows, key):
    c=Counter(key(row) for row in rows)
    assert not c.keys()-set(BINS)
    return tuple(c[k] for k in BINS)

def flat_json(x):
    if isinstance(x,dict):
        if 'file' in x and 'status' in x:
            yield x
        else:
            for v in x.values():
                yield from flat_json(v)

def join(a,b):
    return ' || '.join(x for x in (a,b) if x)

def short(p):
    return str(p.relative_to(KIT))

def ln(p,n):
    return p.read_text().splitlines()[n-1]

def local(plan, needle):
    matched=[v for k,v in plan.items() if needle(k)]
    assert len(matched)==1, [x['dest'] for x in matched]
    return matched[0]

def word(v,n):
    p=KIT/v['src']
    raw=p.read_bytes()
    assert len(raw)==v['bytes'] and sha(raw)==v['sha']
    return raw.decode().splitlines()[n-1],f'{short(p)}:{n}'

def plan(p):
    dest=''
    data={}
    for i,line in enumerate(p.read_text().splitlines(),1):
        if line.startswith('## '):
            m=re.match(r'## \S+ -> (\S+)',line)
            dest=m[1] if m else ''
        m=re.match(r'\| (.*?) \| `([a-f0-9]{64})` \| ([\d,]+) \| (.*?) \| `([^`]+)`(?:<br>`[^`]+`)* \|$',line)
        if m and dest:
            name,hashv,n,px,src=m.groups()
            assert name not in data
            data[name]=dict(dest=dest+name,sha=hashv,bytes=int(n.replace(',','')),px=px,src=src,line=i)
    return data

def files_note(which, names):
    p=LAND[which][3]
    return ('STATED root landing '+which+' ('+LAND[which][0]+'): '+
            '; '.join(x['dest'] for x in names)+f' [{short(p)}:'+','.join(str(x['line']) for x in names)+']')

def add_takes(fields, e, r18):
    p17,p18=map(lambda k:plan(LAND[k][3]),('17','18'))
    assert len(p17)==31 and len(p18)==50, (len(p17),len(p18))
    out=[]
    no_part='No revision 18 part row for these bytes; production read not judged; no bin move.'
    blind='STATED root: no new blind reading through Landing 19; JR20 is not a reading.'
    def add(key, code, piece, painter, calls, order, land, provenance, quotes, sources, fault='', kind=no_part):
        assert key not in {x['take'] for x in out}
        out.append(dict.fromkeys(fields,'')|dict(
          row_type='take',entry=code,entry_piece=e[code]['entry_piece'],
          entry_state=e[code]['entry_state'], entry_reason=provenance,
          order_source=order,take=key,painted_piece=piece,painter='STATED '+painter,calls=calls,
          maker_own_line=quotes[0],cutter_cause_and_cure=quotes[1],
          cutter_fault=fault,cutter_not_judged=('STATED: '+kind),
          blind_read=blind, landing=land, filed_path='; '.join(sources),
          entry_review='Pass 16 entry bin: not judged. '+kind))
    for x,tag in [('A','Corner Rivets'),('B','Side Rivets'),('B2','Side Rivets'),('C','Card Cleaned'),('C2','Card Cleaned')]:
        fresh=x in ('A','B','B2')
        pre=f'Panel Gold Take {x} {tag} '
        a=[v for k,v in p17.items() if pre in k]
        b=[v for k,v in p18.items() if pre+'Scratch Lay' in k]
        assert len(a)>=5 and len(b)==1, (x,len(a),len(b))
        q=lambda s:local(p17,lambda k:pre+s in k)
        kba,kref=word(q('Cutter Mail'),3)
        maker,mref=word(q('Maker Record'),8 if fresh else 5)
        cut=q('Cut -')
        assert cut['dest'].split('/')[-1] not in r18
        provenance={'A':'Fresh corner-rivet painting.',
                    'B':'Fresh side-rivet painting, brief-height fault.',
                    'B2':'Changed-order fresh side-rivet retry for B’s height fault.',
                    'C':'Resume card cleaned by edit. Planner chose this cut from drafts (Mail 24 point 3; Mail 29 point 3).',
                    'C2':'Revised edit of the same card; near twin held unless C fails (Planner Mail 24 point 3).'}[x]
        add('panel.gold_'+x,'3.7','panel.gold',
            'look_developer_a' if fresh else 'horse_builder_b',
            'STATED maker: 1 generator call on this take, 0 failed.',
            ('LDA-REDRAW-26' if fresh else 'HBB-REDRAW-18')+'; KBA-REDRAW-52; root picks 394/397; Planner Mail 24 point 3',
            files_note('17',a)+'. '+files_note('18',b)+'. '+no_part,
            'STATED maker and Planner: '+provenance,('STATED maker, verbatim: '+maker,'STATED knight_builder_a, verbatim: '+kba),[mref,kref],
            'STATED knight_builder_a: “98 px below the 729 px brief minimum”; draft comparison, not a kit bin.' if x=='B' else '')

    def p18text(s,n):
        return word(local(p18,lambda k:s in k),n)
    def sub(which, test):
        a=[v for k,v in p18.items() if test(k)]
        assert a
        assert all(v['dest'].split('/')[-1] not in r18 for v in a)
        return files_note(which,a)+'. '+no_part
    own,mref=p18text('Slot Hud Final Take 2 Maker Record',3)
    kba,kref=p18text('Slot Hud Final Take 2 Cutter Mail KBA-REDRAW-54',3)
    base,bref=p18text('Slot Hud RO9 Take 1 Cut At Twice The Landed Size Cutter Mail',3)
    add('slot.hud.final_t2','O9F','slot.hud.final','look_developer_a','MEASURED by maker: 0 generator calls, 1 code run.',
        'LDA-REDRAW-27; KBA-REDRAW-53 Job 1 and KBA-REDRAW-54 Job 1; root picks 399/367',
        sub('18',lambda k:'Slot Hud Final Take 2' in k or 'Slot Hud RO9 Take 1 Cut At Twice The Landed Size' in k),
        'STATED maker: same ASK5 method with doubled distances on the 440 cut. Planner adopted draft at release 6; L14 Take 1 remains installed.',
        ('STATED maker, verbatim: '+own,'STATED knight_builder_a, verbatim: '+kba+' | BASE CUT, verbatim: '+base),[mref,kref,bref])
    kba,kref=p18text('Bar Boss Dread Floor Cut Cutter Mail',3)
    add('bar.boss.dread.floor_crop1','3.25','bar.boss.dread.floor','knight_builder_a','STATED root: 0 generator calls; crop only.',
        'KBA-REDRAW-53 Job 2; root picks 391/398; Planner Mail 24 point 4',
        sub('18',lambda k:'Bar Boss Dread Floor Cut' in k or 'Bar Boss Dread Take 3 Over The Track Floor Scratch' in k),
        'STATED root and cutter: uses the already painted boss-track floor; not a new painted take or a replacement for the Dread frame.',
        ('STATED knight_builder_a: exact opaque crop; source rectangle and scratch results below.','STATED knight_builder_a, verbatim: '+kba),[kref])
    own,mref=p18text('Trigger Cap With A Plain Run Take 1 Maker Record',12)
    kba,kref=p18text('Trigger Cap With A Plain Run Take 1 Cutter Mail',3)
    add('cap.trigger.wide_t1','O7','cap.trigger.wide','look_developer_b','MEASURED by maker: 1 generator call, 0 failed.',
        'LDB-REDRAW-33; KBA-REDRAW-54 Job 2; root pick 400; Planner Mail 24 point 4',
        sub('18',lambda k:'Trigger Cap With A Plain Run Take 1' in k),
        'STATED Planner and root: new draft beside cap.trigger. O7 is a related input-cap lookup only, not an assignment of this take to an O7 order.',
        ('STATED maker, verbatim: '+own,'STATED knight_builder_a, verbatim: '+kba),[mref,kref])
    mrec=next(M3.glob('*Cleared*.md'))
    add('R3.18_t3_mend3','3.18','plaque.land.plaque','painter_ab (coded mend); original paint look_developer_b',
        'STATED painter_ab: 0 generator calls; row-0 clear only.',
        'PAB-REDRAW-40; root pick 430; Planner Mails 29 point 2 and 30 point 1',
        f'MEASURED revision 18: references/kit/parts/{PLAQUE} at {MEND}; R3.18 take 3; not judged; {r18[PLAQUE]["bytes"]} B; SHA-256 {NEW_P}.',
        'STATED painter_ab: new version of the standing take, not a second part or a second counted take in the installed kit. Original part first landed L4; Mend 2 L16.',
        ('STATED painter_ab, verbatim: '+ln(mrec,15),
         'UNKNOWN: no fresh cutter measure on Mend 3. STATED painter_ab’s commit message: “the cutter\'s readings were taken on the file before the mends (pick 377)”. Inherited cutter words in revision 18: '+r18[PLAQUE]['words'].split(' (knight_builder_a, CUT FACTS)')[0]+' (knight_builder_a, CUT FACTS).'),
        [short(mrec)+':15–26,34–50',short(M3/'COMMIT-MSG-M3.txt')+':7',short(P18)+':214'],
        kind='Revision 18: not judged; same R3.18 take 3, replacement bytes, no bin move.')
    assert len(out)==9
    return out

def owed():
    rep=Path(str(REPORT)+'.md')
    data=Path(str(REPORT)+' - Data.tsv')
    kp=Path(str(REPORT)+' - K Paths.tsv')
    kwhy={r['code']:r['why, with whose'] for r in readtsv(data)[1] if re.fullmatch(r'K\d\d',r['code'])}
    kpath=readtsv(kp)[1]
    kba={m[1]:(i,s) for i,s in enumerate(KBA61.read_text().splitlines(),1)
         if (m:=re.match(r'UNKNOWN, (K\d\d):',s))}
    listed=set(re.findall(r'K\d\d',ln(rep,223)))
    assert listed=={r['K'] for r in kpath if 'Owes a cutter measure.' in r['note']}
    assert listed=={k for k,s in kwhy.items() if 'Owes a cutter measure.' in s}
    assert len(listed)==9 and len(kba)==12 and listed<=kba.keys()
    assert set(kba)-listed=={'K01','K18','K22'}
    fields=['id','painter_ab final report as of landing 16 (verbatim record words; scope)', 'knight_builder_a KBA-REDRAW-61 (verbatim record words; scope)']
    items=[]
    for k in [*(f'K{i:02}' for i in range(1,32)),'panel.gold','slot.hud.final','cap.trigger.wide']:
        if k.startswith('K'):
            pl=next((i for i,s in enumerate(rep.read_text().splitlines(),1) if s.startswith('| '+k+' |')),None)
            dl=[i for i,s in enumerate(data.read_text().splitlines(),1) if s.startswith('A\t'+k+'\t')]
            kl=[i for i,s in enumerate(kp.read_text().splitlines(),1) if s.startswith(k+'\t')]
            assert len(dl)==1 and kl and pl, (k,dl,kl,pl)
            refs=f'{short(rep)}:{pl},223; {short(data)}:{dl[0]}; {short(kp)}:'+','.join(map(str,kl))
            why=kwhy[k]
            if k in listed:
                # The exact data cell also carries the full reason through the two Planner quotations.
                a=f'STATED painter_ab: listed among nine. {why} [{refs}]'
            elif k in {'K10','K11','K12','K16','K25','K27'}:
                a=f'STATED painter_ab: not listed among nine; “the six K with no picture are not owed” (capitalization as sentence at line 418: “The six K with no picture are not owed”). {why} [{refs}; report:418]'
            elif k in kba:
                a=f'STATED painter_ab: absent from the nine; the report records this separately: {why} [{refs}]'
            else:
                a=f'UNKNOWN: no owed composed read named in the nine or in the exact report row. STATED painter_ab row context: {why} [{refs}]'
            if k in kba:
                i,s=kba[k]
                b=f'STATED knight_builder_a, verbatim: {s} [{short(KBA61)}:{i}]'
            else:
                b=f'UNKNOWN: no line for this id in the cutter’s owed list; not a verdict [{short(KBA61)}:16–29].'
        else:
            a=(f'STATED painter_ab report: {ln(rep,418)} [{short(rep)}:418; no composed cutter measure named for the separate 440 px draft.]'
               if k=='slot.hud.final' else f'UNKNOWN: separate release-6 draft read not listed at Landing 16 [{short(rep)}:221–227,418–419].')
            s=ln(KBA61,29)
            b=f'STATED knight_builder_a, verbatim (shared line; not a numbered K): {s} [{short(KBA61)}:29].'
        items.append(dict(zip(fields,(k,a,b))))
    assert len(items)==34
    return encoded(fields,items)

def run():
    room()
    clock=subprocess.check_output(['date'],env={**os.environ,'TZ':'America/Boise'},text=True).strip()
    for p,h in HASHES.items():
        assert sha(p.read_bytes())==h
        if p.parent==R:
            assert p.stat().st_nlink==3
    fields,old=readtsv(R/'LEDGER.tsv')
    ent={r['entry']:r.copy() for r in old if r['row_type']=='entry'}
    old_e={k:r.copy() for k,r in ent.items()}
    take={r['take']:r.copy() for r in old if r['row_type']=='take'}
    assert (len(old),len(ent),len(take))==(424,136,288)
    a,b=({r['file']:r for r in readtsv(p)[1]} for p in (P17,P18))
    assert len(a)==len(b)==258 and a.keys()==b.keys()
    assert [f for f in b if a[f]!=b[f]]==[PLAQUE]
    assert {k for k in b[PLAQUE] if a[PLAQUE][k]!=b[PLAQUE][k]}=={'sha256','bytes','words'}
    assert a[PLAQUE]['sha256']==OLD_P and b[PLAQUE]['sha256']==NEW_P
    assert (b[PLAQUE]['file'],b[PLAQUE]['picture'],b[PLAQUE]['take'],b[PLAQUE]['status'])==(PLAQUE,'R3.18','3','not judged')
    # Hand-read witness: the plan ties the replacement bytes, the commit ties the original
    # take and unchanged bin, and pass 15's exact-path row ties owner and original bytes.
    pm=(M3/'STAGE-PLAN-M3.md').read_text().splitlines()
    assert NEW_P in pm[25] and OLD_P in pm[31]
    assert 'Take and bin unchanged (R3.18 take 3, not judged)' in ln(M3/'COMMIT-MSG-M3.txt',7)
    curves={r['file']:r for r in readtsv(P15)[1]}
    q=curves[PLAQUE]
    assert (q['entry'],q['take'],q['sha256'])==('3.18','R3.18_t3',OLD_P)
    redraw={f:r for f,r in b.items() if r['variant']=='redraw'}
    assert len(redraw)==len(curves)==171 and redraw.keys()==curves.keys()
    assert all(f.startswith('redraw/') for f in redraw)
    rev18json=json.loads(P18.with_suffix('.json').read_text())
    j={r['file']:r for r in flat_json(rev18json['redraw_parts'])}
    assert len(j)==171 and j.keys()==redraw.keys()
    assert j[PLAQUE]['take']=='R3.18 take 3'
    byentry,bytake=defaultdict(list),defaultdict(list)
    for f,r in redraw.items():
        q=curves[f]
        assert r['sha256']==j[f]['sha256'] and r['status']==j[f]['status']==q['rev17_bin'] and a[f]['sha256']==q['sha256'], f
        assert q['entry'] in ent
        if q['take'] in take:
            assert take[q['take']]['entry']==q['entry'], f
        else:
            assert re.fullmatch(r'redraw/card.frame.cosmetic.frame_[126]\.png',f), (f,q['take'])
        byentry[q['entry']].append(q)
        bytake[q['take']].append(q)
    oldbins,newbins={},{}
    def binding(q,is_take):
        where=q['take_landings' if is_take else 'path_landings']
        note=q['mends']
        if q['file']==PLAQUE:
            where+='; '+MEND
            note=(note+'; ' if note else '')+'Mend 3 current SHA-256 '+NEW_P
        return f"{q['file'][7:]} {where} [{redraw[q['file']]['status']}]"+(f' [{note}]' if note else '')
    for k,e in ent.items():
        oldbins[k]=re.search(r'Pass 15 entry bin: (passed|fault|not judged)',e['entry_review'])[1]
        owned=byentry[k]
        newbins[k]=('fault' if k in ('2.11','3.11') or any(redraw[x['file']]['status']=='fault' for x in owned)
                    else 'passed' if owned and all(redraw[x['file']]['status']=='passed' for x in owned) else 'not judged')
        assert newbins[k]==oldbins[k], k
        if k in DETAIL:
            e['entry_state'],why=DETAIL[k]
            e['entry_reason']=join(e['entry_reason'],'Pass 16: '+why)
        if k in NOTES:
            e['entry_reason']=join(e['entry_reason'],'Pass 16: '+NOTES[k])
        e['entry_review']=re.sub(r'Pass 15 entry bin: (passed|fault|not judged)',f'Pass 16 entry bin: {newbins[k]}',e['entry_review'])
        e['landing']='MEASURED current (revision 18 through Landing 19): '+('; '.join(binding(q,False) for q in owned)
                        if owned else 'no current landed redraw part; earlier history is separate.')
    for k,t in take.items():
        code=t['entry']
        t['entry_state']=ent[code]['entry_state']
        t['entry_review']=re.sub(r'Pass 15 entry bin: (passed|fault|not judged)',f'Pass 16 entry bin: {newbins[code]}',t['entry_review'])
        current,sep,hist=t['landing'].partition(' || ')
        assert current.startswith('MEASURED pass 15 current: '), k
        filing=current.partition('; draft filing, not part: ')[2]
        current='MEASURED pass 16 current: '+('; '.join(binding(q,True) for q in bytake[k])
                  if bytake[k] else 'no current landed redraw part for this take; earlier landing/filing notes are historical.')
        if filing:
            current+='; draft filing, not part: '+filing
        t['landing']=join(current,hist)
    new=add_takes(fields,ent,b)
    assert not set(take)&{x['take'] for x in new}
    tb=defaultdict(list)
    for t in [*take.values(),*new]:
        tb[t['entry']].append(t)
    ordered=[r for k in ent for r in (ent[k],*tb[k])]
    assert len(ordered)==433
    nt=tally(ent.values(),lambda e:newbins[e['entry']])
    dr=tally(redraw.values(),lambda r:r['status'])
    kit=tally(b.values(),lambda r:r['status'])
    landed=sum(bool(byentry[k]) for k in ent)
    assert (nt,dr,kit,landed)==((0,15,121),(0,17,154),(42,48,168),112)
    outside=136-landed
    fl=[]
    for k,(h,tm,dis,p) in LAND.items():
        fl.append(f'- **{k}**, `{h}`, {tm} MT: {dis} [{short(p)}].')
    for h,tm,d,p in PP:
        fl.append(f'- **Project Planner commit**, `{h}`, {tm} MT: {d} [r6/pp/in/{p}]. Not a root landing.')
    chron='\n'.join(fl)
    current=(f'MEASURED by painter_cd, {clock}: 136 entries / 297 take or version rows. '
             'The 288 historic take rows remain; added are six painted takes, one coded slot, one crop and one code-only version of an existing take. '
             f'Entries (passed / fault / not judged): {nt[0]} / {nt[1]} / {nt[2]}; {landed} landed / {outside} not. '
             f'Revision 18: 258 files, {kit[0]} / {kit[1]} / {kit[2]}; redraw subset 171, {dr[0]} / {dr[1]} / {dr[2]}. '
             'No new blind evidence; JR20 remains a line, not a reading. No working pick approves a look.')
    m=(R/'LEDGER.md').read_text()
    before,sections=m.split('## Entries and takes\n',1)
    before=before.replace('# Kit redraw ledger\n\n','# Kit redraw ledger\n\n## Pass 16 bins and scope\n\n'+current+
        '\n\n### Landings and Project Planner’s own commits since pass 15\n\n'+chron+
        '\n\nSTATED Project Planner, Mail 22 point 4: “An owed measure is read on the picture my composer lays, and on no other. A pilot take that the composer does not lay keeps its reading as history and moves no bin.” '
        'Mail 30 takes the six findings as the cutter reads them, not as kit bin changes. The two owed lists are preserved separately in COMPOSED-READS-OWED.tsv. '
        'Proof, changed states and discrepancies: PCD41-RESULT.md. The following dated front matter is the pass-15 history.\n\n',1)
    blocks=re.split(r'(?m)^### ',sections)
    assert len(blocks)==137
    body=[before+'## Entries and takes\n'+blocks[0]]
    for block in blocks[1:]:
        header,rest=block.split('\n',1)
        k=header.split(' · ',1)[0]
        e=ent[k]
        if k in DETAIL:
            # Only replace the leading state, not the old historical prose.
            lead=old_e[k]['entry_state']+'.'
            assert rest.lstrip().startswith(lead),k
            rest=rest.replace(lead,e['entry_state']+'.',1)
        line=f"- Pass 16 entry bin: {newbins[k]}. {e['landing']}"
        if k in DETAIL:
            line+=' '+DETAIL[k][1]
        if k in NOTES:
            line+=' '+NOTES[k]
        rest,n=re.subn(r'(?m)^- Pass 15 entry bin: .*$',lambda m:line+' | Historical entry words: '+m[0][len('- '):],rest,count=1)
        assert n==1,k
        for t in tb[k]:
            take_id=t['take']
            if take_id in take:
                scope=t['landing'].partition(' || ')[0]
                rest,n=re.subn(r'(?m)^(- '+re.escape(take_id)+r' · .*?)$',lambda m:m[1]+' | '+scope,rest,count=1)
                assert n==1,take_id
            else:
                rest=rest.rstrip()+f"\n\n- {take_id} · {t['painted_piece']} · {t['painter']}. {t['calls']} {t['order_source']}. {t['entry_reason']} {t['landing']} {t['cutter_fault']} {t['cutter_cause_and_cure']} [{t['filed_path']}]\n\n"
        body.append('### '+header+'\n'+rest)
    leds={'LEDGER-PASS16.tsv':encoded(fields,ordered),'LEDGER-PASS16.md':''.join(body)}
    ex=owed()
    result=summary(current,chron,old_e,ent,new,nt,dr,kit,landed)
    outputs=leds|{'COMPOSED-READS-OWED.tsv':ex,'PCD41-RESULT.md':result}
    assert all(not (OUT/n).exists() and len(s.encode())<2_000_000 for n,s in outputs.items())
    for name,s in outputs.items():
        stage(name,s)
        p=OUT/name
        print(p,p.stat().st_size,sha(p.read_bytes()))
    for p,h in HASHES.items():
        assert sha(p.read_bytes())==h
    print(current)

def summary(current,chron,old_e,ent,new,nt,dr,kit,landed):
    lines=['# PCD-REDRAW-41 | Ledger pass 16','',current,'',
     '## Proof before counts','',
     '- **Exact-file / exact-take proof**: Read the 3.18 row of pass 15’s PCD34-REDRAW.tsv (physical line 127), revision 18 status row (214), STAGE-PLAN-M3.md:26,32 and COMMIT-MSG-M3.txt:5–7 before counting. Same installed file, same R3.18 take 3, same not judged; old and new SHA-256 '+OLD_P+' and '+NEW_P+'. Two controls on the record join: old and new bytes must not compare equal; the different historical R3.18 take 4 must not acquire this part. The tool joins the 171 exact redraw paths to the 171 owner/take records from pass 15, requires rev17’s prior SHA and rev18 JSON/TSV exact SHA and bin agreement, and does not resolve a miss by a family match. Three bought scaled frames have no painted take; they retain their three exact numbered owner bindings.',
     '- **Owner and bin counts**: MEASURED on distinct owner codes from the installed paths: 112 landed / 24 not. Entry bins are inherited only after independently deriving them from revision 18 exact-path bins (any file fault, or the two documented entry-only faults 2.11 and 3.11); all 136 agree with pass 15. Count parts separately by the status TSV’s exact file key, redraw variant and explicit status. MEASURED 258 installed files total, 42 passed / 48 fault / 168 not judged. Redraw 171, 0 / 17 / 154. Among the 112 landed entries: 0 passed / 13 fault / 99 not judged. Among the 24 not landed: 0 / 2 / 22. Neither scratch nor the new version row increments installed parts.',
     '- **Owed-list proof**: STATED painter_ab report:223 and the exact Data and K Paths note cells agree on the nine flagged K IDs. STATED knight_builder_a KBA-REDRAW-61:17–28 has twelve named IDs; line 29 lists the three release-6 cuts separately. The table joins by literal ID, not by piece name or inferred bin. I read K17 on both sides: report:43 and :223 puts Escape and plate.row:row on the older question; KBA-REDRAW-61:22 explicitly distinguishes the drawn row border from undrawn plate.row.row and separately names Dread underlap. Do not combine or choose.',
     '- **Blind**: STATED root: no newer reading; JR20 stays a line. No blind form, result, score, key or protected directory was opened for this pass. No picture was opened.','',
     '## Changed entry states','',
     '| Entry | Old state / bin | New state / bin | Why |','|---|---|---|---|']
    for k,e in ent.items():
        if e['entry_state']!=old_e[k]['entry_state']:
            lines.append(f"| {k} | {old_e[k]['entry_state']} / not judged | {e['entry_state']} / not judged | {DETAIL[k][1]} |")
    lines+=['','No entry bin changed. RI.8’s owed owner, 1.12’s undrawn row history, A1.1’s no-mend ruling and the O7 cross-reference are recorded without a change of state or installed bin.','',
            '## Added take and version rows','']
    for t in new:
        lands=('Landing 17 raw/cut/records; Landing 18 scratch lay' if t['take'].startswith('panel.gold_') else
               'Mend 3, replacement bytes at same installed path' if t['take']=='R3.18_t3_mend3' else
               'Landing 18, drafts/proofs and records')
        lines.append(f"- **{t['take']}**: {t['painter']}; {t['order_source']}. {lands}. {t['cutter_not_judged']}")
    lines+=['','## Differences left visible','',
     '- **Nine versus twelve**: painter_ab lists K02, K03, K06, K07, K17, K20, K21, K29 and K30. knight_builder_a adds K01, K18 and K22; the rest are not rewritten as matching scopes. His three separately named release-6 reads are not extra numbered K IDs. The older report says the path/commit had not yet been mailed at its cutoff; Planner later names both K commits.',
     '- **K17 / K21 / K20 scope**: Landing 16 report’s plate.row:row owed text remains beside Planner Mail 26 point 6 / pick 420 (undrawn `plate.row.row` owes no lay) and the cutter’s separate drawn row border. Planner Mail 25 point 2 / Mail 28 point 2 report the two installed cosmetic IDs undrawn; the cutter still names actual bound K21 iron layouts, not a verdict on either installed ID. Planner’s release draws evolved take 5; cutter’s K20 hold is on standing t1, not satisfied by the t5 map and not an override of the later entry fault.',
     '- **Mend 3**: The order’s general “none of them is in the parts list” matches the eight drafts, not the mended plaque: the exact plaque path is revision 18 TSV:214; STATED root’s Mend 3 landed, despite the JSON revision label’s literal “prepared for root, not landed.” Planner Mail 29 said a stand-in would be made; Mail 30 says none was made and the landed file is used. Planner Mail 29 calls 93 “solid” and gives luma 33.5; painter_ab’s Mend 3 record:48 says alpha 255 / below 92 / 1 and luma 33.52. These figures are kept as stated, not rounded here. STATED knight_builder_a’s CUT FACTS in revision 18 kit_parts_measured.tsv:214: “native slices 36 px each side (L/R/T/B); bands T 16 B 17 L 16 R 16 px; four 36 px cuts.” This is bound to the pre-mends SHA-256 971cfa35b307b1e6388ea53ed306b1fa57f9cdf80de7029b55b736d58351e1ab; no fresh cutter measure is known on 41c361a3.',
     '- **Panel and slot**: Mail 22 described panel uses as all wider than tall; Mail 24 gives 27 measured sizes and the actual range, not a kit installation. Its earlier evolved rail `slice_pt` 11 is the historical setup; Mail 22 point 3 gives amended 52.7 (paint band draws 11.0 pt). Root’s slot order gave maker record size 9,986 B; KBA-REDRAW-54 Job 1 and Landing 18 list the record at 6,726 B and the script at 9,986 B. Root’s note on pick 399 (ROOT-PICKS-376-ON.md:47, citing LDA-REDRAW-27_sent.txt:20) gives the probe (17.0: mean 10.2, worst 71.5; 16.5: mean 10.4; 16.0: mean 11.0). Its metric cannot be recovered. The maker gives band-mean-channel 6.86 / p95 24.67 / worst 39.67, largest channel mean 12.16 / worst 72. Cutter gives separate half-package visible straight RGB 1.142 / 5.667 / 39.667. They are not substitutions.',
     '- **Dread floor**: Root pick 398 gives median RGB (35,32,23), spread 0.80 / 0.71 / 0.64 on its interior sample; KBA-REDRAW-53 Job 2 gives (35,31,23), spread (0.863,0.782,0.720) on the different delivered crop. Neither scratch floor underlap nor a familiar-eye read proves the placed frame/well/collar underlap.',
     '- **Measure-record faults**: STATED Planner Mail 30 point 2, KBA-REDRAW-60 B1–3 and KBA-REDRAW-61: the older wording is corrected to 85 case lays with cuts plus 4 selected without cuts; five fold crops have altered RGBA at WebP save, the exact whole lays are the reading until recrops land. Mail 30 point 3 says 6 of 12 cases in 5 records have modeled roundings off 1 or 2 device px; cutter’s checks were the model, not Chromium. Exact changed IDs and new measures were not delivered in this record. The unkept 17 Way 3 recooks in Mail 30 point 4 are a delivery plan, not reads. Mail 30 point 4 takes the saved seam-free run as the matched grain baseline, not the grain-free row-field image; KBA-REDRAW-61:34 keeps missing or zero support out of a numerical verdict.',
     '- **Edge screens**: Planner Mail 29’s 17 lines on 14 of 206 is withdrawn in Mail 30. Its new 219-picture screens (alpha >0: 50 lines on 37; alpha ≥128: 36 on 31; alpha 255: 55 on 45) do not have the same universe as painter_ab’s classified 66 lines on 54 of 258. Planner takes painter_ab’s record. Pick 440: no mend to frame_1. No fault is inferred from the mismatched scopes.',
     '- **Make-ready is still history**: KBA-REDRAW-55’s 26/32 preheld and 32/32 after delivery are source-byte identities, not standing-cut verdicts. KBA-REDRAW-56/57 held then resolved the exact pill binding (31,912 B; SHA-256 fad3d5bf59b4797c2cbd2d3ac2e690fe50c122d399c6c23a99f52b5bee4436d4). KBA-REDRAW-58/59 read the ten release-6 scratch rasters; KBA-REDRAW-60 A checked four follow-up panel layouts in the declared model, not Chromium. KBA-REDRAW-60 B4–5 read 256,512 exact pixels on ten kept seam-free spans, an identity check only, not a fold, seam or look result. None supplies the owed composed verdict.',
     '- **Picks with two wordings**: root picks 386/389 retain the two texts in the records, not one rewritten text. R17B’s report corrections do not revise pass 15 part bins.','',
     '## Landed scope','',chron,'',
     'Root supplied main’s commit IDs and times as measured via the API. I verified the local status and ledger inputs, records and join; I did not read the repository, picture bytes, or game tree.']
    return '\n'.join(lines)+'\n'

if __name__=='__main__':
    run()
