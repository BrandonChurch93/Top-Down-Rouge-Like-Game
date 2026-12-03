import csv,hashlib,io,re,shutil,subprocess
from pathlib import Path

O=Path('r6/marks/out/pcd60'); P=O.with_name('pcd59')
B=Path('r6/marks/briefs/dec01_p24'); I=Path('r6/kit/redraw/inbox/x_mail_dec2')
K=Path('r6/kit/ROOT-PICKS-376-ON.md')
H=O/'PAINT-HANDS-6.tsv'; F=O/'PATH-12-FREEZE.tsv'
PATH=O/'PHASE24-PATH-12.tsv'; OLD=P/'DISPATCH-1.tsv'
clock=subprocess.check_output(['date','+%T %Z %a %b %d %Y'],env={'TZ':'America/Boise'},text=True).strip()
assert shutil.disk_usage('/').free>=1200000000
def rd(p):
 with p.open(newline='') as f:return list(csv.reader(f,delimiter='\t'))
def sha(b):return hashlib.sha256(b).hexdigest()
def digest(p):return sha(p.read_bytes())
def write(n,s):
 assert shutil.disk_usage('/').free>=1200000000
 x=s.encode(); assert 0<len(x)<2000000
 p=O/n
 assert not p.exists() or p.stat().st_nlink==1
 p.write_bytes(x)
 return n
def tsv(rs):
 s=io.StringIO();csv.writer(s,delimiter='\t',lineterminator='\n').writerows(rs);return s.getvalue()
def where(k,h,txt=None):
 return next(i for i,r in enumerate(hands,1) if r[0]==str(k) and r[2]==h and (txt is None or txt in r[3]))
base=rd(OLD)
hands=rd(H)
at=rd(PATH)
freeze=re.search(r'PATH-12 \| (.*)',(O/'PHASE24-PATH-TO-DONE-AT-PATH-12.md').read_text().splitlines()[0])[1]
LDA='look_developer_a'; LDB='look_developer_b'; HBA='horse_builder_a'; HBB='horse_builder_b'
KBA='knight_builder_a'; KBB='knight_builder_b'; AB='painter_ab'; CD='painter_cd'; EF='painter_ef'
tags={LDA:'LDA',LDB:'LDB',HBA:'HBA',HBB:'HBB',KBA:'KBA',KBB:'KBB'}
opts=[(23,LDB,'LDB-P24-11',134),(28,HBB,'HBB-P24-9',136),(25,KBA,'KBA-P24-6',133),
      (26,HBA,None,138),(24,LDA,None,137),(26,KBA,None,138),(24,KBA,None,137)]
ids={23:'LDB-P24-11',28:'HBB-P24-9',25:'KBA-P24-6'}
inflight={}
def safe(n):
 return not n.startswith('ROOT-ONLY') and not any(w in n.lower() for w in ('seat','score','root_only','root_view','crosswalk','hbb-p24-13','hbb-p24-14'))
for p in [*B.glob('*_sent.txt'),*I.glob('MAIL-*.txt')]:
 if not safe(p.name):continue
 for k,oid in ids.items():
  if re.search(r'(?<![A-Za-z0-9])'+oid+r'(?![A-Za-z0-9])',p.name):inflight.setdefault(k,[]).append(p)
# Do not silently roll forward a fixed PATH-12 if the station advances.
assert 'ROOT PICK; ORDER DRAFT UNSENT' in (O/'PHASE24-PATH-TO-DONE-AT-PATH-12.tsv').read_text() or inflight
rows=[]; outputs=[]
def add(h,label,n,state,evidence,payload='',delivery=''):
 rows.append([h,label,str(n),state,evidence,payload or 'None to attach now',delivery or 'Do not issue'])
def extract_bound(txt):
 return [(src,int(size),h) for src,size,h in re.findall(r'^(.*?) \| ([0-9]+) B \| SHA-256 ([0-9a-f]{64})$',txt,re.M)]

