"""Generate the PCD56 role cross-check; no assignment or blind materials read."""
import csv, io, shutil
from pathlib import Path
from collections import Counter

O=Path(__file__).parent
B='r6/marks/briefs/dec01_p24'
M='r6/kit/redraw/inbox/x_mail_dec2'
P='r6/marks/out/pcd55'
Q=f'{B}/PCD56_sent.txt'
D='r6/marks/out/pab61/PCD47-CHECK.md'
V=f'{B}/CHECK-DEFINITIONS-S.txt:2,4–6,14'
orders={32:('look_developer_b','LDB-P24-8','1057',''),
        33:('horse_builder_b','HBB-P24-6','1103','-A'),
        34:('knight_builder_b','KBB-P24-12','1055','')}
hands=('look_developer_a','look_developer_b','horse_builder_a','horse_builder_b','knight_builder_a',
       'knight_builder_b','painter_ab','painter_ef','painter_cd')
clean={'knight_builder_a','painter_ab','painter_ef'}
past={'look_developer_b','horse_builder_b','knight_builder_b'}
resolves='resolve far-end reads by written rule'
paints='paint far end, second pass'
first='take a.–d., first pass'
second='take a.–d., later second pass'
blind='sit blind on look question'
roles=(resolves,paints,first,second,blind)
prior=list(csv.reader((Path(P)/'PAINT-HANDS.tsv').open(),delimiter='\t'))
out=[prior[0]] # Keep the original column names; row numbers are unchanged in PATH-8.
for row,(maker,order,tm,add) in orders.items():
 stem=f'AT4-3_m{row-31}_t1'
 old={a[2]:i for i,a in enumerate(prior,1) if a[0]==str(row)}
 maker_e=f'{M}/MAIL-{tm}AM-{maker}-{order}{add}-row{row}-handin.txt:2–9; {B}/{order}_sent.txt:10; {Q}:7'
 rule404=f'{B}/{order}_sent.txt:10; {B}/LDB-P24-8_sent.txt:73'
 reader_e={
  'look_developer_a':f'{B}/LDA-P24-12_sent.txt:12–16,26; {M}/MAIL-1108AM-look_developer_a-LDA-P24-12-farend-handin.txt:2,15–24',
  'horse_builder_a':f'{B}/HBA-P24-14_sent.txt:12–16,26; {M}/MAIL-1106AM-horse_builder_a-HBA-P24-14-farend-handin.txt:2,11–20',
  'painter_cd':f'{P}/WITNESS-SEARCH-NOTES.md:13–20; {O}/PATH-8-FAR-END.tsv:{2+(row-32)*20}–{21+(row-32)*20}; {Q}:14–16',
 }
 for h in hands:
  if h==maker: who=maker_e; hist='Made this first-pass take.'
  elif h in reader_e: who=reader_e[h]; hist={'look_developer_a':'Made _w1 and read far end independently as _w2.',
     'horse_builder_a':'Froze _f1, resolved _r1, and independently read far end as _f2.',
     'painter_cd':'Inspected both witness pictures and all three parent targets, then compared both far-end reads.'}[h]
  elif h in past: who=f'{P}/PAINT-HANDS.tsv:{old[h]}; {D}:{row+30}'; hist='Prior exact-still matte/read work; painted another row in this batch, not this take.'
  else: who=f'{P}/PAINT-HANDS.tsv:{old[h]}; {D}:60,{row+30},69'; hist='No exact-still work in the scoped D7/PCD55 record; no contrary exact-still record located in the scoped PCD56 morning hand-ins/orders.'
  for role in roles:
   if role==resolves:
    if h in clean:
     yes='YES'; why='Scoped neutral resolver candidate only: own no-record check and new root rule/order required. Reprove before judging; otherwise hold UNKNOWN. Consumes this hand for subsequent independent checks on the same still.'
    elif h in ('horse_builder_a','look_developer_a'):
     yes='UNKNOWN'; why='Not an independent third reading. HBA-P24-11 authorizes that historical second hand to compare after the freeze, but neither P24-14 nor P24-12 confers this new resolution. Root would have to explicitly authorize a comparison by an original reader instead of neutral adjudication.'
    else:
     yes='NO'; why='Not an independent resolver for this scope. Prior work/inspection on exact still or witnesses; determining agreement geometrically is not resolving it.'
    ev=f'{who}; {B}/HBA-P24-14_sent.txt:14; {B}/HBA-P24-11_sent.txt:6–9,16–22; {V}; {Q}:19'
   elif role==paints:
    if h in past or h in ('horse_builder_a','look_developer_a'):
     yes='YES'; why='Conditionally eligible for root to order under working pick 404 (prior work alone does not bar a painter). No pass 2 clearance: new resolved/proved payload first; use only scoped attached inputs and keep a separate checker. Do not equate paint eligibility with checker eligibility.'
    else:
     yes='UNKNOWN'; why='Working pick 404 is not a general assignment or evidence of this hand’s second-pass route. Preserve independent resolver/checker capacity; no current paint authorization.'
    ev=f'{who}; {rule404}; {Q}:7–8,19'
   elif role in (first,second):
    if h in clean:
     yes='YES'
     why=('Scoped first-pass technical candidate; own no-record check, independent controls/counts and root order required. This is not a look bin.' if role==first else
          'Scoped candidate today; after the new pass, recheck independence. Do not use the resolver, painter, or a first-pass checker with a prior exact-still record unless root explicitly authorizes continuity under a different scope. Second-pass inputs and proof are not yet available.')
    else:
     yes='NO'; why='Already made, read, or inspected this exact still/its candidate floor; own work or earlier exact-still work is not independent. A fresh take name does not erase the still record.'
    ev=f'{who}; {rule404}; {B}/PAB75_sent.txt:23–30; {Q}:19'
   else:
    if h in clean:
     yes='UNKNOWN'; why='Scoped D7 is a technical record search, not an actual no-exposure declaration on the exact take, paired source, witnesses, packet or identities. Root must use a separate clean blinded pool and confirm no earlier relevant exposure; an a.–d. read/resolution/paint would make this hand nonblind.'
    else:
     yes='NO'; why='Documented prior exact-still or candidate work is incompatible with a clean blind look on this still. Do not route look work here.'
    ev=f'{who}; {B}/PAB75_sent.txt:26–30; {Q}:19,23'
   out.append([str(row),stem,h,role,yes,ev,hist+' '+why])
assert len(out)==136 and all(len(a)==7 for a in out)
assert len({(a[0],a[2],a[3]) for a in out[1:]})==135
for role in roles:print(role,dict(Counter(a[4] for a in out[1:] if a[3]==role)))
buf=io.StringIO()
csv.writer(buf,delimiter='\t',lineterminator='\n').writerows(out)
s=buf.getvalue()
assert shutil.disk_usage('/').free>=1288490188
assert sum(f.stat().st_size for f in O.iterdir() if f.is_file())+len(s.encode())<600000
with (O/'PAINT-HANDS-2.tsv').open('x') as q:q.write(s)
