# path19.py - painter_ab, PAB-REDRAW-42 Job 2 c. The Path To Done as of landing 19, in the form it had for landing 16.
# Base: the landed Path To Done As Of Landing 16 (root's mend 21 applied), read only. Rows are kept; their sort is unchanged
# (no bin moved, no ruling moves an owner). Changes, each named in the header: the header; for the entries whose ledger
# reason gained a pass 16 line, that line copied at the end of "why"; for the nine K rows, Project Planner's Mail 22 point 4
# and painter_cd's COMPOSED-READS-OWED.tsv named at the end of "why". Writes new files only.
import collections, hashlib, json, os, re, sys, csv
W = '/home/user/workspace/r6/kit/'
B = W + 'out/root_r17/land_r17b/Rouge lite Game - Round 7 Kit - Path To Done As Of Landing 16 painter_ab'
O = W + 'out/pab70/'
L15 = W + 'redraw/LEDGER.tsv'; L16 = W + 'out/pcd41/LEDGER-PASS16.tsv'; CRO = W + 'out/pcd41/COMPOSED-READS-OWED.tsv'
PP22 = '/home/user/workspace/r6/pp/in/mail_pp_dec1_2000.txt'
D22 = O + 'FINAL-KIT-REPORT-DRAFT22.tsv'
CLOCK = os.environ.get('CLOCK', 'UNKNOWN')
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
def must(c, w):
    if not c: sys.exit('STOP: ' + w)
must(sha(L16) == '2aec0915f7f8dec012e843b399abbd59adc56d65500cf3486c35959a75a7214a', 'pass 16 tsv sha as mailed')
must(sha(L16[:-4] + '.md') == 'e056b2700e0539c689aa42870db9fc1274ecf68f02fe4ecb3d38f61fcc64fcd2', 'pass 16 md sha as mailed')
md = open(B + '.md', encoding='utf-8').read(); ts = open(B + ' - Data.tsv', encoding='utf-8', newline='').read()
must(md.startswith('# PATH-TO-DONE, as of landing 16 (PAB-REDRAW-36)\n'), 'base header')
def er(p):
    return {x['entry']: x['entry_reason'] for x in csv.DictReader(open(p, encoding='utf-8', newline=''), delimiter='\t') if x['row_type'] == 'entry'}
R15, R16 = er(L15), er(L16); ADD = {}
for e in R16:
    if R16[e] != R15.get(e):
        must(R16[e].startswith(R15[e] + ' || Pass 16: '), e); ADD[e] = R16[e][len(R15[e]) + 13:]
        must('|' not in ADD[e] and '\t' not in ADD[e], 'bar ' + e)
m = re.search(r'^4\. Mail 25 \(b\)\. (.+)$', open(PP22, encoding='utf-8').read(), re.M); must(m, 'PP22 p4'); PP4 = m.group(1).strip()
cro_ids = [l.split('\t')[0] for l in open(CRO, encoding='utf-8', newline='').read().split('\r\n')[1:] if l]
NINE = ['K02', 'K03', 'K06', 'K07', 'K17', 'K20', 'K21', 'K29', 'K30']
must(all(k in cro_ids for k in NINE), 'nine in CRO')
KADD = ' // As of landing 19: Project Planner, Mail 22, point 4 (copied): "%s" What is still owed a read on his lay, K by K, is painter_cd\'s COMPOSED-READS-OWED.tsv (r6/kit/out/pcd41/, sha256 %s), this report\'s words beside the cutter\'s KBA-REDRAW-61, not merged.' % (PP4, sha(CRO))
must('|' not in KADD, 'bar in KADD')
ADDW = lambda e: ' // Pass 16 (painter_cd, PCD-REDRAW-41, copied): ' + ADD[e]
# tsv
TL = ts.split('\n'); hdr = TL[0].split('\t'); must(hdr[7] == 'why, with whose' and hdr[2] == 'id', 'tsv header')
n = collections.Counter(); out_t = [TL[0]]
for l in TL[1:]:
    if not l: out_t.append(l); continue
    c = l.split('\t'); must(len(c) == 9, 'tsv cells')
    if c[1] == 'K' and c[2] in NINE: c[7] += KADD; n['K'] += 1
    if c[1] == 'entry' and c[2] in ADD: c[7] += ADDW(c[2]); n[c[2]] += 1
    out_t.append('\t'.join(c))
