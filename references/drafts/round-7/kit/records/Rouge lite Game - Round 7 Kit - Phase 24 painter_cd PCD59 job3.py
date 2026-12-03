import csv, tarfile
from pathlib import Path
from job1 import O,M,ORD,write,clock,hd

I=M/'inbox'; S=M/'out'; P=S/'pb3_matte_read/painter_cd'
DEFS=ORD/'CHECK-DEFINITIONS-S.txt'
DEFO=S/'pcd51/CHECK-DEFINITIONS.txt'
R17=I/'x_lda_P24_2_row17/LDA-P24-2-row17.md'
R18=I/'x_lda_P24_2_row18/LDA-P24-2-row18.md'
R20=S/'pab68/PAB68-ROW20.md'
PI=Path('r6/kit/ROOT-PICKS-376-ON.md')
A=P/'PCD24-A.tsv'
Q={
10:([10,11,12,30,77],
 '3b and 5b remain NOT JUDGED; keep 4o PASSED on the named band only. No new read or paint.',
 'Authorize a distinct no-record hand to prove definition-05 body-vs-floor and definition-10 seam separately, with matched frozen controls before this still is judged. Root may instead approve a clearly bounded blind eye route if the numerical method cannot close it; no vote converted into a numerical pass. Leave 4o alone. Candidate M4 is post-read history, not a pass.'),
13:([17,18,19,62,84,88],
 'Keep 3b and 5b NOT JUDGED and 4o PASSED as scoped. Record the eye lobe separately; no authority to alter pixels or bins.',
 'Authorize a distinct no-record hand for separately proved 3b and 5b only. If choosing M4 or another method, declare it and its controls before that new read, not retroactively (pick 423); separate relative seam from the visible local lobe. Keep 4o as is.'),
14:([13,14,15,16],
 'Keep 3b, a1, 4o and 5b NOT JUDGED; no release or repaint.',
 'Authorize separately proved matched checks only: real missed-body and clean floor (3b), a known detectable old mark at this a1/4o strength plus valid negatives and correct windows, and a fresh predeclared floor-seam method (5b). A zero on the own-mark test is not a negative result on the candidate. A method that fails its positive does not judge; do not reuse post-read M4 as a ruling.'),
17:([5,8,9],
 'Retain the existing definition-10 mean-gap PASS only; leave prior held pigment separate, a2 NOT JUDGED. No fresh 5b order.',
 'If the older pale-spot question is needed, authorize only a separately bound, proved local pigment read at [750,588,755,593), not a 5b repeat, with a matching negative and positive on registered supported floor. Where a2 proof is absent it remains NOT JUDGED. Do not reopen the under-shield floor record by inference.'),
18:([5,6,7,8,10,11,48,49],
 'Retain 5b NOT JUDGED. Record the 200% eye note separately and carry the distinct earlier tangent hold; no third same-method order or change.',
 'Authorize only a changed predeclared seam method for an independent hand, with clean controls and the darkening and old-fill positives that the earlier methods did not distinguish. Bind the exact band [708,371,1243,841). If the method cannot be proved, retain NOT JUDGED or authorize a distinct proved bounded eye question; no numerical bin from that eye read. The separate [808,556,810,564) a2 remains NOT JUDGED.'),
20:([13,30,33,35,37,39,59,71,73],
 'Keep the held window and scoped bins; overall NOT JUDGED. 4o pass stops outside the held window; a2 and witness-proof limits stand; no write.',
 'If needed, commission one different no-record hand to distinguish under-shield material from old mark vs floor only in [714,634,780,663). Start by binding exact _h2, parent, body, original/proved witness and separate controls on the relevant support. If missing second source or m9 body proof matters, order that prerequisite before judgment. No 4o enlargement by inference, no repaint, no change to 5j or a2.') }

def line(p,i):
 return p.read_text().splitlines()[i-1]
def bind(p):
 p=Path(p)
 b=p.read_bytes()
 return f'{p} ({len(b)} B; SHA-256 {hd(b)})'
def members(k):
 p=S/'pcd49'/('MANIFEST-mask-mend.tsv' if k==20 else 'MANIFEST-check-of-the-bare-still.tsv')
 result=[]
 with p.open(newline='') as f:
  for j,r in enumerate(csv.reader(f,delimiter='\t'),1):
   if r[0]!=str(k):continue
   x,a=r[7:9]; b=int(a)
   if '!' in x:
    ar,mem=x.split('!',1)
    with tarfile.open(ar) as tar:
     with tar.extractfile(mem) as file:d=file.read()
   else:d=Path(x).read_bytes()
   assert len(d)==b and hd(d)==r[9],x
   result.append(f'`{x}` ({b} B): {r[10]}; `{p}:{j}`.')
 if k==20:
  result += [bind(I/'x_hbb_P24_1/AT3-1_m5_t1_paint_fp_h2.png'),
             bind(I/'x_ldb_P24_2_row20/AT3-1_m5_t1_bare_h2_t1.webp'),
             bind(I/'ROOT-CHECK-x_ldb_P24_2_row20_bare_h2.tsv')]
 assert len(result)==(11 if k==20 else 5)
 return result

