"""Second-hand records audit, no writes except exclusive outputs in out/pcd42.

Run from the workspace with python3 -B. Only the nine named frozen inputs are read.
Neither the pass-16 builder nor any historical or private evidence is opened or run
apart from hashing the named builder and reading the named report/ledger records.
"""
import csv
import hashlib
import io
import os
import re
import subprocess
from collections import Counter, defaultdict
from pathlib import Path

KIT = Path('r6/kit')
OUT = KIT/'out/pcd42'
FLOOR = 1288490188
PINS = {
    'page': ('out/pab71/FINAL-KIT-REPORT-DRAFT23.md',318582,'9247b6fd7f3ca397cd7d5977e49fe70e03aabae550701b53c1ff1545c74f3c53'),
    'data': ('out/pab70/FINAL-KIT-REPORT-DRAFT22.tsv',195750,'5c497e9b0b201b65b6c65735646fdb5b58a34e918de7d0226ba123f622cc1a6f'),
    'path': ('out/pab70/PATH-TO-DONE-L19.md',87274,'8d221e85ba25d6a3ddc9422d5696ae03edcc6cc8aee6ddc9e8a801bf8c2d090f'),
    'route': ('out/pab70/PATH-TO-DONE-L19.tsv',79892,'c401d6a604ac695472f4fa7055acdbc0428d9e8c6f7b49e258a8849916aef2e0'),
    'ledger': ('out/pcd41/LEDGER-PASS16.tsv',1945584,'2aec0915f7f8dec012e843b399abbd59adc56d65500cf3486c35959a75a7214a'),
    'ledger_page': ('out/pcd41/LEDGER-PASS16.md',1674136,'e056b2700e0539c689aa42870db9fc1274ecf68f02fe4ecb3d38f61fcc64fcd2'),
    'result': ('out/pcd41/PCD41-RESULT.md',13938,'e05d934a2e448274d1e3189b656c87b2a044943a3f46563ff98aa6ca6a46d8d9'),
    'owed': ('out/pcd41/COMPOSED-READS-OWED.tsv',42878,'394233fed21deb969084815482c4b0f650305adbf061c831bbb42b02dc828b57'),
    'builder': ('out/pcd41/build_pass16.py',34143,'1f0636088e3b4a373453770504208d4a9ea15a4a1ceece44a64816e529b3b3fb'),
}
BINS = ('passed','fault','not judged')
NINE = 'K02 K03 K06 K07 K17 K20 K21 K29 K30'.split()
THREE = 'K01 K18 K22'.split()
NEW = {
    'panel.gold_A':(33,'panel.gold Take A','look_developer_a','LDA-REDRAW-26','KBA-REDRAW-52',58),
    'panel.gold_B':(34,'panel.gold Take B','look_developer_a','LDA-REDRAW-26','KBA-REDRAW-52',58),
    'panel.gold_B2':(35,'panel.gold Take B2','look_developer_a','LDA-REDRAW-26','KBA-REDRAW-52',58),
    'panel.gold_C':(36,'panel.gold Take C','horse_builder_b','HBB-REDRAW-18','KBA-REDRAW-52',58),
    'panel.gold_C2':(37,'panel.gold Take C2','horse_builder_b','HBB-REDRAW-18','KBA-REDRAW-52',58),
    'slot.hud.final_t2':(38,'slot.hud.final Take 2','look_developer_a','LDA-REDRAW-27','KBA-REDRAW-54',61),
    'bar.boss.dread.floor_crop1':(39,'the Dread floor (bar.boss.dread.floor)','knight_builder_a','KBA-REDRAW-53','KBA-REDRAW-53',60),
    'cap.trigger.wide_t1':(40,'the trigger cap Take 1 (cap.trigger.wide)','look_developer_b','LDB-REDRAW-33','KBA-REDRAW-54',62),
}
VERSION = 'R3.18_t3_mend3'
BENCH = {
    '3.7':('3.7','landed, not judged; Take C selected for Planner’s release 6, draft only'),
    '3.18':('3.18','landed, not judged; same take, row 0 cleared by Mend 3'),
    '3.25':('3.25','landed, not judged; Dread floor selected for release 6, draft only'),
    'O9F':('O9F','landed by code, not judged; Take 2 selected for release 6, draft only'),
}
def sha(b):
    return hashlib.sha256(b).hexdigest()

