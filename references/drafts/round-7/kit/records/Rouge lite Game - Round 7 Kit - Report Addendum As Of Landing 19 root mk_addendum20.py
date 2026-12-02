#!/usr/bin/env python3
"""mk_addendum20.py - root's kit report addendum as of landing 19, made by code (landing 20).

Written by root (the reference chat), Wed Dec 2 2026, for Project Planner's snapshot.
Run from /home/user/workspace:  python3 -B r6/kit/out/root_l20/mk_addendum20.py
It reads: the parts status table of revision 18 (local copy and the blob on main, through the
repo's API), the same table at landing 16 (through the API), the landed final report as of
landing 16 (its Data table and its page), the cutter's answer KBA-REDRAW-61, painter_cd's
pass 16 result and his table of composed reads, and main's commits (through the API).
It opens no picture and nothing under game/. It writes two files beside itself and refuses
to overwrite them. Every figure in the page is computed here or asserted here.
"""
import collections, csv, datetime, hashlib, io, json, os, re, subprocess, sys

W = '/home/user/workspace/'
OUT = W + 'r6/kit/out/root_l20/'
REPO = 'BrandonChurch93/Top-Down-Rouge-Like-Game'
HEAD = 'c672ecd2beece7fd2edb0c391d01dc02f809797a'      # landing 19
L16 = '648b68ffcd19358588fdbe2100327dd262a33bb3'       # landing 16
NAME = 'Rouge lite Game - Round 7 Kit - Report Addendum As Of Landing 19 root'
MD, TSV = OUT + NAME + '.md', OUT + NAME + ' - Data.tsv'


def sh(c):
    r = subprocess.run(c, shell=True, capture_output=True)
    assert r.returncode == 0, (c, r.stderr[:300])
    return r.stdout


def sha(b):
    return hashlib.sha256(b).hexdigest()


def rb(p):
    return open(W + p, 'rb').read()


def rt(p):
    return rb(p).decode('utf-8')


def table(b):
    r = list(csv.reader(io.StringIO(b.decode('utf-8')), delimiter='\t'))
    return r[0], [dict(zip(r[0], x)) for x in r[1:]]


def mt(z):
    d = datetime.datetime.strptime(z, '%Y-%m-%dT%H:%M:%SZ') - datetime.timedelta(hours=7)
    return d.strftime('%b %-d, %-I:%M:%S %p MT')


def api_raw(path, ref):
    return sh("gh api -H 'Accept: application/vnd.github.raw' 'repos/%s/contents/%s?ref=%s'" % (REPO, path, ref))


for p in (MD, TSV):
    assert not os.path.exists(p), 'refusing to overwrite ' + p
clock = sh("TZ=America/Boise date '+%-I:%M:%S %p MT, %a %b %-d %Y'").decode().strip()

# 1. main's head and the commits since landing 16 -------------------------------------------
head = json.loads(sh('gh api repos/%s/commits/main' % REPO))
assert head['sha'] == HEAD, ('main moved', head['sha'])
lst = json.loads(sh("gh api 'repos/%s/commits?per_page=30'" % REPO))
ids = [c['sha'] for c in lst]
assert ids[0] == HEAD and L16 in ids
since = lst[:ids.index(L16)]
since.reverse()                                            # oldest first
ROOT = {'ccb7300ff3b87616deca41db7396a1421ff0feb9': 'R17A', 'c34d1c64d9b91a2f1b6c615724cc0854780b3b8c': 'R17B',
        '3309ae6afaacc27df5540b71e780d8aef8cc60b0': 'Landing 17', '10fbe75044f7508af3fc311b3a5f17337112694a': 'Landing 18',
        '4dae2c7efe2bb9baf2f46c0354f7788a1d632b5e': 'Mend 3', HEAD: 'Landing 19'}
PP = ['224b12a0a46a2628e2ea2f03001c6d1cb43ff175', '7c40ba5901be3d8dbf9de9e0921a4d1c745c410c',
      'fd26dcc9708ea0d11e865ea0145dc9f0159ac8d1', 'c48d04576347d6894879f053790d72595a2ba8e2',
      '833d94abc24bceee2670463ee26954c5af311a96']