if __name__=='__main__':
 splash=P/'PCD30-AT213.md'
 state=S/'pcd43/PHASE24-STATE.tsv'
 where=P/'PCD30-AT213-PLACES.tsv'
 clause='The glossy region over the lower rail and right cap is not adjudicated as body, cue, old mark or clean floor.'
 statequote='Planner wording on glossy splash before paint; hold cue/effect.'
 assert clause in line(splash,6) and statequote in line(state,106)
 draft=f'''AT21-3 m2, row 37. PCD30-AT213.md:6: “{clause}” PHASE24-STATE.tsv:106: “{statequote}” How should [1023,443,1559,562) be treated: body (protect in body matte), cue/effect (preserve in a separate selector), old mark (bound a footprint, then prove a bare witness before paint), or clean floor (leave unchanged; no paint there)? If mixed or cannot tell, which parts stay held? No mask or paint before your wording.'''
 assert len(draft)<=600 and '1023, 443, 1559, 562' in line(where,192)
 write('PLANNER-QUESTION-37.txt',draft+'\n')
 doc=[f'# Root decisions | {clock()}','',
 'Six roots-only decision sheets. These are choices and consequences, not recommendations, scope expansion, paint or dispatch. A test is proved before it judges. Every retention option leaves the saved take and page unchanged. “Order” below means first bind the proof and no-record recipient, then issue only the authorized line. No look is approved.',
 '',f'Row 37 is separate: PLANNER-QUESTION-37.txt ({len(draft)} characters without trailing newline). Evidence by full path: {splash}:6; {state}:106; {where}:192 (reported place, not a measured shape). The original place was STATED splash-protected 10256 px; exact revised PNG UNKNOWN. The box is an index, not permission to change every px.',
 '','Row 37 current payload behind question, not a production handoff: '+ '; '.join(bind(p) for p in (splash,state,where,Path('r5/clean/AT21-3_m2_t1.webp'),Path('rr6-deploy/assets6/older/AT21-3_m2.jpg')))+'.','']
 for k,(nn,hold,proceed) in Q.items():
  p=I/f'x_kbb_P24_2_row{k}/KBB-P24-2_row{k}.md' if k in (10,13,14) else {17:R17,18:R18,20:R20}[k]
  doc += [f'## Row {k} | '+{10:'AT2-5_m2_t1',13:'AT2-5_m5_t1',14:'AT2-5_m6_t1',17:'AT3-1_m2_t1',18:'AT3-1_m3_t1',20:'AT3-1_m5_t1'}[k],
          '',f'STATED by the reader (including the reader’s measured figures) in {bind(p)}:',
          '',*[f'> {line(p,i)}  \n> `{p}:{i}`.' for i in nn],'']
  if k==13:
   doc += [f'Diagnostic only: root pick 423 at `{PI}:84` prints “M4 would call this a fault. Not used.” The reader at `{p}:88` likewise says “a fault” for 3.662. Neither is a judged fault. Neither changes the 5b bin.','']
  if k in (17,18):
   i=5 if k==17 else 7
   doc += [f'Earlier independent record, not from 5b: `{A}:{i}` says “{line(A,i).split(chr(9))[-2]}” The historical tie is not a current a2 judgment; pick 424 applies.','']
  doc += [f'- **Retain**: {hold} Payload: the above record and its cited scope, no new handoff.',
          f'- **Authorize exactly named next check(s)**: {proceed}',
          '- **Hold for a prerequisite**: if exact source mapping, a proving control, or an unexposed appointment cannot be established, retain the present bins and name the missing item; order only the proof/binding, not a target judgment.',
          '', 'MEASURED on-disk input payload if the authorized next reading needs it (exact members, no protected material):',
          '',*[f'- {b}' for b in members(k)],
          '- Definitions: '+bind(DEFS if k in (10,13,14,20) else DEFO)+f'. Root rules on controls and a2 at {PI}:69,84–86.',
          '', 'UNKNOWN: any newly needed neutral proof card, negative fixture, second witness or selector not listed above is not supplied and must not be invented as an attachment.','']
 write('ROOT-DECISIONS.md','\n'.join(doc)+'\n')
