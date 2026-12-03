"""Extend PATH-6 without changing page bindings or inferring unfiled actions."""
import csv, hashlib, io, shutil
from pathlib import Path
from collections import Counter

O=Path(__file__).parent
OLD=Path('r6/marks/out/pcd53/PHASE24-PATH-6.tsv')
B=Path('r6/marks/briefs/dec01_p24')
M=Path('r6/kit/redraw/inbox/x_mail_dec2')
S=Path('r6/kit/redraw/sent')
I=Path('r6/marks/inbox')
clock='10:35 MT, Wed Dec 2 2026'

def b(tag,line): return f'{B}/{tag}_sent.txt:{line}'
def s(tag,line): return f'{S}/{tag}_sent.txt:{line}'
def mail(pattern,line):
 hits=list(M.glob('MAIL-'+pattern+'.txt'))
 assert len(hits)==1,(pattern,hits)
 return f'{hits[0]}:{line}'
def rec(folder,title,line): return f'{I}/{folder}/{title}:{line}'
def refs(*a): return '; '.join(a)

old=list(csv.reader(OLD.open(),delimiter='\t'))
assert len(old)==83 and all(len(r)==24 for r in old)
data=[r+[''] for r in old]
data[0][24]='PCD55 change since PATH-6 (state, blocker, evidence, trace)'
updates={}
def add(row,state,owed,hand,detail,block,evidence,history=''):
 prev=old[row-1]
 data[row-1][12:19]=[state,evidence,owed,hand,detail,block,evidence]
 data[row-1][24]=f'Previously {OLD}:{row}; '+history
 updates[row]=(prev,data[row-1],history)

prior16=old[15]
e16=refs(b('HBA-P24-9','4–18'),mail('0732AM*HBA-P24-9-received','2–7'),
         mail('0734AM*HBA-P24-9-handin','2–7,17–20'), 'r6/kit/ROOT-PICKS-376-ON.md:85',prior16[13])
add(16,prior16[12],prior16[14],prior16[15],prior16[16]+' HBA-P24-9 frozen-runner verification landed, no judgment or bin change.',
    prior16[17]+' The limited a2 replay preserves the same native baseline (25/139284 U, 0/134912 B); it does not supply the complete definition 07 proof.',
    e16,'HBA-P24-9 order, receipt and hand-in filed; pick 424 unchanged. No insert identity or follow-on calibration disclosed.')

for row,stem,tm1,tm2,tm3,fp,uns in [
 (32,'AT4-3_m1_t1','0827','0826','0853',34492,7881),
 (33,'AT4-3_m2_t1','0829','0829','0857',35372,8056),
 (34,'AT4-3_m3_t1','0833','0833','0900',35212,8094),
]:
 n=row-31
 order=refs(b('LDA-P24-10','6,13–15'),b('HBA-P24-10','6,13–15'),b('HBA-P24-11','6–29'))
 receipt=refs(mail('0818AM*LDA-P24-10-received','2–3'),mail('0818AM*HBA-P24-10-received','2–5'),mail('0846AM*HBA-P24-11-received','2'))
 hands=refs(mail(f'{tm1}AM*LDA-P24-10-job{n}-row{row}-handin','2–14'),
            mail(f'{tm2}AM*HBA-P24-10-job{n}-row{row}-handin','2–15'),
            mail(f'{tm3}AM*HBA-P24-11-job{n}-row{row}-handin','2–20'))
 exact=refs(rec(f'x_lda_P24_10_row{row}',f'LDA-P24-10 {stem}.tsv','2–6'),
            rec(f'x_hba_P24_10_row{row}',f'HBA-P24-10 {stem}.tsv','2–7'),
            rec(f'x_hba_P24_11_row{row}',f'HBA-P24-11 {stem}.tsv','2–6'))
 add(row,f'New _r1 masks resolved; paint order drafted, not issued','root picks painter and sends or holds','root',
     f'look_developer_a _w1 and horse_builder_a independent _f1, then HBA _r1. MEASURED final footprint {fp} px; unsupported floor {uns} px; use only the resolved perimeter.',
     'Old mark under unsupported stays on parent; second-stage clear-floor proof failed. No paint dispatch for this new set verified at the cutoff.',
     refs(exact,hands,b('PCD55','7,10,14'),f'{O}/PAINT-ORDER-{row}-{stem}.txt:1–12'),
     'Ordered stages and acknowledgments: '+refs(order,receipt))