assert sorted(c['sha'] for c in since) == sorted(list(ROOT) + PP), 'the commits since landing 16 are not the eleven known'
crow = []
for c in since:
    d = json.loads(sh('gh api repos/%s/commits/%s' % (REPO, c['sha'])))
    n = len(d['files'])                                    # the API lists at most 300 files of a commit
    first = d['commit']['message'].split('\n')[0]
    who = ROOT.get(c['sha'], "Project Planner's, not a root landing")
    crow.append((who, c['sha'], mt(d['commit']['author']['date']), n, first))

# 2. the parts data ------------------------------------------------------------------------
PARTS = 'r6/kit/out/pab68/land_mend3/parts/kit_parts_status.tsv'
now_local = rb(PARTS)
now_main = api_raw('references/kit/parts/kit_parts_status.tsv', HEAD)
assert now_local == now_main and sha(now_main) == '9a10728aa5534d3c52f0d0fcaff2d22d017a9f3e98582444f87f1b1c39f3afb9' and len(now_main) == 314977
old = api_raw('references/kit/parts/kit_parts_status.tsv', L16)
assert sha(old) == '97e503e5e194e4fcb13dc6d8e2a465d34039e92880f53630a931a2632ef15866' and len(old) == 314249
h1, a = table(old)
h2, b = table(now_main)
assert h1 == h2 and len(a) == len(b) == 258
key = lambda x: (x['part_id'], x['state'], x['variant'])
A, B = {key(x): x for x in a}, {key(x): x for x in b}
assert len(A) == len(B) == 258 and set(A) == set(B)
changed = [(k, [c for c in h1 if A[k][c] != B[k][c]]) for k in A if A[k] != B[k]]
assert changed == [(('plaque.land', 'plaque', 'redraw'), ['sha256', 'bytes', 'words'])], changed
assert all(A[k]['status'] == B[k]['status'] for k in A)
BINS = ('passed', 'fault', 'not judged')
cnt = lambda rows: tuple(collections.Counter(x['status'] for x in rows)[s] for s in BINS)
red = [x for x in b if x['variant'] == 'redraw']
oth = [x for x in b if x['variant'] != 'redraw']
assert cnt(b) == (42, 48, 168) and cnt(red) == (0, 17, 154) and cnt(oth) == (42, 31, 14) and len(red) == 171 and len(oth) == 87
kof = lambda x: re.match(r'K(\d\d)', x['picture']).group(0)
assert all(re.match(r'K\d\d', x['picture']) for x in oth)
byk = collections.defaultdict(list)
for x in oth:
    byk[kof(x)].append(x)

# 3. the landed report as of landing 16 ----------------------------------------------------
RD = 'r6/kit/out/root_r17/land_r17b/'
RN = 'Rouge lite Game - Round 7 Kit - Final Report As Of Landing 16 painter_ab'
names = rt('r6/kit/out/root_l19/RECORDS-NAMES-ON-MAIN-at-c672ecd2.txt').splitlines()
assert len(names) == 834 and RN + '.md' in names and RN + ' - Data.tsv' in names
rep_data = rb(RD + RN + ' - Data.tsv')
hh, rr = table(rep_data)
ka = [x for x in rr if x['part'] == 'A']
kb = [x for x in rr if x['part'] == 'B']
assert [x['code'] for x in ka] == ['K%02d' % i for i in range(1, 32)] and len(kb) == 136
kc = collections.Counter(x['bin'] for x in ka)
assert (kc['passed'], kc['fault'], kc['not judged']) == (6, 10, 15)
ec = collections.Counter(x['bin'] for x in kb)
assert (ec['passed'], ec['fault'], ec['not judged']) == (0, 15, 121)
nopic = [x['code'] for x in ka if x['piece(s)'] == '-']
assert nopic == ['K10', 'K11', 'K12', 'K16', 'K25', 'K27'] and all(k not in byk for k in nopic)
assert sorted(byk) == sorted(x['code'] for x in ka if x['piece(s)'] != '-')
rep_md = rt(RD + RN + '.md').split('\n')
i9 = rep_md.index('## The nine K that owe a cutter measure')
nine = rep_md[i9 + 2].split('. ')[0].split(', ')
assert nine == ['K02', 'K03', 'K06', 'K07', 'K17', 'K20', 'K21', 'K29', 'K30']