def build(k,h,oid,pick):
 proof=k in (24,25); cold=(O if k in (24,26) else P)
 m={23:1,24:2,25:3,26:4,28:6}[k]
 p=cold/f'{"PROOF" if proof else "PAINT"}-ORDER-{k}-AT97-1_m{m}_c_t1.txt'
 t=p.read_text()
 q=t.split('ONE JOB: ',1)[1].split('MEASURED input bindings',1)[0].strip()
 q=q.replace('Use only if root chooses ir1 as is.','Root chose ir1 as filed; do not make a v3 attempt.')
 # Evidence and gate adjudication are for root. The hands get their own declared technical task, not past reader/packet information.
 q=re.sub(r'^Proof of donor support is separate from placement: .*?\. Reconfirm', 'Proof of donor support is separate from placement. Reconfirm',q,flags=re.M)
 q=re.sub(r' Exact masks and piece lists: r6/\S+\.md\.', '',q)
 if k==24:
  q=q.replace('B3 failed two independent gating checks even aside from its post-run disclosed mixed NEG_mark.','The preceding run does not authorize paint.').replace('Preserve failed B3 and eye-only selectors.','Keep the old result separate from the new proof.')
 if k==25:
  q=q.replace('Reason: B/B2 both failed clean and shared-shadow controls, so the 13659 px eye map admits no paint.','The earlier footprint has no proved paint scope.')
  q+='\n\nIf zero px are proved, return zero and stop: root records a stand-in, no paint and no further test. If nonzero, return exact bounds and stop for root; do not paint.'
 bounds=extract_bound(t)
 main=[b for b in bounds if '!' not in b[0] and ('::' not in b[0] or 'before_overlay.png' in b[0])]
 if k==24:
  # Old controls and adjudication never go to the recipient. The original safe, native selectors are sufficient.
  main=[b for b in main if 'HBA-P24-16' not in b[0]]
  carry=[b for b in bounds if 'm2_' in b[0] and ('x_kbb38_decided' in b[0] or 'x_kbb_KBB40_job2' in b[0])]
  assert len(carry)==8
  main=[b for b in main if b not in carry]
  q+='\n\nUse the attached native d2 footprint only as the candidate window, not as evidence. d1/d2 masks preserve selection history. The old eye map and old controls are not supplied as training input.'
 elif k==25:
  main=[b for b in main if 'HBA-P24-15' not in b[0]]
  carry=[]
  raw=(B/'HBA-P24-15_sent.txt').read_text()
  for l in raw.splitlines():
   match=re.search(r'(r6/marks/inbox/[^|]+?) \| (?:archive [^|]+\| member )?(\d+) B \| SHA-256 ([a-f0-9]{64})',l)
   if match and 'paint_fp_d2' in match[1]:
    carry.append((re.sub(r' \([^)]*\)$','',match[1].strip()),int(match[2]),match[3]))
  assert len(carry)==1,carry
  q+='\n\nUse the bound d2 footprint as the search ceiling, not as ground truth. Prove geometry afresh; do not read prior proof before locking the new declarations.'
 else:carry=[]
 def name(path):return (path.split('::')[-1] if '::' in path else Path(path).name)
 def f(b,source=False):
  a,size,x=b;return f'- {a if source else name(a)} | {size} B | SHA-256 {x}'
 # Parent members stayed in their archive; only full loose inputs are rehashed here.
 for a,n,z in main+carry:
  assert 0<n<=3400000
  if '::' not in a:
   w=Path(a); assert w.stat().st_size==n and digest(w)==z,a
 held=[b for b in main if b[0].startswith('r5/clean/')] if h==HBA else []
 assert not held or len(held)==4
 emit=[b for b in main if b not in held]
 if k==25:emit+=carry;carry=[]
 assert len(emit)<=10 and len(carry)<=10
 att='\n'.join(f(x) for x in emit)
 supplement=('\nSecond transport mail only, same job, do not start before both arrivals:\n'+'\n'.join(f(x) for x in carry)) if carry else ''
 reuse='\n'
 if held:
  reuse+='Already held per HBA-P24-16 custody; not attached again. Verify bytes/SHA-256 from the existing files before using them. Stop and report if any is absent or mismatched.\n'+'\n'.join(f(x) for x in held)+'\n'
 mode='one changed-method proof (no paint)' if proof else 'one witness-only first pass'
 intro=f'{oid or "[ROOT ASSIGNS ORDER ID]"} | root to {h} | [ROOT: WRITTEN CLOCK]\nReply “[ORDER ID] received”. Due: [ROOT: DUE].\n\nDusk Knight | row {k} | AT97-1_m{m}_c_t1 | {mode}\n'
 intro+='Verify exact bytes and SHA-256 before opening for work. If the binding fails, or if you have drawn, masked, read, or painted this exact still already, stop and tell root. No generator. No retake, independent approval or page edit is assigned here. One exact still only; do not open neighbouring moments.\n'
 if h==HBA:
  intro+='Read / free bytes first. Use existing files in place; no additional copies or unapproved cleanup. If the needed work and return cannot fit with a safe margin, stop before extraction and report.\n'
 if not proof:
  q+='\n\nReturn the take, exact realized donor selector, binary key and scoped guard or mask bindings; include bytes and SHA-256, native size, written/equal/keyed counts, diagnostic bins and not-judged lines. Root separately appoints an independent a.–d. reader.'
 text=f'''ROOT COPY ONLY | appointable draft, never sent by painter_cd
Root gate: {K}:{pick}; {H}:{where(k,h,'paint' if not proof else ('changed' if k!=25 else None)) if k!=25 else 25}. Confirm workload, exact-still no-record and custody; for 26 keep the unused HBA/KBA candidate independent for later checking. Re-read current sent files immediately before dispatch. Fill written clock, due, and ID if blank. The downstream hand receives only the body and its listed exact files, not these assembly notes or adjudication.

RECIPIENT BODY BEGINS
{intro}
{q}

Exact attachments in first transport mail ({len(emit)}):
{att}{supplement}
{reuse}
RECIPIENT BODY ENDS

ROOT ASSEMBLY ONLY: source bindings, do not forward. Where :: is present, extract only the exact named member for your mail, not its oversized carrier. “!” bindings in the role template refer to members inside their listed exact, size-checked zip; do not send duplicates. Verify your attachment list after removing held files.
{chr(10).join(f(x,True) for x in emit+carry)}
Template: {p} | {p.stat().st_size} B | SHA-256 {digest(p)}
Do not disclose any blind evidence, card identities, answers, controls, or marks of any reader. Do not send both alternatives on the same row.
'''
 n=f'DRAFT-{k}-{tags[h]}.txt'
 outputs.append(write(n,text))
 return n,len(emit),len(carry)