new38=list(M.glob('MAIL-*HBA-P24-13-job1-row38-handin.txt'))
new39=list(M.glob('MAIL-*HBA-P24-13-job2-row39-handin.txt'))
assert len(new38)==1 and len(new39)<=1
for row,stem,tm1,tm2,w1,f1 in [(38,'AT21-4_m1_t1','0950','0956',10796,13655),(39,'AT22-4_m1_t1','0954','1012',50455,41471)]:
 n=row-37
 order=refs(b('LDA-P24-11','6,13–15'),s('LDA-P24-11-A','5–10'),b('HBA-P24-12','6,13–15'),s('HBA-P24-12-A','4–10'),b('HBA-P24-13','4–22,45'))
 receipt=refs(mail('0942AM*LDA-P24-11-receipt-stop','2–8'),mail('0947AM*HBA-P24-12-receipt','2–6'),
              mail('1012AM*HBA-P24-12-A-receipt','2'),mail('1013AM*HBA-P24-12-A-one-point','2–8'),mail('1020AM*HBA-P24-13-receipt','2'))
 hands=refs(mail(f'{tm1}AM*LDA-P24-11-job{n}-row{row}-handin','2–16'),
            mail(f'{tm2}AM*HBA-P24-12-job{n}-row{row}-handin','2–20'),b('PCD55','8,10'))
 d1=I/f'x_lda_P24_11_row{row}'
 d2=I/f'x_hba_P24_12_row{row}'
 assert all((d/f'{stem}_unsupported_floor_{tag}.png').is_file() for d,tag in [(d1,'w1'),(d2,'f1')])
 hist=f'Stage one: {d1} (_w1) and {d2} (_f1); orders and receipts: '+refs(order,receipt)
 found=new38 if row==38 else new39
 if found:
  mt=next(I.glob(f'x_hba_P24_13_row{row}/HBA-P24-13 *.tsv'))
  mask=list(csv.reader(mt.open(),delimiter='\t'))[1:6]
  lookup={key:next(r[2] for r in mask if '_'+key+'_r1' in r[1]) for key in ('paint_fp','unsupported_floor','unresolved')}
  add(row,'New _r1 masks resolved; no paint order verified','root reads resolved set and rules on retained floor','root',
      f'look_developer_a _w1 and horse_builder_a independent _f1 then _r1. Stage-one unsupported w1 {w1} px / f1 {f1} px. Final MEASURED footprint {lookup["paint_fp"]}; unsupported {lookup["unsupported_floor"]}; unresolved {lookup["unresolved"]}.',
      ('No paint dispatch on the resolved set verified. The witness-clear rule failed; 10490 old-mark px under unsupported stay.' if row==38 else
       'No paint dispatch on the resolved set verified. The witness-clear controls passed; 37994 old-mark px still lie under unsupported and stay.'),
      refs(hands,f'{found[0]}:2–28',f'{mt}:2–6',b('HBA-P24-13','12,19,22')),
      hist+'; PCD55 at 10:27:12 had stage two not in; the hand-in recorded thereafter updates the filed state.')
 else:
  add(row,'New _w1 and _f1 frozen; stage two sent, _r1 not verified','return stage-two set','horse_builder_a',
       f'Order HBA-P24-13 and receipt filed. Maker look_developer_a unsupported {w1} px; independent second hand horse_builder_a unsupported {f1} px; retain both as different generations.',
       'Resolved _r1 missing at cutoff (UNKNOWN disposition), no paint. Unwitnessed floor and unresolved px are not paint targets.',
       refs(hands,b('HBA-P24-13','4–22,45'),mail('1020AM*HBA-P24-13-receipt','2')),hist)

for row in (41,83):
 e=refs(b('LDA-P24-11','6,15'),b('HBA-P24-12','6,15'),mail('0942AM*LDA-P24-11-receipt-stop','6'),
        mail('0947AM*HBA-P24-12-receipt','4–6'),s('LDA-P24-11-A','8'),s('HBA-P24-12-A','8'),b('PCD55','9'))
 add(row,'New mask order declined by both proposed hands; no new set','root seats replacements; linked row 41/83, one still','root',
     'No new _w1 or _f1 from the stopped dispatch. look_developer_a reported earlier non-mask work; horse_builder_a reported earlier footprint/read.',
     'No replacement dispatch verified at cutoff. Prior HBB and Queue C readings are not a new whole-mask disposition.',
     e,'Row 83 links to 41, not a second issue. Prior-work evidence and fresh generation stay separate.')

def exactfile(p):
 a=p.read_bytes()
 return f'{p} ({len(a)} B; SHA-256 {hashlib.sha256(a).hexdigest()})'