def ref(key, line=None):
    return str(KIT/PINS[key][0])+(f':{line}' if line is not None else '')

def tab(blob):
    with io.StringIO(blob.decode(), newline='') as f:
        rd=csv.DictReader(f,delimiter='\t')
        while True:
            i=rd.line_num+1
            row=next(rd,None)
            if row is None:
                return
            assert None not in row and None not in row.values()
            yield i,row

def index(rows,key):
    d={}
    for i,r in rows:
        assert r[key] not in d, r[key]
        d[r[key]]=(i,r)
    return d

def cells(s):
    return [x.strip().replace(r'\|','|') for x in re.split(r'(?<!\\)\|',s)[1:-1]]

def entry_bin(r):
    m=re.findall(r'Pass 16 entry bin: (passed|fault|not judged)(?=\.)',r['entry_review'])
    assert len(m)==1, r['entry']
    return m[0]

def landed(r):
    field=r['landing'].partition(': ')[2]
    assert field
    return not field.startswith('no current landed redraw part')

def take_scope(r):
    a=r['landing'].split(' || ',1)[0]
    if r['take'] in NEW:
        assert a.startswith('STATED root landing') and 'No revision 18 part row' in a
        return 'draft'
    if r['take']==VERSION:
        assert a.startswith('MEASURED revision 18') and 'same R3.18 take 3' in r['cutter_not_judged']
        return 'version'
    assert a.startswith('MEASURED pass 16 current: '), r['take']
    return ('filed, not installed' if a.startswith('MEASURED pass 16 current: no current')
            else 'installed')

def tally(rs):
    c=Counter(rs)
    assert not c.keys()-set(BINS)
    return '/'.join(str(c[x]) for x in BINS)

def display(value):
    if isinstance(value, set):
        return '{'+', '.join(map(str,sorted(value)))+'}'
    if isinstance(value, tuple):
        return '('+'; '.join(map(display,value))+')'
    return str(value)

def unique_md(lines, prefix, key_index):
    d={}
    for i,s in enumerate(lines,1):
        if s.startswith(prefix):
            c=cells(s)
            k=c[key_index]
            assert k not in d,k
            d[k]=(i,c)
    return d

def quota(p):
    disk=os.statvfs(OUT)
    if disk.f_bavail*disk.f_frsize < FLOOR:
        raise RuntimeError('STOP: disk under the staging floor; notify root')
    assert len(p.encode())<2_000_000

def write(name,s):
    quota(s)
    with (OUT/name).open('xb') as f:
        f.write(s.encode())

