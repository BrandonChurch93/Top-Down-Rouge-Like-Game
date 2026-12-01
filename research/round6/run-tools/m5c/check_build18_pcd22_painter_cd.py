#!/usr/bin/env python3
"""Second-hand PCD22b parse and recount; reads no maker table, modifies no inputs."""
import csv
import hashlib
import json
import re
from collections import Counter
from copy import deepcopy
from pathlib import Path

stage=Path('/dev/shm/pab42b')
live=Path('rr6-deploy')
mark="Ground mark being removed (Brandon, Nov 30)"
a6="These are the shapes of the marks. Who gets one is in RULING-MARKS-WHO MW1: a regular's close strike and a regular's shot before release get none."
attributed=a6+" (Project Planner's ruling, P8-A6.)"
fault="T5c: three of three blind readers place this picture after the one that follows it on the card"

def load(p):
    p=Path(p);x=p.read_text()
    obj,n=json.JSONDecoder().raw_decode(x.split('=',1)[1].lstrip())
    assert x.split('=',1)[1].lstrip()[n:].strip()==';'
    return obj
def seq(t):
    return list(t['tiles'])
def r5tiles(z):
    return [t for g in z['groups'] for s in g['sheets'] for r in s['rows'] for t in r['tiles']]
def tab(p):
    with Path(p).open(newline='') as f:return list(csv.DictReader(f,delimiter='\t'))
def pics(z):
    if isinstance(z,dict):return sum((pics(x) for x in z.values()),Counter())
    if isinstance(z,list):return sum((pics(x) for x in z),Counter())
    if isinstance(z,str) and re.fullmatch(r'assets6/[^\s]+\.(?:png|webp|jpg|jpeg|gif|svg)',z,re.I):return Counter((z,))
    return Counter()

listb=tab('r6/marks/out/MW-WHO-LIST-B.tsv')
assert len(listb)==141
pre_done={'AT94-4':1,'AT95-1':1,'AT114-3':1,'AT115-1':1,'AT183-1':9,'AT184-1':5}
ids=lambda r:r['IDs or displayed frame range']
tile=lambda r:r['tile or clip']
edition=lambda r:r['review round or set']
ui={f'UI86-{i}_plate1_t2' for i in range(1,5)}
assert len({(edition(r),tile(r),ids(r)) for r in listb})==len(listb)
done5=[];done6=[];left5=[];left6=[];preview=[]
for r in listb:
    if edition(r).startswith('preview '):preview.append((edition(r),ids(r).split(':')[0]));continue
    assert r['row unit'] in ('moment','plate','local tell-key lay') and r['count MEASURED']=='1'
    done=edition(r)=='6' and (r['mark origin']=='coded' and tile(r) in pre_done or ids(r) in ui)
    {('5',True):done5,('5',False):left5,('6',True):done6,('6',False):left6}[edition(r),done].append(r)
assert Counter(tile(r) for r in done6 if ids(r) not in ui)==pre_done
assert {ids(r) for r in done6 if ids(r) in ui}==ui
exp5,exp6=set(map(tile,left5)),set(map(tile,left6))
print('COUNT',len(done5),len(left5),len(done6),len(left6),len(exp5),len(exp6),Counter(k for k,_ in preview))
print('LEFT R5',[(k,v) for k,v in sorted(Counter(map(tile,left5)).items())])
print('LEFT R6',[(k,v) for k,v in sorted(Counter(map(tile,left6)).items())])

p=Path('r6/preview/site')
clips=(p/'clips.js').read_text(); fam=(p/'clips_family.js').read_text();tk=(p/'clips_tk.js').read_text()
def block(d,code,delimiter,pattern):
    found=[x for x in d.split(delimiter) if re.search(pattern.format(code=re.escape(code)),x)]
    assert len(found)==1,(code,len(found));return found[0]
for edition_name,c in preview:
    if edition_name=='preview tk':text=block(tk,c,'// ----------',r"F\.push\(\{{id: '{code}'");flag='unmarked: true'
    elif c in ('AT1-1','AT1-3'):
        text=block(clips,c," {id:",r"^ '{code}'");assert "r5:" in text and "r6:" in text
        flag='noGroundMark: true'
    else:
        text=block(fam,c,'// ----------',r"F\.push\(\{{id: '{code}'")
        flag='unmarked: true'
    assert text.count(flag)==1
    if c=='AT22-5':assert 'if (f.shTell != null)' in text
    print('PREVIEW',edition_name,c,flag)
assert set(preview)=={(k,c) for k in ('preview r5','preview r6') for c in ('AT1-1','AT1-3','AT2-3','AT3-1','AT22-5')}|{('preview tk',c) for c in ('AT1-3','AT22-5')}
assert all(re.search(r'id: [\'"]AT1-2[\'"]',clips) and 'refOf' in fam and 'AT28-5' in tk for _ in [0])