must(n['K'] == 9, 'nine K rows in tsv: %r' % n)
ent_rows = sorted(k for k in n if k != 'K')
# md
ML = md.split('\n'); out_m = []; nm = collections.Counter()
for l in ML:
    if l.startswith('| K | ') or l.startswith('| entry | '):
        c = l[2:-2].split(' | ')
        must(len(c) == 8, 'md cells')
        if c[0] == 'K' and c[1] in NINE: c[6] += KADD; nm['K'] += 1
        if c[0] == 'entry' and c[1] in ADD: c[6] += ADDW(c[1]); nm[c[1]] += 1
        l = '| ' + ' | '.join(c) + ' |'
    out_m.append(l)
must(nm == n, 'md and tsv changed the same rows: %r %r' % (nm, n))
not_in = sorted(set(ADD) - set(ent_rows))
# header
hi = [i for i, l in enumerate(out_m) if l.startswith('Root\'s working picks and Project Planner')][0]
head = ['# PATH-TO-DONE, as of landing 19 (PAB-REDRAW-42)', '',
 '**As of landing 19.** Landing 19 is on main: c672ecd2beece7fd2edb0c391d01dc02f809797a (3:35:26 AM MT, Wed Dec 2); landing 17 = 3309ae6afaacc27df5540b71e780d8aef8cc60b0; landing 18 = 10fbe75044f7508af3fc311b3a5f17337112694a; Mend 3 = 4dae2c7efe2bb9baf2f46c0354f7788a1d632b5e (all STATED by root, PAB-REDRAW-42). Root: "Landings 17, 18 and 19 change no parts data and move no bin. The parts data stands at revision 18, Mend 3." So no row moves: the rows, their owners and their sort are those of the path as of landing 16 (MEASURED: %d rows, the same ids). Any later call may change rows; a later landing replaces this table.' % (len([l for l in out_t[1:] if l])),
 '',
 'Prepared by painter_ab for root. Clock at writing: %s. Beside the final kit report draft 22 (FINAL-KIT-REPORT-DRAFT22.tsv sha256 %s); ledger pass 16 (painter_cd, PCD-REDRAW-41; LEDGER-PASS16.tsv sha256 %s); parts data revision 18 (Mend 3; kit_parts_status.tsv sha256 %s). The slice kinds the sorting rule reads are those of kit_parts_measured.json at revision 17, as landed; revision 18 changed one picture\'s bytes and no slice kind (MEASURED: slice_kind is the same on all 257 pieces keyed in both kit_parts_measured.json files; revision 18 sha256 %s). Built from the landed path as of landing 16 (sha256 %s) by path19.py. What changed, and nothing else: this head; at the end of "why" on the nine K rows (%s), Project Planner\'s Mail 22 point 4 and painter_cd\'s COMPOSED-READS-OWED.tsv; at the end of "why" on the entry rows %s, pass 16\'s added reason, copied. Pass 16 also added a reason on %s, which has no row here (passed or tries spent).' % (
   CLOCK, sha(D22), sha(L16), sha(W + 'out/pab68/land_mend3/parts/kit_parts_status.tsv'), sha(W + 'out/pab68/land_mend3/parts/kit_parts_measured.json'), sha(B + '.md'), ', '.join(NINE), ', '.join(ent_rows), ', '.join(not_in) or 'no other entry'),
 '']
# keep everything of the base from "Root's working picks..." on; its old head lines kept below as history
old_head = out_m[2:hi]
body = out_m[hi:]
final = head + body[:1] + [''] + ['The head as written for landing 16, kept: ' + ' '.join(x for x in old_head if x)] + body[1:]
MO = O + 'PATH-TO-DONE-L19.md'; TO = O + 'PATH-TO-DONE-L19.tsv'
for p in (MO, TO): must(not os.path.exists(p), 'exists ' + p)
open(MO, 'w', encoding='utf-8').write('\n'.join(final))
open(TO, 'w', encoding='utf-8', newline='').write('\n'.join(out_t))
r = dict(rows=len([l for l in out_t[1:] if l]), changed=dict(n), not_in=not_in, md=sha(MO), tsv=sha(TO))
print(json.dumps(r))
json.dump(r, open(O + 'path19.json', 'w'), indent=1)