def audit():
    checks=[]
    def check(pt,k,test,a,b,where_a,where_b,d='',note=False):
        status='CHECKED' if test and not note else 'NOTE' if test else 'FINDING'
        checks.append((pt,k,status,'MEASURED',display(a),display(b),where_a,where_b,d))
    data={}
    for key,(path,nb,h) in PINS.items():
        p=KIT/path
        st=p.stat()
        v=p.read_bytes()
        got=(len(v),sha(v),st.st_nlink)
        expected=(nb,h,2)
        check(1,key,got==expected, 'bytes=%s; SHA-256=%s; links=%s'%got,
              'bytes=%s; SHA-256=%s; links=%s'%expected,ref(key),'PCD-REDRAW-42 and pinned pass-16 delivery')
        data[key]=v

    pg=data['page'].decode().splitlines()
    pp=data['path'].decode().splitlines()
    result=data['result'].decode().splitlines()
    lmd=data['ledger_page'].decode().splitlines()
    entries=index((z for z in tab(data['ledger']) if z[1]['row_type']=='entry'),'entry')
    takes=index((z for z in tab(data['ledger']) if z[1]['row_type']=='take'),'take')
    aa=index((z for z in tab(data['data']) if z[1]['part']=='A'),'code')
    bb=index((z for z in tab(data['data']) if z[1]['part']=='B'),'code')
    route=index(tab(data['route']),'id')
    routes={k:v for k,v in route.items() if v[1]['kind']=='entry'}
    route_k={k for k,v in route.items() if v[1]['kind']=='K'}
    owe_rows=index(tab(data['owed']),'id')
    mdb=unique_md(pg[163:299], '| ', 0)
    mdb={k:(i+163,c) for k,(i,c) in mdb.items()}
    mdp=unique_md(pp, ('| entry |','| K |'), 1)
    ot=defaultdict(dict)
    for key, (ln,r) in takes.items():
        ot[r['entry']][key]=take_scope(r)
    bins=tally(entry_bin(r) for _,r in entries.values())
    bins_b=tally(r['bin'] for _,r in bb.values())
    bins_a=tally(r['bin'] for _,r in aa.values())
    yes=sum(landed(r) for _,r in entries.values())
    no=len(entries)-yes
    original=[r for k,(_,r) in entries.items() if k!='O9F']
    really_unlanded={k for k,(_,r) in entries.items() if not landed(r)}
    reasons={k:r['entry_reason'].split('Pass 16: ',1)[1] for k,(_,r) in entries.items()
             if 'Pass 16: ' in r['entry_reason']}
    changed=[m[1] for s in result if (m:=re.match(r'^\| (\S+) \| .* / not judged \| .* / not judged \| ',s))]
    assert not(set(NEW)|{VERSION})-takes.keys()

    # Positive witness read by eye before generalizing: the exact R3.18_t3 row is a
    # replaced installed file, not t4 and not a ninth non-parts draft.
    witness=entries['3.18'][1]
    wb=bb['3.18'][1]
    w1=takes['R3.18_t3'][1]
    w4=takes['R3.18_t4'][1]
    wv=takes[VERSION][1]
    wp=routes['3.18'][1]
    new_sha='41c361a3127f6fc35588d858ed9925bc1a2848862b090889fb946b779f7bbe43'
    proof=(entry_bin(witness),landed(witness),take_scope(w1),take_scope(w4),take_scope(wv))
    assert proof==('not judged',True,'installed','filed, not installed','version')
    assert new_sha in wb['where it stands'] and new_sha in w1['landing'] and new_sha in wv['landing']
    assert wp['STAND-IN (draft 21)']=='-'
    assert wp['why, with whose'].endswith(reasons['3.18'])
    check(2,'by-eye row and negative control',True,'3.18, not judged; t3 and its Mend 3 version share one installed file; t4 not installed',
          '3.18 data and page identify t3 and its version; path has no stand-in and retains the new reason',
          ref('ledger',entries['3.18'][0])+f"; takes {takes['R3.18_t3'][0]}, {takes['R3.18_t4'][0]}, {takes[VERSION][0]}",
          ref('data',bb['3.18'][0])+f"; {ref('page',mdb['3.18'][0])}; {ref('route',routes['3.18'][0])}",
          'Exact entry then exact take key; never family or substring identity.')

    def page_test(k,i,observed,expected,other,detail=''):
        check(2,k,observed==expected,observed,expected,ref('page',i),other,detail)
    h=pg[2]
    for tag in ('ledger','ledger_page'):
        m=re.search(re.escape(Path(ref(tag)).name)+r',? sha256 ([a-f0-9]{64})',h)
        page_test('page pin '+tag,3,m[1] if m else 'missing',PINS[tag][2],ref(tag))
    countparse=lambda s: '/'.join(re.search(q+r' (\d+)',s)[1] for q in BINS)
    for n in (13,154):
        page_test('entry bins '+str(n),n,countparse(pg[n-1]),bins,ref('ledger')+'; '+ref('data'),
                  f'{len(entries)} entries; draft-22 B bins {bins_b}.')
    page_test('ordered B entries',152,(len(mdb),len(bb),set(mdb)==entries.keys()==bb.keys(),int(re.search(r'136',pg[151])[0])),
              (136,136,True,len(entries)),ref('ledger'), 'One unique report row per exact ledger entry.')
    take_refs=pg[149]
    page_test('where complete take list lives',150,('LEDGER-PASS16.tsv' in take_refs,len(takes)),
              (True,297),ref('ledger')+'; '+ref('result',3))
    page_test('A-row K count, not the redraw ledger',11,countparse(pg[10]),bins_a,ref('data'),
              f'{len(aa)} K rows; this is a separate scope, not the 136 ledger entries.')
    page_test('kept A-row K count',108,countparse(pg[107]),bins_a,ref('data'),
              'Same A-bin scope under the kept history.')
    cparts=re.findall(r'(?:passed|fault|not judged) (\d+)',pg[11])
    groups=re.search(r'Revision 18: (\d+) files, (\d+) / (\d+) / (\d+); redraw subset (\d+), (\d+) / (\d+) / (\d+)',result[2]).groups()
    pcounts=(re.search(r'(\d+) rows',pg[11])[1],*cparts[:3],re.search(r'the (\d+) redraw rows',pg[11])[1],*cparts[3:])
    page_test('revision 18 kit and redraw part counts',12,pcounts,groups,ref('result',3),
              'Parts are separate from owners and version rows; tested against pass-16 recorded subtotal.')
    page_test('five panel takes at landing 17',18,
              ('five takes' in pg[17],pg[17].split('(')[1].split(')')[0]),
              (sum(k.startswith('panel.gold_') for k in NEW)==5,'3309ae6afaacc27df5540b71e780d8aef8cc60b0'),ref('ledger_page',11))
    page_test('eight non-parts drafts',14, int(re.search(r'\): (\d+);',pg[13])[1]),
              sum(take_scope(r)=='draft' for _,r in takes.values()),ref('ledger'))
    page_test('four changed entry states',3, set(re.search(r'ledger state of entries (.*?) \(bins unchanged\)',h)[1].split(', ')),
              set(changed),ref('result','14–19'))
    page_test('eight added reasons named',3, set(re.search(r'cell of entries (.*?)\)\.?$',h)[1].split(', ')),
              set(reasons),ref('ledger'))
    qt=pg[76].split('"',1)[1].rsplit('"',1)[0]
    page_test('pass-16 count paragraph verbatim',77,qt,result[2],ref('result',3))
    page_test('line number of pass-16 count quotation',77,
              'first line' if 'its first line' in pg[76] else 'other',
              'line 3',ref('result','1–3'),
              'The paragraph is copied exactly, but line 1 is the title, line 2 is blank.')
    page_test('pass-16 takes split / count',77,
              (int(re.search(r'(\d+) take or version',qt)[1]),int(re.search(r'The (\d+) historic',qt)[1]),'six painted takes, one coded slot, one crop and one code-only version' in qt),
              (len(takes),len(takes)-len(NEW)-1,len(NEW)==8 and take_scope(wv)=='version'),ref('ledger'))
    page_test('entry landing counts',158,tuple(map(int,re.search(r'landed (\d+), not landed (\d+); with O9F, landed (\d+), not landed (\d+)',pg[157]).groups())),
              (sum(map(landed,original)),sum(not landed(x) for x in original),yes,no),ref('ledger'))
    spent={k for k,(_,r) in entries.items() if r['entry_state'] in {'tries spent, shown with its fault','take 3 stays shown with fault; calls spent'}}
    page_test('spent named entry count',154,int(pg[153].rsplit(' ',1)[-1][:-1]),len(spent),ref('ledger'),', '.join(sorted(spent)))
    stand={k for k,(_,r) in bb.items() if r['STAND-IN (what goes to the build if not landed)']!='-'}
    page_test('entry stand-in count and exception',376,
              (int(re.search(r'(\d+) entry cells',pg[375])[1]),int(re.search(r'the (\d+) entries not landed',pg[375])[1]),'3.32' in pg[375],stand),
              (len(stand),no,True,really_unlanded|{'3.32'}),ref('ledger')+'; '+ref('data'),
              '3.32 names a look, not an unlanded entry.')
    ls_unknown={k for k,(_,r) in entries.items() if r['entry_review'].startswith('Order sizing: UNKNOWN')}
    filled={k for k in ls_unknown if 'filled from LONGEST-USES.tsv' in bb[k][1]['longest use']}
    absent={k for k,(_,r) in bb.items() if 'UNKNOWN: no row for this part' in r['longest use']}
    page_test('unknown sizing fill count and remaining list',160,
              (int(re.search(r'(\d+) entries',pg[159])[1]),set(pg[159].split('part name: ')[1].rstrip('.').split(', '))),
              (len(filled),absent),ref('ledger')+'; '+ref('data'),
              'Cross-checked the entry claim only, not the separately filed LONGEST-USES measurements.')
    mixed={k for k,(_,r) in entries.items() if '[fault]' in r['landing'] and '[not judged]' in r['landing']}
    page_test('entries with fault and not-judged installed parts',158,
              set(pg[157].split('not judged: ')[1].rstrip('.').split(', ')),mixed,ref('ledger'),
              'Same entry can own more than one line in the parts list; it still has only one entry bin.')

    takes_re=re.compile(r'pass 16, MEASURED\)?:\s*landed ([\w.]+(?:, [\w.]+)*); filed, not landed ([\w.]+(?:, [\w.]+)*?)(?=;|\)|$|\. )')
    p16refs=set()
    listed_new=set()
    for k,(i,r) in bb.items():
        e_i,e=entries[k]
        p_i,p=mdb[k]
        w=r['where it stands']
        # Compare only the non-blind fields, except for indexing the literal
        # "ledger names no take" clause wherever the report put it.
        agreeing=(p[1],p[2],p[4],p[5],p[6],p[8])==tuple(r[x] for x in (
            'piece(s)','bin','STAND-IN (what goes to the build if not landed)','where it stands','ledger state','why, with whose'))
        observed=not w.startswith('not landed')
        check(2,k+' page B row',agreeing and observed==landed(e) and p[2]==entry_bin(e),
              f'code={k}; bin={p[2]}; current redraw part landed={observed}; data fields equal={agreeing}',
              f'code={k}; bin={entry_bin(e)}; current redraw part landed={landed(e)}',
              ref('page',p_i),ref('ledger',e_i)+f'; {ref("data",i)}')
        m=takes_re.search(w)
        if 'pass 16, MEASURED' in w:
            assert m is not None, (k,w[:160])
            p16refs.add(p_i)
            stated=lambda xs:set(x.rstrip('.') for x in xs.split(', '))-{'none'}
            actual=lambda cls:{t for t,scope in ot[k].items() if scope in cls}
            puts=(stated(m[1]),stated(m[2]))
            real=(actual({'installed','version'}),actual({'filed, not installed'}))
            render=lambda sets:'landed: '+', '.join(sorted(sets[0]))+'; filed not installed: '+', '.join(sorted(sets[1]))
            check(2,k+' explicit take lists',puts==real,render(puts),render(real),ref('page',p_i),ref('ledger'),
                  'A listed plaque version is the same take, not a second part.' if k=='3.18' else '')
        if any('the ledger (pass 16) names no take' in cell for cell in p):
            p16refs.add(p_i)
            check(2,k+' no take named',not ot[k],'no take named',len(ot[k]),ref('page',p_i),ref('ledger',e_i))
        if k in reasons:
            p16refs.add(p_i)
            why=r['why, with whose']
            # Use the literal quoted suffix, regardless of preceding label.
            check(2,k+' added reason copied',why.endswith(reasons[k]),why[-len(reasons[k]):],reasons[k],
                  ref('page',p_i),ref('ledger',e_i),'Exact final reason text, not the older historical context.')
        if k in BENCH:
            p16refs.add(p_i)
            expect=BENCH[k][1]
            state=p[6]
            check(2,k+' changed state',state==expect+' (pass 16; bin unchanged)' and e['entry_state']==expect,
                  state,e['entry_state'],ref('page',p_i),ref('ledger',e_i),
                  'Added attribution and no-change annotation only.',note=True)
        if 'on main as drafts only, not in the parts list:' in w:
            ds=re.findall(r'([\w.]+) \(landing (17|18)\)',w.split('on main as drafts only, not in the parts list: ')[1])
            listed_new.update(t for t,L in ds)
            want={t for t,s in ot[k].items() if s=='draft'}
            check(2,k+' draft filing list',set(t for t,L in ds)==want and all(
                  f'landing {L} (' in takes[t][1]['landing'] for t,L in ds),
                  '; '.join(f'{t} landing {L}' for t,L in ds),', '.join(sorted(want)),ref('page',p_i),ref('ledger'))
        suffix=' (pass 16; bin unchanged)'
        st=r['ledger state']
        bare=st.removesuffix(suffix)
        check(3,k, r['bin']==entry_bin(e) and bare==e['entry_state'],
              f"bin={r['bin']}; ledger state={st}",
              f"bin={entry_bin(e)}; entry_state={e['entry_state']}",
              ref('data',i),ref('ledger',e_i),
              'Literal state-cell difference shown; added suffix is attribution, not a change.' if st!=bare else '',
              note=st!=bare)
    page_test('all eight draft takes listed in B rows', '197,215,297,299', listed_new,set(NEW),ref('ledger'))
    candidate={i for i,s in enumerate(pg,1) if s.startswith('| ') and re.search(r'pass 16|PASS16|PCD41|PCD-REDRAW-41|COMPOSED-READS-OWED',s,re.I)}
    page_test('all pass-16 table references covered','164–299',candidate,p16refs,ref('ledger'),
              'Includes the named take lists, entries with no take, copied reasons and state annotations.')

    for k,(n,name,maker,mo,co,context) in NEW.items():
        tl,tr=takes[k]
        c=cells(pg[n-1])
        a,b,raw,cut,scratch,klass=c
        loc=ref('page',n)
        check(4,k+' present',a==name,a,name,loc,ref('ledger',tl))
        check(4,k+' maker',maker in b and maker in tr['painter'],b,tr['painter'],loc,ref('ledger',tl),
              'A process/source in the made by column does not name this person.' if maker not in b else '')
        pairs=re.findall(r'"([^"]+)" \(landing (17|18)\)',raw)
        assert pairs,k
        # The B2 small maker view is an additional page disclosure, not listed in
        # the pass-16 take row. Audit each primary artifact and document that limit.
        for fn,z in pairs:
            if k=='panel.gold_B2' and 'Small View' in fn:
                check(4,k+' additional small-view disclosure',True,f'{fn} (landing {z})','not named in this pass-16 take’s filing field',
                      loc,ref('ledger',tl),'Additional supporting file, not a conflicting landing; no picture or landing tree opened.',note=True)
                continue
            sections=re.split(r'(?=STATED root landing (?:17|18) \()',tr['landing'])
            matched=any(fn in s and s.startswith(f'STATED root landing {z} (') for s in sections)
            check(4,k+' '+fn,matched,f'landing {z}',f"exact filename {'found' if matched else 'not found'} in cited landing group",
                  loc,ref('ledger',tl))
        all_page='\n'.join(pg[:69]).replace(', Job ', ' Job ')
        orders=[x for x in re.split(r'; | and (?=KBA-REDRAW-)',tr['order_source']) if re.match(r'[A-Z]+-REDRAW-',x)]
        for tag in orders:
            order_id=tag.split(' Job ',1)[0]
            if ' Job ' in tag:
                cited=tag in all_page
            elif order_id in (mo,co):
                cited=(order_id in pg[context-1] or order_id in pg[n-1]
                       or (order_id==co and order_id in pg[18]))
            else:
                cited=tag in all_page
            check(4,k+' order '+tag,cited,order_id if cited else 'not named in section b or its pick context',tag,
                  loc+'; '+ref('page',context),ref('ledger',tl),
                  'Maker order missing from the page.' if not cited else 'Where shared, identified from the named common order/pick context.')
        quotes=re.findall(r'"((?:MEASURED|What did not work)[^"]*)"',cut)
        assert quotes,k
        check(4,k+' cutter words',all(s in tr['cutter_cause_and_cure'] for s in quotes),
              ' | '.join(quotes),'same exact excerpts in cutter words',
              loc,ref('ledger',tl))
        check(4,k+' no assigned bin',klass=='not binned: no parts row; moves no bin' and take_scope(tr)=='draft',
              klass,'draft; no parts status/bin',loc,ref('ledger',tl),
              'B’s recorded minimum-height fault is a cutter brief finding, not an installed kit bin.' if k=='panel.gold_B' else '')
    check(4,'plaque is outside the eight',VERSION not in listed_new and 'Mend 3' in pg[19] and new_sha in pg[19] and 'bin stays not judged' in pg[19],
          'Mend 3 in landing section; not a ninth section-b row',wv['entry_reason'],ref('page',20),ref('ledger',takes[VERSION][0]))
    scratch_commit='7c40ba5901be3d8dbf9de9e0921a4d1c745c410c'
    proof_scratch=next((i,s) for i,s in enumerate(lmd,1) if scratch_commit in s)
    quote27=pg[26].split('. Project Planner',1)[0]+'.'
    check(4,'composer scratch versus actual layouts',
          not ('composer has not laid' in quote27 and 'Ten of ten release-6 scratch lays' in pg[28] and 'Ten release 6 scratch lays' in proof_scratch[1]),
          quote27,
          'Planner’s recorded ten release-6 scratch lays include panel.gold C, slot Take 2, Dread floor, trigger Take 1. No applied/composed verdict or bin move.',
          ref('page','27–40,83'),ref('ledger_page',proof_scratch[0]),
          'Qualify “has not laid” as no qualifying applied read; scratch rasters are a separate real record, not four absent lays.')

    owe=list(owe_rows)
    page_ks=re.findall(r'K\d\d',pg[72].split(': still not judged')[0])
    keys=lambda k:list(owe_rows[k][1])
    sided_a=[k for k in owe if re.fullmatch(r'K\d\d',k) and 'STATED painter_ab: listed among nine.' in owe_rows[k][1][keys(k)[1]]]
    sided_b=[k for k in owe if re.fullmatch(r'K\d\d',k) and 'UNKNOWN, '+k+':' in owe_rows[k][1][keys(k)[2]]]
    separate=owe[31:]
    check(5,'ordered 34 ids and table hash', all(k in pg[74] for k in owe) and len(owe)==34 and PINS['owed'][2] in pg[74],
          'report line 75 lists 34 ids + exact SHA-256',
          ', '.join(owe),ref('page',75),ref('owed'))
    check(5,'painter_ab nine',page_ks==sided_a==NINE,', '.join(page_ks),', '.join(sided_a),
          ref('page','73,75'),ref('owed'))
    b_add = re.findall(r'K\d\d', pg[74].split('knight_builder_a adds ')[1].split(';')[0])
    quoted=pg[74].split('(PCD41-RESULT.md, copied): "',1)[1].rstrip('"')
    real=next(s.split('**Nine versus twelve**: ',1)[1] for s in result if '**Nine versus twelve**' in s)
    check(5,'cutter twelve and no merger',
          b_add==THREE and set(sided_b)==set(NINE+THREE) and quoted==real and 'not merged here' in pg[74],
          'nine plus '+', '.join(b_add)+'; no merge; three independent R6 names',
          ', '.join(sided_b)+' | '+', '.join(separate),
          ref('page',75),ref('owed')+'; '+ref('result',37),
          'Exact copied difference. No interpretation or extra numbered K added.')
    for k in NINE:
        i,x=route[k]
        check(5,k+' path cross-reference', 'COMPOSED-READS-OWED.tsv' in x['why, with whose'],
              'path links comparison', 'the retained nine, not the twelve as action rows',ref('route',i),ref('page','73–75'))

    check(6,'path row inventory',len(route)==len(mdp)==142 and len(routes)==133 and len(route_k)==9 and set(mdp)==set(route),
          f'{len(mdp)} Markdown / {len(route)} TSV; {len(routes)} entry, {len(route_k)} K',
          '142/142: 133 unique entries and 9 K',ref('path'),ref('route'))
    check(6,'excluded/included ledger entry IDs',entries.keys()-routes.keys()==spent and not routes.keys()-entries.keys(),
          '; '.join(sorted(entries.keys()-routes.keys())),'only the three tries-spent ledger entries: '+', '.join(sorted(spent)),
          ref('route'),ref('ledger'))
    path_pins=(PINS['ledger'][2] in pp[4] and PINS['data'][2] in pp[4])
    check(6,'path cites correct ledger and report table',path_pins,'pass 16 and draft 22 hashes',PINS['ledger'][2]+'; '+PINS['data'][2],
          ref('path',5),ref('ledger')+'; '+ref('data'))
    states=Counter()
    for k,(i,r) in routes.items():
        j,m=mdp[k]
        e_i,e=entries[k]
        d_i,d=bb[k]
        # No landing field in path. Compare semantics via substantive stand-in cell
        # and exact originating B row, not a scan of historic take words ("not landed").
        s=r['STAND-IN (draft 21)']
        state=(s=='-' or s.startswith('STAND-IN for Brandon (a look'))
        bridge=not d['where it stands'].startswith('not landed')
        links=(m[0],m[1],m[2],m[3],m[6],m[7])==tuple(r[x] for x in (
            'kind','id','piece','the one thing owed','why, with whose','STAND-IN (draft 21)'))
        says=r['why, with whose']
        exact_reason=k not in reasons or says.endswith(reasons[k])
        check(6,k,links and s==d['STAND-IN (what goes to the build if not landed)'] and state==bridge==landed(e) and exact_reason,
              f'{"landed" if state else "not landed"} via path STAND-IN: {s}',
              f'{"landed" if landed(e) else "not landed"} in ledger; B table agrees={bridge==landed(e)}',
              ref('route',i)+f'; {ref("path",j)}',ref('ledger',e_i)+f'; {ref("data",d_i)}',
              'The stand-in is a named look, not an installed-piece substitution.' if k=='3.32' else '')
        states[state]+=1
    check(6,'path entry landed count',states=={True:111,False:22},
          f'{states[True]} landed; {states[False]} not landed','112/24 ledger less one landed and two not landed that reached tries-spent',
          ref('route'),ref('ledger'))
    check(6,'path wording note',True,
          '“Pass 16 also added a reason on no other entry, which has no row here”',
          'Eight added reasons, all eight present; zero other entries with a new reason',
          ref('path',5),ref('ledger'),'No missing entry implied by the verified table; wording only.',note=True)
    for k, v in data.items():
        p=KIT/PINS[k][0]
        assert sha(p.read_bytes())==sha(v) and p.stat().st_nlink==2,k
    check(7,'frozen inputs rehashed unchanged',True,'nine input SHA-256s unchanged, all links still 2',
          'read-only inputs; no git, picture or blind material opened','output procedure of this check','pins 1–9')
    return checks