# Ranked sendable production first. Alternatives come after the distinct primary bundle.
for k,h,oid,pick in opts:
 proof=k in (24,25)
 role=f'{k} '+('one changed-method proof, no paint' if proof else 'witness-only first paint')
 li=where(k,h,'changed' if proof else 'paint')
 if k in inflight:
  files=', '.join(str(p) for p in inflight[k])
  payload='; '.join(f'{p.name} {p.stat().st_size} B SHA-256 {digest(p)}' for p in inflight[k])
  handin=any('handin' in p.name for p in inflight[k])
  add(h,role,1,'RETURN FILED; ROOT BIN FIRST' if handin else 'POST-FREEZE ORDER ON RECORD; DO NOT DUPLICATE',
      f'{PATH}:{k}; {files}',payload,'Root binds returned work' if handin else 'In flight; wait for return, no reissue')
  continue
 # Named-order alternatives are ruled out; these are only appointment alternatives on 24 and 26.
 n,a,b=build(k,h,oid,pick)
 state='READY DRAFT; ROOT FILLS CLOCK / DUE' if oid else 'APPOINTABLE DRAFT; ROOT CONFIRMS EXACT-STILL SEPARATION'
 detail=''
 if k==26:
  detail=' HBA/KBA are alternatives: keep the other independent for a.–d.; for HBA, four held witnesses named, not attached.'
 if k==24:
  detail=' LDA primary for parallel availability while KBA has row 25; KBA is the alternative, not a second proof.'
 draft=O/n
 add(h,role,1,state,f'{PATH}:{k}; {K}:{pick}; {H}:{li}.'+detail,
     f'{draft} | {draft.stat().st_size} B | SHA-256 {digest(draft)}; individual attachments pinned in draft',
     f'Root sends {a} exact attachments in first mail'+(f', {b} in second mail' if b else '')+' after appointment/custody check.')

for i,r in enumerate(hands[1:],2):
 k=int(r[0]); h=r[2]; role=r[3]; s=r[4]
 if k not in (23,26,28) or not role.startswith('bare check') or not s.startswith('NO RECORD'):continue
 add(h,f'{k} independent a.–d.',1,'HOLD; EXACT FIRST TAKE NOT FILED',
     f'{H}:{i}; {PATH}:{k}. No checker draft now: bind take, realized source selector, key, guards, exact parent/witnesses; confirm no record and different hand. If chosen as producer, exclude from check.')

add(KBB,'Next exact-still eligible technical route (pick 466)',0,'RESERVED; NONE CLEARED',
    f'{K}:136; {H}:54–58; prior KBB38/KBB40 exact m4 read/mask records. Reservation is not eligibility for 26 or the other mapped stills.')
add(AB,'38/39 second-hand a.–d. filed; no reissue; public routing only',0,'DONE; ROOT PAGE RECORD ONLY',
    f'{PATH}:38–39; {K}:131. Custody of routing audit does not prove a native image read; strict no-record screen still excludes on mapped stills. No follow-on retake or new check authorized.')
add(CD,'Public queue, manifest and path custody only, no production or blind check',0,'NO DISPATCH',
    f'{PATH}:23–28; {H}; {O}/ROOT-QUEUE.tsv. Exact map-binding exposure; no new keeper work without root order.')