for row,stem,hand,tag in [(69,'AT5-2_m7_t2','look_developer_b','x_ldb_P24_7_row69'),(70,'AT5-2_m8_t2','look_developer_a','x_lda_P24_8_row70')]:
 bare=exactfile(I/tag/f'{stem}_bare_r1_t1.webp')
 key=exactfile(I/tag/f'{stem}_unwitnessed_key_r1.png')
 common=refs(b('PAB75','8–28'),mail('0756AM*PAB75-received','2–5'),s('PAB76','6,8'))
 if row==69:
  e=refs(b('LDB-P24-6','6–20'),mail('0725AM*LDB-P24-6-received','2'),
         mail('0733AM*LDB-P24-6-row69-step7-stop','2,13–28'),b('LDB-P24-7','6–7,9–15'),
         mail('0739AM*LDB-P24-7-received','2'),mail('0746AM*LDB-P24-7-row69-handin','9–20'),
         mail('0802AM*PAB75-job1-row69-handin','4–14'),common)
  add(row,'Bare _r1_t1 checked; PAB75 a/b passed, c measured not judged, d not judged','Planner/root disposition on held/shadow and look route','root / Project Planner',
      f'{hand} LDB-P24-7 after LDB-P24-6 stop. {bare}; key {key}, 1544 px. PAB75 reports 53769 of 53779 footprint px changed.',
      'Held box order said paint none; hand-in/check records all 39 in-footprint px changed and 99 outside unchanged; root let take stand (PAB75 sent :13). d: origin of shadow UNKNOWN, [664,542,800,592), 2243 px. c is not judged; look and page admission not recorded as approved.',
      e,'Stop/no picture → held-box order without mask mend → take + independent PAB75 hand-in. PAB76 calls it closed for reader and routes as read, not a look approval.')
 else:
  e=refs(b('LDA-P24-8','6–22'),mail('0725AM*LDA-P24-8-received','2'),
         mail('0743AM*LDA-P24-8-row70-handin','2–21'),mail('0804AM*PAB75-job2-row70-handin','4–18'),
         b('LDA-P24-9','4–15'),mail('0811AM*LDA-P24-9-receipt','2'),
         mail('0812AM*LDA-P24-9-handin','4–17'),common)
  add(row,'Bare _r1_t1 checked; PAB75 a/b/d passed, c measured not judged','look route; root later preserves whole raw if feasible','root / Project Planner',
      f'{hand} LDA-P24-8 take 1 stands, second call unused. {bare}; key {key}, 7382 px. Independent PAB75 reports 60996 of 61010 changed; LDA-P24-9 exact used-crop filed.',
      'No look approval or substitution inferred. Whole raw was on maker’s transient disk at the hand-in; shared whole raw UNKNOWN. Deleted first not-proved check only survives as the PAB75 mail; root explicitly retained proved rerun and ordered no remake.',
      e,'Paint, independent check and used-crop hand-in; PAB76 closes the read and routes as read.')

prevhash=hashlib.sha256(OLD.read_bytes()).hexdigest()
bfr=Counter(r[12] for r in old[1:])
aft=Counter(r[12] for r in data[1:])
md=[f'# PATH-7 changes | {clock}',
    f'PATH-7 carries 82 records, the same native rows and page bindings as PATH-6. Baseline: `{OLD}` ({OLD.stat().st_size} B, SHA-256 `{prevhash}`). MEASURED on the available hand-ins and sent trail; not a new review, admission, or look decision. Row 41 and the linked row 83 count as two ledger records, one dispatch.',
    '## State counts',
    '| Exact state | PATH-6 | PATH-7 |',
    '|---|---:|---:|']
md.extend(f'| {k} | {bfr[k]} | {aft[k]} |' for k in sorted(bfr.keys()|aft.keys()))
md.extend(['| All rows | 82 | 82 |','','## Rows with a changed state or blocker',''])
for row,(prev,new,hist) in sorted(updates.items()):
 md.extend([f'### Row {row}: {new[4]}',
  f'Before: `{OLD}:{row}` gave “{prev[12]}”. Blocker: {prev[17]}',
  f'Now: “{new[12]}”. Blocker: {new[17]}',
  f'Evidence: {new[13]}. {hist}',''])
md.extend(['## Scope and gaps',
 'The record cutoff is the checked Phase 24 sent trail in `r6/marks/briefs/dec01_p24/` and `r6/kit/redraw/sent/`, plus related hand-ins and receipts in `r6/kit/redraw/inbox/x_mail_dec2/`. PAB76 line 6 is included for its PAB75 closure; PAB77–79 and KBA-REDRAW orders are kit/filing/cutter threads, not row-state changes. No generic disk instruction or private proof case was promoted to a picture state.',
 'No STEP/footprint or page file was modified. Earlier outcomes remain where no later row-specific document changes them. UNKNOWN means the scoped file/decision is not established, not that it never happened.'])

assert all(a[:12]==b[:12] and a[19:24]==b[19:24] for a,b in zip(old,data))
assert sum(a[12:19]!=b[12:19] for a,b in zip(old,data))==len(updates)
buf=io.StringIO()
csv.writer(buf,delimiter='\t',lineterminator='\n').writerows(data)
for name,text in [('PHASE24-PATH-7.tsv',buf.getvalue()),('PATH-7-CHANGES.md','\n\n'.join(md[:3])+'\n\n'+'\n'.join(md[3:])+'\n')]:
 assert shutil.disk_usage('/').free>=1288490188
 assert sum(p.stat().st_size for p in O.iterdir() if p.is_file())+len(text.encode())<400000
 with (O/name).open('x') as q: q.write(text)
print('Changed records:',sorted(updates),'row counts',sum(bfr.values()),sum(aft.values()))