# 4. the cutter's answer ---------------------------------------------------------------------
K61 = 'r6/kit/redraw/inbox/x_mail_dec2/MAIL-0320AM-knight_builder_a-KBA-REDRAW-61-ROOT-ONLY-hand-in.txt'
K61N = 'Rouge lite Game - Round 7 Kit Answers On Planner Mail 30 Cutter Mail KBA-REDRAW-61 Hand-in.txt'
assert sha(rb(K61)) == 'b3cf2717466d7cb2c0df0243526c5bfc234d35693bf32809187d60b0b036fc06' and K61N in names
kt = rt(K61)
s3 = kt[kt.index('03. In my filed records, these composed reads are still owed.'):kt.index('04. What I would send back on points 2')]
cut = dict(re.findall(r'^UNKNOWN, (K\d\d): (.*)$', s3, flags=re.M))
twelve = sorted(cut)
assert twelve == ['K01', 'K02', 'K03', 'K06', 'K07', 'K17', 'K18', 'K20', 'K21', 'K22', 'K29', 'K30']
assert set(nine) <= set(twelve) and sorted(set(twelve) - set(nine)) == ['K01', 'K18', 'K22']
sep = re.findall(r'^UNKNOWN, separate R6 names: (.*)$', s3, flags=re.M)
assert len(sep) == 1 and all(n in sep[0] for n in ('`panel.gold`', '`slot.hud.final`', '`cap.trigger.wide`'))
lead = 'In my filed records, these composed reads are still owed. The hold is evidence and support, not a bin move.'
assert lead in s3

# 5. painter_cd's pass 16 --------------------------------------------------------------------
PC = 'r6/kit/out/pcd41/'
assert sha(rb(PC + 'LEDGER-PASS16.tsv')) == '2aec0915f7f8dec012e843b399abbd59adc56d65500cf3486c35959a75a7214a'
assert sha(rb(PC + 'LEDGER-PASS16.md')) == 'e056b2700e0539c689aa42870db9fc1274ecf68f02fe4ecb3d38f61fcc64fcd2'
assert sha(rb(PC + 'PCD41-RESULT.md')) == 'e05d934a2e448274d1e3189b656c87b2a044943a3f46563ff98aa6ca6a46d8d9'
assert sha(rb(PC + 'COMPOSED-READS-OWED.tsv')) == '394233fed21deb969084815482c4b0f650305adbf061c831bbb42b02dc828b57'
assert sha(rb(PC + 'build_pass16.py')) == '1f0636088e3b4a373453770504208d4a9ea15a4a1ceece44a64816e529b3b3fb'
res = rt(PC + 'PCD41-RESULT.md')
fin = rt('r6/kit/redraw/inbox/x_mail_dec2/MAIL-0352AM-painter_cd-PCD-REDRAW-41-final.txt')
qown = 'By landed ownership: 112 = 0 passed / 13 fault / 99 not judged; 24 not landed = 0 / 2 / 22.'
assert qown in fin
assert 'PAB-REDRAW-42 Job 2 hand-in, 3:54 AM MT Wed Dec 2' in rt('r6/kit/redraw/inbox/x_mail_dec2/MAIL-0355AM-painter_ab-PAB-REDRAW-42-Job-2-hand-in.txt')
q16 = 'Entries (passed / fault / not judged): 0 / 15 / 121; 112 landed / 24 not.'
qbl = 'No new blind evidence; JR20 remains a line, not a reading.'
qno = 'No entry bin changed.'
for q in (q16, qbl, qno):
    assert q in res, q
co = list(csv.reader(io.StringIO(rt(PC + 'COMPOSED-READS-OWED.tsv')), delimiter='\t'))
assert len(co) == 35 and [x[0] for x in co[1:32]] == ['K%02d' % i for i in range(1, 32)]
assert [x[0] for x in co[32:]] == ['panel.gold', 'slot.hud.final', 'cap.trigger.wide']
his9 = [x[0] for x in co[1:32] if x[1].startswith('STATED painter_ab: listed among nine.')]
his12 = [x[0] for x in co[1:32] if x[2].startswith('STATED knight_builder_a, verbatim: UNKNOWN')]
assert his9 == nine and his12 == twelve, (his9, his12)         # root's sets and painter_cd's table agree

# 6. Project Planner's words ------------------------------------------------------------------
M22 = rt('r6/pp/in/mail_pp_dec1_2000.txt')
q22 = 'An owed measure is read on the picture my composer lays, and on no other. A pilot take that the composer does not lay keeps its reading as history and moves no bin.'
assert q22 in M22
M30 = rt('r6/pp/in/mail_pp_dec2_0309.txt')
q30 = 'The plan names the kit as it stands on main at my snapshot. What lands on main after that is the build chat\'s to take.'
assert q30 in M30
qcount = 'A count is not an approval, and only Brandon approves a look.'
assert qcount in rt('r6/pp/in/repo_21397e6/KIT-RULINGS-2.md')      # Project Planner's ruling, his file of rulings