def build():
    clock=subprocess.check_output(['date'],env={**os.environ,'TZ':'America/Boise'},text=True).strip()
    checks=audit()
    c=Counter(x[2] for x in checks)
    findings={p:[x for x in checks if x[0]==p and x[2]=='FINDING'] for p in range(1,8)}
    assert sum(map(len,findings.values()))==c['FINDING']
    parts=[]
    for n in range(1,8):
        pt=Counter(x[2] for x in checks if x[0]==n)
        parts.append(f"{n}: {pt['CHECKED']} agree, {pt['NOTE']} notes, {pt['FINDING']} findings")
    named=[
        'Nine files pinned by bytes and full SHA-256, all link counts 2; exact values in PCD42-CHECK.tsv.',
        'Entry bins, 136 rows, 112/24, 288+9 takes/versions, four state updates and all table references checked. Draft23.md:77 quotes PCD41-RESULT.md:3 exactly but calls it the first line; line 1 is the title.',
        '136/136 bins and meanings agree. Four literal state cells differ only by the appended “(pass 16; bin unchanged)”: 3.7, 3.18, 3.25 and O9F; both exact cells are paired in the TSV.',
        'All eight drafts present with the expected primary landings and none binned; plaque remains a version outside this list. Draft23.md:38 names code but omits maker look_developer_a and maker order LDA-REDRAW-27; :39 names the crop source but omits cutter knight_builder_a as maker. :27 says the composer “has not laid” them without separating the ten Planner scratch lays (:29–40) from actual applied use.',
        'The page preserves the report’s nine and the cutter’s twelve (K01/K18/K22 added), with three separately named release-6 drafts and no merged verdict.',
        '142 rows, including 133 unique ledger entries (111 landed, 22 not). Path has no landing field: its stand-in meaning matches the B row and ledger for all; 3.32 is the named look exception. Three tries-spent entries are correctly excluded.',
        'Nine inputs rehashed unchanged. Results and replay script are in the new folder only; no pictures, blind material, game tree, staging or Git accessed.',
    ]
    expected={
        (2,'line number of pass-16 count quotation'),
        (4,'slot.hud.final_t2 maker'),
        (4,'slot.hud.final_t2 order LDA-REDRAW-27'),
        (4,'bar.boss.dread.floor_crop1 maker'),
        (4,'composer scratch versus actual layouts'),
    }
    if {(x[0],x[1]) for x in checks if x[2]=='FINDING'} != expected:
        for n in range(1,8):
            named[n-1] = 'See TSV for exact compared cells and references. ' + ' '.join(
                f'{x[1]}: observed {x[4]}; expected {x[5]}.' for x in findings[n])
    text=(f"MEASURED {clock}: {len(checks)} checks; {c['CHECKED']} agree, {c['NOTE']} notes, {c['FINDING']} findings.\n"
         +('NOT CLEAN' if c['FINDING'] else 'CLEAN')+'\n'
         +'\n'.join(f'{p} | MEASURED ({counts.split(": ")[1]}): {s}' for p,(counts,s) in enumerate(zip(parts,named),1))+'\n')
    f=io.StringIO(newline='')
    w=csv.writer(f,delimiter='\t')
    w.writerow(['point','check','disposition','label','report or path observed','ledger or other comparison','report or path reference','comparison reference','detail'])
    w.writerows(checks)
    return {'PCD42-RESULT.md':text,'PCD42-CHECK.tsv':f.getvalue()}

if __name__=='__main__':
    result=build()
    assert all(not (OUT/k).exists() for k in result)
    for k,s in result.items():
        write(k,s)
        print(OUT/k,len(s.encode()),sha(s.encode()))
    print(result['PCD42-RESULT.md'])