for r in base[1:]:
 if r[0]==EF:
  if r[1].startswith(('32 ','33 ','34 ')):continue
  add(r[0],r[1],0,r[3],r[4]+f' {F}; at PATH-12 no positive clearance established.')
add(EF,'32/33/34 one AT96-3 strip blind look only',3,'PACKET READY; POSITIVE CLEARANCE NOT ESTABLISHED',
    'r6/marks/out/pcd58/LOOK-PACKET-PLAN.md:9,13–16,18–23. No dispatch or reveal; do not split the strip. painter_ef is reserved for blind only.')
for h in (LDA,LDB,HBA,HBB,KBA,KBB,AB,CD):
 add(h,'32/33/34 one AT96-3 strip blind look only',0,'NO QUALIFIED ISSUE FOR THIS HAND',
     'r6/marks/out/pcd58/LOOK-PACKET-PLAN.md:13–16. No positive eligibility established for the complete target packet; no alternative mixed issue or score disclosure.')
for h in (LDA,LDB,HBA,HBB,KBA,KBB,AB,CD,EF):
 add(h,'4/5/7/9, plus 3/6/16/19/36/40/45 and other proof-first dispositions',0,'NO OPEN QUALIFIED ORDER',
     f'{P}/PROOF-FIRST.md; {O}/ROOT-QUEUE.tsv. Follow per-still qualification and exact separation under root; no protected recovery reissue or replacement proof from other scopes.')
assert {r[0] for r in rows}=={LDA,LDB,HBA,HBB,KBA,KBB,AB,CD,EF}
assert all(len(r)==len(base[0]) for r in rows)
outputs.append(write('DISPATCH-2.tsv',tsv([base[0],*rows])))
drafts=[n for n in outputs if n.startswith('DRAFT-')]
notes=f'''# Dispatch screen at PATH-12

PATH-12 freeze: {freeze}. Dispatch check: {clock}. The table keeps DISPATCH-1 columns. Drafts are root copies, not sent. Send one order per selected still and do not send both same-row alternatives. {len(drafts)} drafts; alternatives do not increase the count of distinct rows.

After PATH-12, these row numbers acquired sent/receipt/return records: {', '.join(map(str,sorted(inflight))) or 'none'}. Where the exact named sent text appeared, it now takes the place of any unsent draft. Do not duplicate the order. The exact records are in the first table rows, with current bindings; no approval or completion taken from them.

## Order of work

1. The AT96-3 combined look could advance three owners, and the shared proof gate could unlock four; neither has a proved dispatchable hand/gate. Do not place a packet with any of the nine hands merely to keep them busy.
2. The single-still primary sequence preserves the root-picked 23, 28, 25 order, then 26 and 24 for appointments. Where a sent file is present, let that job run rather than reissue. Row 26's witness-only pass has a later separate check; row 24/25 proof stops at its result, with a zero-proof stand-in and no paint. This sequence uses different primary hands: LDB, HBB, KBA, HBA, LDA. KBA is an alternative to HBA on 26 and to LDA on 24, not three simultaneous assignments. On row 26 preserve the other eligible hand for the later check.
3. Keep a.–d. reservations for 23 (LDA/HBA), 26 (unused HBA/KBA), and 28 (HBA/KBA). Exact returned take, realized selector, key, guards, and separate appointment do not exist at freeze; no checker draft or blind order. Row 38/39 decisions are root page records only; no new paint order. Row 37 remains Planner wording, and custody/admissions remain in ROOT-QUEUE.

## Transport and separation

Possible held originals for every remote hand are checked again by root; do not duplicate verified holdings. For HBA row 26 the four exact witness files are named by bytes/SHA-256, not attached. HBA room STATED at receipt 14180352 B and at hand-in 15613952 B; current room UNKNOWN. The only fresh payload in that version is the native m4 and the two exact zips. Proof 24 uses two transport mails under one order so exact legacy selectors do not exceed ten attachments. Fresh inputs for every other draft are named with binds; no attachment exceeds 3400000 B. No payload copied or sent by this job.

The broad KBB hold is not a clearance for exact m4. Painter_ab's public routing audit is a routing record, not a measured native-image exposure; it does not qualify as strict no-record. Painter_cd is keeper only. Painter_ef is blind only; prospective 35/36/40 routes stay conditional, never shown technical inputs to establish blind eligibility. Previous reader answers, control identities and misses stay with root.
'''
outputs.append(write('DISPATCH-2-NOTES.md',notes))
outputs.append('job4.py')
write('SHA256SUMS-JOB4',''.join(f'{digest(O/n)}  {n}\n' for n in outputs))
print(clock,len(rows),len(drafts))