# 7. the data table --------------------------------------------------------------------------
rows = [['K', 'bin as of landing 19 (carried from the landed report as of landing 16)', 'parts rows of this K at revision 18 (not redraw): passed', 'fault', 'not judged',
         'parts rows of this K that changed bin since landing 16', 'pieces (the landed report, word for word)', 'why, with whose (the landed report, word for word)',
         'in the report\'s nine that owe a cutter measure', 'in the cutter\'s list of composed reads still owed (KBA-REDRAW-61)', 'the cutter\'s words (KBA-REDRAW-61, section 03, word for word)']]
for x in ka:
    k = x['code']
    c = cnt(byk.get(k, []))
    rows.append([k, x['bin'], c[0], c[1], c[2], 0, x['piece(s)'], x['why, with whose'], 'yes' if k in nine else 'no', 'yes' if k in twelve else 'no', cut.get(k, '-')])
assert sum(r[2] for r in rows[1:]) == 42 and sum(r[3] for r in rows[1:]) == 31 and sum(r[4] for r in rows[1:]) == 14
buf = io.StringIO()
csv.writer(buf, delimiter='\t', lineterminator='\n').writerows(rows)
tsv_bytes = buf.getvalue().encode('utf-8')

# 8. the page ---------------------------------------------------------------------------------
L = []
L.append('# ' + NAME.replace(' root', '') + ' (root)')
L.append('')
L.append('Written by root (the reference chat) by code, clock read %s, for Project Planner\'s snapshot. It is an addendum to the landed "%s.md" and does not replace it: it says what main holds as of landing 19 (%s). painter_ab\'s full report as of landing 19 follows in a later landing, after root\'s check.' % (clock, RN, HEAD))
L.append('')
L.append('Nothing here is Brandon\'s rule or an approval. Project Planner (STATED, his ruling in KIT-RULINGS-2.md): "%s" Root\'s working picks are picks, not approvals. MEASURED means measured by this tool (%s) unless a name is given; STATED means the named hand\'s words; UNKNOWN is said where it holds.' % (qcount, 'mk_addendum20.py, landed beside this page'))
L.append('')
L.append('## 1. The parts data on main (MEASURED)')
L.append('')
L.append('- references/kit/parts/kit_parts_status.tsv on main at landing 19: %s B, sha256 %s, parts data revision 18; byte-equal to the copy the tool reads.' % (format(len(now_main), ','), sha(now_main)))
L.append('- %d rows: passed %d, fault %d, not judged %d.' % ((len(b),) + cnt(b)))
L.append('- Of them the %d redraw rows: passed %d, fault %d, not judged %d. The other %d rows (the K cuts): passed %d, fault %d, not judged %d.' % ((len(red),) + cnt(red) + (len(oth),) + cnt(oth)))
L.append('- Against the same table at landing 16 (%s; %s B, sha256 %s, revision 17): the same %d rows by part, state and variant; %d row differs, plaque.land (plaque, redraw), in its sha256, bytes and words (Mend 3); 0 rows changed bin.' % (L16, format(len(old), ','), sha(old), len(A), len(changed)))
L.append('')
L.append('## 2. K01 to K31 as of landing 19')
L.append('')
L.append('The bins are carried from the landed report as of landing 16, word for word. They stand as of landing 19 because no parts row changed bin since (section 1) and painter_cd\'s ledger pass 16 moved no entry bin (section 3). Passed %d, fault %d, not judged %d. Six of the not judged are numbers with no picture (%s). Each fault and each open question is shown in the landed report\'s own words in the Data table beside this page (column "why, with whose").' % (kc['passed'], kc['fault'], kc['not judged'], ', '.join(nopic)))
L.append('')
L.append('| K | bin | K cut rows: passed / fault / not judged | owes a cutter measure in the report\'s nine | in the cutter\'s list of composed reads owed |')
L.append('|---|---|---|---|---|')
for r in rows[1:]:
    L.append('| %s | %s | %s | %s | %s |' % (r[0], r[1], '-' if r[0] in nopic else '%d / %d / %d' % (r[2], r[3], r[4]), r[8], r[9]))