a=load(live/'data6.js'); b=load(stage/'data6.b18.proposed.js')
assert b['groundMarks']['stills']=={'5':{'done':len(done5),'left':len(left5)},'6':{'done':len(done6),'left':len(left6)}}
assert b['groundMarks']['preview']=={'done':len(preview),'left':0}
u6={f'UI86-{i}' for i in range(1,5)}
f6={f'FX{s}-{i}' for s,n in ((11,9),(12,6)) for i in range(1,n+1)}
f5={f'FX8-{i}' for i in range(1,7)}
rb=deepcopy(b)
del rb['groundMarks']
labels6=set()
for old,new in zip(seq(a),seq(rb),strict=True):
    n=new['id'];assert n==old['id']
    if any(x['text'].startswith(mark) for x in new['faceLines']): labels6.add(n)
    if n in f6|exp6|u6:
        x=new['faceLines'].pop()
        assert x['kind']=='label' and (x['text']==attributed if n in f6 else n in u6 or x['text'].startswith(mark))
        if n in exp6|u6:
            baseline=old['faceLines'][-1]
            assert baseline['kind']=='label' and "Project Planner's ruling MW" in baseline['text']
            if n not in u6:assert x['text']==mark+'. '+baseline['text']
            new['faceLines'].append(baseline)
        if n in exp6:
            print('D5',n,x['text'])
        if n in u6:
            assert 'P8-B1' in x['text']
            at=[i for i,r in enumerate(old['extra']) if r.get('code')==f'{n}_plate1']
            assert len(at)==1
            i=at[0];prev=new['extra'][i+1];oldplate=old['extra'][i]
            assert {k for k in prev if prev[k]!=oldplate[k]}=={'stamp'} and 'kept take' in prev['stamp']
            assert not prev.get('evidenceOnly')
            q=new['extra'].pop(i)
            assert q=={'image':f'assets6/shown/{n}_plate1_t3.webp','code':f'{n}_plate1_t3','name':oldplate['name'],'stamp':f'{n} plate 1, take 3, by code (P8-B1, no ground mark)','comparisonOnly':False,'captionExtra':'no ground mark in the game'}
            prev['stamp']=oldplate['stamp']
            print('UI',n,q['image'],oldplate['image'])
    assert new==old,(n,'non-whitelisted change')
assert labels6==exp6

changes={'AT183-1':(2,fault,None,None),'AT184-1':(1,'T5c: passed 3 of 3','r5:AT22-5_m2','AT184-1_S1'),
         'AT185-1':(2,'T5c: passed 3 of 3','r5:AT28-3_m2',None)}
for old,new in zip(seq(a['tellKeys']),seq(rb['tellKeys']),strict=True):
    n=new['id'];assert n==old['id']
    change,result,caption,intervening=changes[n]
    add=new['orderReadings']['results'].pop()
    assert add=={'set':f'{n} Change {change}, the line packet (T5c)','result':result}
    print('ORDER',n,add,new['orderReadings']['file'])
    if n=='AT183-1':assert new['faceLines'].pop()=={'kind':'fault','text':fault}
    if n=='AT184-1':
        label=new['faceLines'].pop()
        score=Path('r6/kit/out/pab43/PAB43-T5c-SCORE.md').read_text()
        quote=next(z.split('"')[1] for z in score.splitlines() if z.startswith('Note for the AT184-1 tile'))
        assert label=={'kind':'label','text':quote}
    if caption:
        at=[i for i,r in enumerate(new['moments']) if r['code']==caption]
        assert len(at)==1
        i=at[0];cap=new['moments'][i].pop('captionExtra')
        assert '3 of 3 readers' in cap and "A step is missing judges nothing (Project Planner's ruling, RULINGS-7 B1)." in cap
        print('CAPTION',n,new['moments'][i-1]['code'],caption,cap)
        if intervening:
            assert new['moments'][i-2]['code']=='r5:AT22-5_m1' and new['moments'][i-1]['code']==intervening and 'S1 stands between' in cap and 'between AT22-5 m1 and this picture' in cap
        else: assert new['moments'][i-1]['code']=='AT185-1_S2' and 'between S2 and this picture' in cap and 'stands between' not in cap
    assert new==old
assert rb==a
before,after=pics(a),pics(b)
newpics=after-before
assert not before-after and dict(newpics)=={f'assets6/shown/{n}_plate1_t3.webp':1 for n in u6}
assert all((live/q).is_file() or (stage/q).is_file() for q in after)
print('ASSETS',sum(before.values()),sum(after.values()),len(before),len(after))

a5=load('rr5-deploy/data5.js');b5=load(stage/'data5.b18.proposed.js')
del b5['groundMarks']
labels5=set()
for old,new in zip(r5tiles(a5),r5tiles(b5),strict=True):
    n=new['id'];assert n==old['id']
    if n in f5:assert new.pop('marksWho')==attributed
    if mark in (new.get('note') or ''):
        labels5.add(n);assert new['note'].count(mark)==1
        assert new['note'].startswith(mark+'. ') and (not old.get('note') or new['note'].endswith(' '+old['note']))
        new['note']=old['note']
    assert new==old
assert b5==a5 and labels5==exp5
assert len(list((stage/'c1').glob('*.txt')))==3
assert all(q.read_text().splitlines()==[attributed] for q in (stage/'c1').glob('*.txt'))
ruling=Path('r6/pp/in/repo_588d83e6/RULING-PART8.md').read_text()
assert '\x22'+a6+'\x22' in ruling and '\x22'+mark+'\x22' in ruling
print('REVERSE ROUND 5/6 AND LABEL SETS PASSED')