L.append('')
L.append('A K bin is not the count of its rows: the landed report bins a K by its open question or its named fault, and this page does not derive it again.')
L.append('')
L.append('## 3. The redraw entries and ledger pass 16')
L.append('')
L.append('- The landed report as of landing 16 (built on ledger pass 15): %d redraw entries, passed %d, fault %d, not judged %d.' % (len(kb), ec['passed'], ec['fault'], ec['not judged']))
L.append('- painter_cd, ledger pass 16 (PCD-REDRAW-41, 3:49 AM MT, Dec 2; STATED by him, his files\' sha256 MEASURED by root): "%s" "%s" "%s" And in his closing mail of 3:51 AM MT: "%s"' % (q16, qno, qbl, qown))
L.append('- His five files (the ledger pass 16 table, sha256 2aec0915f7f8dec012e843b399abbd59adc56d65500cf3486c35959a75a7214a, and page, sha256 e056b2700e0539c689aa42870db9fc1274ecf68f02fe4ecb3d38f61fcc64fcd2, his result, his table of composed reads owed and his builder) are not in this landing: they land with painter_ab\'s full report in the next one. Ledger pass 15, landed with R17B, stays as it is.')
L.append('')
L.append('## 4. Takes on main that are not in the parts list')
L.append('')
L.append('Eight drafts, landed under references/drafts/round-7/kit/ by landings 17 and 18: panel.gold Take A, Take B, Take B2, Take C and Take C2; slot.hud.final Take 2 at 440 px; the Dread floor (a crop of the landed track); the trigger cap with a plain run, Take 1. None has a row in the parts data, and none moves a bin. Project Planner, Mail 22, point 4 (STATED): "%s" The cutter\'s readings of them were made on his own scratch lays and are history; his words on each are in the commit messages of landings 17 and 18 and in his records on main.' % q22)
L.append('')
L.append('## 5. Composed reads still owed: two lists, side by side, not settled')
L.append('')
L.append('- The landed report as of landing 16, under "The nine K that owe a cutter measure": %s.' % ', '.join(nine))
L.append('- The cutter, KBA-REDRAW-61, 3:20 AM MT, Dec 2 (on main as records/"%s"), section 03 (STATED): "%s" Twelve K numbers: %s. His list holds the report\'s nine and adds K01, K18 and K22.' % (K61N, lead, ', '.join(twelve)))
L.append('- Three names apart, in his words (STATED): "%s"' % sep[0])
L.append('- The two lists were written for different questions at different clocks; root settles neither by count. painter_cd\'s table lays them side by side for each K in the records\' own words; his nine and twelve equal the sets read here (MEASURED). The cutter\'s words for each K are in the Data table beside this page.')
L.append('')
L.append('## 6. What is on main since landing 16 (MEASURED through the repo\'s API)')
L.append('')
L.append('| what | commit | when | files | first line of its message |')
L.append('|---|---|---|---|---|')
for who, s, when, n, first in crow:
    L.append('| %s | %s | %s | %s | %s |' % (who, s, when, n if n < 300 else '300 or more (the API lists 300)', first.replace('|', '/')))
L.append('')
L.append('Landings 17, 18 and 19 and R17A and R17B add records, raws, readings and proofs under references/drafts/round-7/kit/ and change no parts data. Mend 3 replaces one picture at its own path (the land plaque, row 0 cleared by code) and carries parts data revision 18.')
L.append('')
L.append('## 7. What is open')
L.append('')
L.append('- Brandon\'s: which of the three PACKS door icons stands (Take A, a saddle pack; Take B, a tied bundle; Take C, a fan of cards). Asked in root\'s statuses; not answered at this clock. No look in the kit is approved; references/approved/ is untouched.')
L.append('- Project Planner\'s: the lays. An owed measure is read on his composer\'s lay alone (section 4). His Mail 30, point 6 (STATED): "%s"' % q30)
L.append('- The desk\'s: painter_ab handed in his full report and Path To Done as of landing 19, on ledger pass 16, at 3:54 AM MT, Dec 2 (PAB-REDRAW-42). Root\'s check and their landing follow this page.')
L.append('')
md = '\n'.join(L) + '\n'
assert '\t' not in md
open(TSV, 'wb').write(tsv_bytes)
open(MD, 'w', encoding='utf-8').write(md)
print('wrote', len(md.encode()), 'B and', len(tsv_bytes), 'B at', clock)
print(sha(md.encode()), sha(tsv_bytes))
