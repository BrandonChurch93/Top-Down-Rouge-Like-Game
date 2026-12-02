# mk22.py - painter_ab, PAB-REDRAW-42 Job 2 a and b.
# Final kit report, draft 22, as of landing 19 (parts data revision 18).
# Base: the landed draft 21 with root_mend21 applied (r6/kit/out/root_r17/land_r17b/), read only.
# Writes new files only, in r6/kit/out/pab70/. Quoted words are copied by script from the files named.
# Env LEDGER16_TSV (optional): painter_cd's ledger pass 16 tsv; joined by entry's take rows.
import csv, collections, hashlib, json, os, re, sys
W = '/home/user/workspace/r6/kit/'
B = W + 'out/root_r17/land_r17b/'
O = W + 'out/pab70/'
BMD = B + 'Rouge lite Game - Round 7 Kit - Final Report As Of Landing 16 painter_ab.md'
BTS = B + 'Rouge lite Game - Round 7 Kit - Final Report As Of Landing 16 painter_ab - Data.tsv'
ST18 = W + 'out/pab68/land_mend3/parts/kit_parts_status.tsv'
PICKS = W + 'ROOT-PICKS-376-ON.md'
PP22 = '/home/user/workspace/r6/pp/in/mail_pp_dec1_2000.txt'
PLANS = [('Landing 17', '3309ae6afaacc27df5540b71e780d8aef8cc60b0', W + 'out/root_pg/land17/STAGE-PLAN-ROOT-L17.md'),
         ('Landing 18', '10fbe75044f7508af3fc311b3a5f17337112694a', W + 'out/root_pg/land17/STAGE-PLAN-ROOT-L18.md'),
         ('Mend 3', '4dae2c7efe2bb9baf2f46c0354f7788a1d632b5e', W + 'out/pab68/land_mend3/STAGE-PLAN-M3.md'),
         ('Landing 19', 'c672ecd2beece7fd2edb0c391d01dc02f809797a', W + 'out/pab69/land_r19/STAGE-PLAN-R19.md')]
LA = W + 'out/root_pg/land17/land_a/'
LB = W + 'out/root_pg/land17/land_b/'
M2 = W + 'redraw/inbox/x_mail_dec2/'
L15 = W + 'redraw/LEDGER.tsv'
L16 = os.environ.get('LEDGER16_TSV', '')
CLOCK = os.environ.get('CLOCK', 'UNKNOWN')

def sha(p):
    return hashlib.sha256(open(p, 'rb').read()).hexdigest()
def rd(p):
    return open(p, encoding='utf-8').read()
def must(cond, what):
    if not cond:
        sys.exit('STOP: ' + what)

FACT = {}
# ---- parts data revision 18: counts (MEASURED)
st = list(csv.DictReader(open(ST18, encoding='utf-8'), delimiter='\t'))
c_all = collections.Counter(r['status'] for r in st)
rdw = [r for r in st if r['file'].startswith('redraw/')]
c_rd = collections.Counter(r['status'] for r in rdw)
FACT['parts'] = dict(rows=len(st), **{k: c_all[k] for k in ('passed', 'fault', 'not judged')},
                     redraw=len(rdw), **{'redraw ' + k: c_rd[k] for k in ('passed', 'fault', 'not judged')})
must((len(st), c_all['passed'], c_all['fault'], c_all['not judged']) == (258, 42, 48, 168), 'parts counts differ from root: %r' % FACT['parts'])
must((len(rdw), c_rd['passed'], c_rd['fault'], c_rd['not judged']) == (171, 0, 17, 154), 'redraw counts differ from root')
plaque = [r for r in st if r['file'] == 'redraw/plaque.land.plaque.png']
must(len(plaque) == 1 and plaque[0]['sha256'] == '41c361a3127f6fc35588d858ed9925bc1a2848862b090889fb946b779f7bbe43', 'plaque row in revision 18')
FACT['plaque_status'] = plaque[0]['status']
FACT['status_tsv_sha'] = sha(ST18)
FACT['status_json_sha'] = sha(ST18[:-4] + '.json')
names_in_parts = ' '.join(r['part_id'] + ' ' + r['file'] for r in st)

# ---- base files
md = rd(BMD)
must(md.startswith('# Final kit report, draft 21, as of landing 16 (PAB-REDRAW-36)\n'), 'base header')
FACT['base_md_sha'] = sha(BMD); FACT['base_tsv_sha'] = sha(BTS)
tsv_rows = [l.split('\t') for l in open(BTS, encoding='utf-8', newline='').read().split('\n')]
must('\r' not in open(BTS, encoding='utf-8', newline='').read(), 'no CR in base tsv')
hdr = tsv_rows[0]
A = [r for r in tsv_rows[1:] if r[0] == 'A']
Bv = [r for r in tsv_rows[1:] if r[0] == 'B']
cA = collections.Counter(r[3] for r in A); cB = collections.Counter(r[3] for r in Bv)
FACT['K'] = dict(cA); FACT['entries'] = dict(cB); FACT['entries_n'] = len(Bv)
must((cA['passed'], cA['fault'], cA['not judged'], len(A)) == (6, 10, 15, 31), 'K counts')

# ---- picks 385 to 440 (copied by script)
pk = {}
for l in rd(PICKS).split('\n'):
    m = re.match(r'- (\d+)\. (.*)', l)
    if m: pk[int(m.group(1))] = m.group(2)
CARRIED = [385, 386, 387, 388, 390, 391, 394, 397, 398, 399, 400, 402, 412, 420, 430, 440]
LEFT = [392, 393, 395, 396, 401, 403] + list(range(404, 412)) + list(range(413, 420)) + list(range(421, 430)) + list(range(431, 440))
must(sorted(CARRIED + LEFT + [389]) == list(range(385, 441)), 'every pick 385 to 440 sorted once')
must(389 not in pk, 'pick 389 now exists: read it')
def first_sentence(s):
    depth = 0; q = False
    for i, ch in enumerate(s):
        if ch == '(': depth += 1
        elif ch == ')': depth = max(0, depth - 1)
        elif ch == '"': q = not q
        elif ch == '.' and depth == 0 and not q and (i + 1 == len(s) or s[i + 1] == ' '):
            return s[:i + 1]
    return s
for n in CARRIED: must(n in pk, 'pick %d' % n)
WHY_LEFT = {392: 'AT5-2 page take (Round 6 marks)', 393: 'UI86 moment 6 painting-back list (Round 6 marks)', 395: 'the Phase 24 table', 396: 'the Phase 24 table',
            401: 'the prune of pushed blobs (a repo tool, not a kit piece or record)', 403: 'the prune of pushed blobs (a repo tool)'}

# ---- the plans of landings 17, 18, Mend 3 and 19 (MEASURED from the plan tables)
def plan_rows(p):
    sec = None; out = []
    for l in open(p, encoding='utf-8'):
        if l.startswith('## ') and '->' in l: sec = l[3:].split('->')[1].strip()
        elif l.startswith('## '): sec = None
        m = re.match(r'\| (.+?) \| `([0-9a-f]{64})` \| ([\d,]+) \| ([^|]*?) \|', l)
        if m and sec: out.append(dict(dest=sec, name=m.group(1), sha=m.group(2), bytes=int(m.group(3).replace(',', '')), size=m.group(4).strip()))
    return out
PL = {}
for lab, cid, p in PLANS:
    rows = plan_rows(p); g = collections.OrderedDict()
    for r in rows:
        g.setdefault(r['dest'], [0, 0]); g[r['dest']][0] += 1; g[r['dest']][1] += r['bytes']
    PL[lab] = dict(cid=cid, plan=p, head=rd(p).split('\n')[0][2:], rows=rows, groups=g, n=len(rows), b=sum(r['bytes'] for r in rows), plan_sha=sha(p))
must([PL[k]['n'] for k in PL] == [31, 50, 10, 43], 'plan row counts')

# ---- the pieces not in the parts list (b)
def mail_body(p):
    t = rd(p).split('\n')
    return ' '.join(x for x in t[1:] if x and not x.startswith('<attachment'))
def sent_after(t, key):
    i = t.find(key)
    if i < 0: return None
    j = t.find('. ', i)
    return t[i:(j + 1 if j > 0 else len(t))]
PIECES = [
 ('panel.gold Take A', 'look_developer_a', 'Panel Gold Take A Corner Rivets', LA + 'Rouge lite Game - Round 7 Kit Panel Gold Take A Corner Rivets Cutter Mail KBA-REDRAW-52.txt', None),
 ('panel.gold Take B', 'look_developer_a', 'Panel Gold Take B Side Rivets', LA + 'Rouge lite Game - Round 7 Kit Panel Gold Take B Side Rivets Cutter Mail KBA-REDRAW-52.txt', None),
 ('panel.gold Take B2', 'look_developer_a', 'Panel Gold Take B2 Side Rivets', LA + 'Rouge lite Game - Round 7 Kit Panel Gold Take B2 Side Rivets Cutter Mail KBA-REDRAW-52.txt', None),
 ('panel.gold Take C', 'horse_builder_b', 'Panel Gold Take C Card Cleaned', LA + 'Rouge lite Game - Round 7 Kit Panel Gold Take C Card Cleaned Cutter Mail KBA-REDRAW-52.txt', M2 + 'MAIL-0116AM-knight_builder_a-KBA-REDRAW-58-panel.gold-Take-C-ROOT-ONLY.txt'),
 ('panel.gold Take C2', 'horse_builder_b', 'Panel Gold Take C2 Card Cleaned', LA + 'Rouge lite Game - Round 7 Kit Panel Gold Take C2 Card Cleaned Cutter Mail KBA-REDRAW-52.txt', None),
 ('slot.hud.final Take 2', 'by code (pick 399)', 'Slot Hud Final Take 2', LB + 'Rouge lite Game - Round 7 Kit Slot Hud Final Take 2 Cutter Mail KBA-REDRAW-54 Job 1.txt', M2 + 'MAIL-0124AM-knight_builder_a-KBA-REDRAW-58-slot.hud.final-Take-2-and-complete-packet-ROOT-ONLY.txt'),
 ('the Dread floor (bar.boss.dread.floor)', 'cut from the landed track (pick 398)', 'Bar Boss Dread', LB + 'Rouge lite Game - Round 7 Kit Bar Boss Dread Floor Cut Cutter Mail KBA-REDRAW-53 Job 2.txt', M2 + 'MAIL-0119AM-knight_builder_a-KBA-REDRAW-58-bar.boss.dread.floor-ROOT-ONLY.txt'),
 ('the trigger cap Take 1 (cap.trigger.wide)', 'look_developer_b (pick 400)', 'Trigger Cap With A Plain Run Take 1', LB + 'Rouge lite Game - Round 7 Kit Trigger Cap With A Plain Run Take 1 Cutter Mail KBA-REDRAW-54 Job 2.txt', M2 + 'MAIL-0117AM-knight_builder_a-KBA-REDRAW-58-cap.trigger.wide-Take-1-ROOT-ONLY.txt'),
]
for tok in ('cap.trigger.wide', 'bar.boss.dread.floor'):
    must(tok not in names_in_parts, tok + ' is in the parts list')
PROWS = {k: [(r['part_id'] + ':' + r['state'], r['file'], r['take'], r['status']) for r in st if r['part_id'] == k] for k in ('panel.gold', 'slot.hud', 'cap.trigger', 'bar.boss.dread')}
must([x[1] for x in PROWS['panel.gold']] == ['redraw/panel.gold.panel.png'] and PROWS['panel.gold'][0][2] == '3', 'panel.gold: one row, take 3')
must(sum(1 for x in PROWS['slot.hud'] if 'final' in x[1]) == 1, 'slot.hud.final: one row (take 1)')
must([x[1] for x in PROWS['bar.boss.dread']] == ['bar.boss.dread.band.webp'], 'dread: band only')
must([x[1] for x in PROWS['cap.trigger']] == ['cap.trigger.cap.webp'], 'cap.trigger: one row')
FACT['parts_rows_beside'] = PROWS
R19N = {r['name'] for r in PL['Landing 19']['rows']}
P = []
for nm, maker, tok, mail, m58 in PIECES:
    t = mail_body(mail)
    meas = sent_after(t, 'MEASURED'); notw = sent_after(t, 'What did not work:')
    must(meas, 'MEASURED sentence in ' + mail)
    pics = [(lab, r['name']) for lab in ('Landing 17', 'Landing 18') for r in PL[lab]['rows'] if tok in r['name'] and r['size'] not in ('-', '')]
    if nm.startswith('the Dread'):
        pics = [x for x in pics if 'Floor' in x[1] or 'Over The Track Floor' in x[1]]
    if nm.startswith('slot.hud.final'):
        pics = [x for x in pics if 'Final Take 2' in x[1]]
    must(pics, 'landed pictures for ' + nm)
    s58 = None
    if m58:
        t58 = ' '.join(rd(m58).split('\n')[1:])
        s58 = ' '.join(x.strip() for x in rd(m58).split('\n')[1:] if re.search(r'`[a-z.]+__[^`]+`', x))
        must(s58, 'lay sentences in ' + m58)
    P.append(dict(piece=nm, maker=maker, pics=pics, meas=meas, notw=notw, mail=os.path.basename(mail), m58=os.path.basename(m58) if m58 else None, s58=s58))
pp = rd(PP22)
m = re.search(r'^4\. Mail 25 \(b\)\. (.+)$', pp, re.M)
must(m, 'PP Mail 22 point 4')
PP4 = m.group(1).strip()
FACT['pp22_sha'] = sha(PP22)
rec58 = W + 'redraw/inbox/x_kba_REDRAW-58/KBA-REDRAW-58 ROOT ONLY.md'
t = rd(rec58); i = t.find('MEASURED: Ten of ten'); REC58 = t[i:t.find('\n', i)].strip()
must(REC58.startswith('MEASURED: Ten of ten') and 'every bin stand unchanged' in REC58, 'KBA-58 opening')

# ---- ledger pass 16 (optional join)
def takes(p):
    TK = collections.defaultdict(dict); ES = {}
    for x in csv.DictReader(open(p, encoding='utf-8', newline=''), delimiter='\t'):
        if x['row_type'] == 'take':
            lg = x.get('landing') or ''
            m = re.match(r'STATED root landing (1[78]) \(', lg)
            TK[x['entry']][x['take'].strip()] = ('filed, not landed' if re.match(r'MEASURED pass \d+ current: no current', lg) else ('draft ' + m.group(1)) if m else 'landed')
        elif x['row_type'] == 'entry':
            ES[x['entry']] = x['entry_state']
    return TK, ES
def er(p):
    return {x['entry']: x['entry_reason'] for x in csv.DictReader(open(p, encoding='utf-8', newline=''), delimiter='\t') if x['row_type'] == 'entry'}
def tw(tk):
    s = 'landed %s; filed, not landed %s' % (', '.join(k for k, v in tk.items() if v == 'landed') or 'none', ', '.join(k for k, v in tk.items() if v == 'filed, not landed') or 'none')
    d = [(k, v[6:]) for k, v in tk.items() if v.startswith('draft ')]
    if d: s += '; on main as drafts only, not in the parts list: ' + ', '.join('%s (landing %s)' % x for x in d)
    return s
LJ = None
if L16:
    T15, E15 = takes(L15); T16, E16 = takes(L16)
    LJ = dict(path=L16, sha=sha(L16), md=L16[:-4] + '.md', md_sha=sha(L16[:-4] + '.md') if os.path.exists(L16[:-4] + '.md') else 'UNKNOWN',
              take_changed=sorted(e for e in set(T15) | set(T16) if tw(T15.get(e, {})) != tw(T16.get(e, {}))),
              state_changed=sorted(e for e in set(E15) | set(E16) if E15.get(e) != E16.get(e)),
              new_entries=sorted(set(E16) - set(E15)), gone=sorted(set(E15) - set(E16)), T16=T16, E16=E16)
    R15, R16 = er(L15), er(L16); ADD = {}
    for e in R16:
        if R16[e] != R15.get(e):
            must(R16[e].startswith(R15[e] + ' || Pass 16: '), 'pass 16 reason is pass 15 plus an addition: ' + e)
            ADD[e] = R16[e][len(R15[e]) + len(' || Pass 16: '):]; must('|' not in ADD[e] and '\n' not in ADD[e], 'bar in pass 16 reason ' + e)
    LJ['reason_added'] = sorted(ADD)
WHYN = collections.Counter()
def why_fix(e, cell):
    if LJ and e in ADD:
        WHYN[e] += 1
        return cell + ' // Pass 16 (painter_cd, PCD-REDRAW-41, copied): ' + ADD[e]
    return cell

# ---- build the md
L = md.split('\n')
out = []
TITLE = '# Final kit report, draft 22, as of landing 19 (PAB-REDRAW-42)'
c = PL
ledger_line = ('Ledger: painter_cd\'s pass 16 (%s, sha256 %s; LEDGER-PASS16.md sha256 %s), joined by each entry\'s own take rows (MEASURED here).' % (LJ['path'].replace('/home/user/workspace/', ''), LJ['sha'], LJ['md_sha'])) if LJ else \
              'Ledger: painter_cd\'s pass 16 is not joined in this draft (it was not on disk at the clock of writing); the B table\'s take words are pass 15\'s, as in draft 21.'
head = [TITLE, '',
 'Built from the landed draft 21 (\"Rouge lite Game - Round 7 Kit - Final Report As Of Landing 16 painter_ab.md\", sha256 %s, with root\'s mend 21 applied; r6/kit/out/root_r17/land_r17b/; root, PAB-REDRAW-42 point 3) and the status table of parts data revision 18 (Redraw Mend 3; r6/kit/out/pab68/land_mend3/parts/kit_parts_status.tsv, sha256 %s; kit_parts_status.json sha256 %s). %s Prepared by painter_ab for root; clock at writing: %s. Every section of draft 21 below the line \"Draft 21, kept\" is its text, changed only where this draft names the change (the B row 3.18 for Mend 3%s).' % (FACT['base_md_sha'], FACT['status_tsv_sha'], FACT['status_json_sha'], ledger_line, CLOCK, ((', and for pass 16: the two opening lines of section B, the words "(pass 15, MEASURED" and "the ledger (pass 15)" read as pass 16, the take words of entries %s, the ledger state of entries %s (bins unchanged), and pass 16\'s added reason, copied, at the end of the "why" cell of entries %s' % (', '.join(LJ['take_changed']), ', '.join(LJ['state_changed']), ', '.join(LJ['reason_added']))) if LJ else '')),
 '',
 '**As of landing 19.** Landing 19 is on main: c672ecd2beece7fd2edb0c391d01dc02f809797a (3:35:26 AM MT, Wed Dec 2; STATED by root, PAB-REDRAW-42). Landing 17 = 3309ae6afaacc27df5540b71e780d8aef8cc60b0; landing 18 = 10fbe75044f7508af3fc311b3a5f17337112694a; Mend 3 = 4dae2c7efe2bb9baf2f46c0354f7788a1d632b5e (all STATED by root, PAB-REDRAW-42, as MEASURED by root). Root, PAB-REDRAW-42: \"Landings 17, 18 and 19 change no parts data and move no bin. The parts data stands at revision 18, Mend 3.\" Any later call may change rows; a later landing replaces this draft.',
 '',
 'Root\'s working picks and Project Planner\'s proposals; nothing here is Brandon\'s rule or an approval. Only Brandon approves a look. A count is not an approval. Three bins only: passed, fault, not judged; a tie is named and never binned. Labels: MEASURED (counted by a tool here), STATED (written by someone, named), UNKNOWN.',
 '',
 '## Counts as of landing 19',
 '',
 '- K01 to K31 (MEASURED from the A rows): passed %d; fault %d; not judged %d (6 numbers with no picture and no piece, 9 that owe a cutter measure). No K bin moved since draft 21: landings 17, 18 and 19 carry no parts data, and Mend 3 cleared 93 px on one picture and kept its bin.' % (cA['passed'], cA['fault'], cA['not judged']),
 '- The parts list, revision 18 (MEASURED in kit_parts_status.tsv): %d rows; passed %d, fault %d, not judged %d. Of them the %d redraw rows: passed %d, fault %d, not judged %d. This matches root\'s count (PAB-REDRAW-42). Not judged is never added to the passes or to the faults.' % (FACT['parts']['rows'], FACT['parts']['passed'], FACT['parts']['fault'], FACT['parts']['not judged'], FACT['parts']['redraw'], FACT['parts']['redraw passed'], FACT['parts']['redraw fault'], FACT['parts']['redraw not judged']),
 '- The redraw order\'s entries (MEASURED from the B rows): %d; passed %d, fault %d, not judged %d.' % (len(Bv), cB['passed'], cB['fault'], cB['not judged']),
 '- The pieces made since landing 16 that are not in the parts list (section b below): 8; not binned, because they have no parts row.',
 '']
out += head
# landings section
out += ['## What landings 17, 18, Mend 3 and 19 carry', '']
desc = {'Landing 17': 'panel.gold again, five takes: raws, what the makers were handed, the makers\' records, the cutter\'s cuts, readings and mails (KBA-REDRAW-52). No parts data.',
        'Landing 18': 'the five panel.gold scratch lays and the sheet; slot.hud.final Take 2 at 440 px, the Dread floor, the trigger cap with a plain run Take 1 (KBA-REDRAW-53, 54); the cutter\'s check of Project Planner\'s K measure record at 224b12a (KBA-REDRAW-55); root\'s picks 391 to 405. No parts data.',
        'Mend 3': 'Redraw Mend 3 (root\'s pick 430): references/kit/parts/redraw/plaque.land.plaque.png, row 0, 93 px of alpha over 0 left by Mend 2 cleared to (0, 0, 0, 0), nothing painted, 0 px differ in rows 1 to 680 (MEASURED by painter_ab, PAB-REDRAW-40); file sha256 3753e3b7278de523d41bc53cd42e414482dece6aa625ad11b338d0b22bd09c88 (699,894 B) to 41c361a3127f6fc35588d858ed9925bc1a2848862b090889fb946b779f7bbe43 (699,643 B); parts data revision 18; its bin stays %s.' % FACT['plaque_status'],
        'Landing 19': 'records only: the cutter\'s six hand-in folders (KBA-REDRAW-56, 58, 59, 60 A, 60 B1-3, 60 B4-5) and his twelve mails (56 to 61); painter_ab\'s edge test (66 outer lines on 54 of 258 pictures); Project Planner\'s Mails 26 to 30.'}
for lab in PL:
    x = PL[lab]
    gs = '; '.join('%s %d files, %s B' % (d.replace('references/', ''), v[0], format(v[1], ',')) for d, v in x['groups'].items())
    out.append('- %s (%s): %s %d files, %s B (MEASURED from its plan, %s, sha256 %s): %s.' % (lab, x['cid'], desc[lab], x['n'], format(x['b'], ','), x['plan'].replace('/home/user/workspace/', ''), x['plan_sha'][:16] + '...', gs))
out += ['- No bin moved by any of the four (STATED by root, PAB-REDRAW-42; MEASURED here: the plaque row has the same bin in revisions 17 and 18, and the counts of revision 18 above are those of revision 17 at landing 16).', '']
# pieces not in the parts list
out += ['## b. Pieces made since landing 16 that are not in the parts list', '',
        'They are takes on main that Project Planner\'s composer has not laid, so they move no bin and are not binned here. Project Planner, Mail 22, point 4 (r6/pp/in/mail_pp_dec1_2000.txt, sha256 %s, copied by script): "%s" A reading the cutter made on his own scratch lays is carried as history, in his words; a bar | inside his words is written \\| in the table below, and nothing else is changed. MEASURED in revision 18: cap.trigger.wide and bar.boss.dread.floor are no part id or file; the rows beside them are the older pieces, and none of the eight takes is their file: %s.' % (FACT['pp22_sha'], PP4, '; '.join('%s %s take %s, %s' % (a, b, t, z) for k in PROWS for a, b, t, z in PROWS[k] if k != 'slot.hud' or 'final' in b)),
        '', 'The cutter\'s record of the release 6 scratch lays (KBA-REDRAW-58, landed with landing 19 as "Rouge lite Game - Round 7 Kit Release 6 Scratch Lays Binding And Replay Cutter KBA-REDRAW-58 record.md"), its opening, copied: "%s"' % REC58, '',
        '| piece | made by | on main as (landing) | the cutter on the cut, in his words (first MEASURED sentence; and what did not work, where he wrote it) | the cutter on his scratch lays (KBA-REDRAW-58), history in his words (his lines that name a lay, whole) | bin |', '|---|---|---|---|---|---|']
for p in P:
    pics = '; '.join('"%s" (%s)' % (n, lab.lower()) for lab, n in p['pics'])
    cw = '"%s"' % p['meas'] + (' "%s"' % p['notw'] if p['notw'] else '') + ' (%s)' % p['mail']
    w58 = ('"%s" (%s)' % (p['s58'], p['m58'])) if p['s58'] else 'none: no release 6 lay of this take in KBA-REDRAW-58 (MEASURED: its lays are of Take C, cap.trigger.wide Take 1, bar.boss.dread.floor and slot.hud.final Take 2)'
    out.append('| %s | %s | %s | %s | %s | not binned: no parts row; moves no bin |' % (p['piece'], p['maker'], pics.replace('|', '\\|'), cw.replace('|', '\\|'), w58.replace('|', '\\|')))
out += ['', 'Root\'s pick 397 offers Take C to be laid first, with Take C2 beside it; it is a working pick, not an approval (copied below with the picks).', '']
# picks
out += ['## Root\'s picks 385 to 440 on the kit', '',
        'The report carries every pick after 166 that rules on a kit piece, a K picture, the parts list, a kit landing or a kit record, up to pick 440 (r6/kit/ROOT-PICKS-376-ON.md, sha256 %s); draft 21 names %d distinct pick numbers from 167 to 384 in its text (MEASURED) and is kept below as it stands. Each carried pick below is copied whole by script.' % (sha(PICKS), len({int(x) for x in re.findall(r'[Pp]icks? (\d{3})', md) if 167 <= int(x) <= 384})),
        '', '- Carried (%d): %s.' % (len(CARRIED), ', '.join(map(str, CARRIED))),
        '- Left out (%d), as ruling only on Round 6 marks work of Phase 24 or on a repo tool: %s.' % (len(LEFT), ', '.join(map(str, LEFT))),
        '- Pick 389: no line numbered 389 is in the file (MEASURED); pick 390 says it "is written after this one", and it is not yet written.', '']
for n in CARRIED:
    out.append('- %d. %s' % (n, pk[n]))
out += ['', 'Why each left-out pick 392 to 403 is left out: ' + '; '.join('%d, %s' % (k, v) for k, v in WHY_LEFT.items()) + '; 404 to 411, 413 to 419, 421 to 429 and 431 to 439, the Phase 24 path table, its stills and masks, the blind packets and who sits where.', '']
# K measure
out += ['## The nine K that owe a cutter measure, as of landing 19', '',
        'K02, K03, K06, K07, K17, K20, K21, K29, K30: still not judged. Project Planner, Mail 22, point 4: "%s" The cutter checked Project Planner\'s K measure record at 224b12a (KBA-REDRAW-55, landing 18; root\'s pick 402) and his second record (KBA-REDRAW-60 B1-3, landing 19: "Hand-in 6 Faults", by its mail\'s landed name). What is still owed a read on Project Planner\'s lay, K by K, is painter_cd\'s table COMPOSED-READS-OWED.tsv (r6/kit/out/pcd41/)%s.' % (PP4, ', joined in the Path To Done' if LJ else '; not joined in this draft'), '']
if LJ:
    pr = rd(os.path.dirname(L16) + '/PCD41-RESULT.md')
    mm = re.search(r'^- \*\*Nine versus twelve\*\*: (.+)$', pr, re.M); must(mm, 'PCD41 nine versus twelve')
    m1 = re.search(r'^(MEASURED by painter_cd, .+? MST 2026:) (.+)$', pr, re.M); must(m1, 'PCD41 first line')
    CRO = os.path.dirname(L16) + '/COMPOSED-READS-OWED.tsv'
    ids = [l.split('\t')[0] for l in open(CRO, encoding='utf-8', newline='').read().split('\r\n')[1:] if l]
    out += ['painter_cd\'s table of what is still owed a read on Project Planner\'s lay (r6/kit/out/pcd41/COMPOSED-READS-OWED.tsv, sha256 %s; %d rows: %s): for each id, what this report as of landing 16 says beside what the cutter says in KBA-REDRAW-61, each in its own words. It lands beside this report as his file; it is not merged here. His words on the difference (PCD41-RESULT.md, copied): "%s"' % (sha(CRO), len(ids), ', '.join(ids), mm.group(1)),
            '', 'painter_cd on pass 16 (PCD41-RESULT.md, its first line, copied): "%s %s"' % (m1.group(1), m1.group(2)), '']
    FACT['composed_reads_owed'] = dict(sha=sha(CRO), ids=ids)
# still open
out += ['## Still open at landing 19', '',
        '- Brandon\'s eyes on the rows the Path To Done gives to Brandon, on the STAND-IN list, on slot.hud.final (O9F) and on the three icon.packs takes; only Brandon approves a look.',
        '- The nine K: each owed a read on the picture Project Planner\'s composer lays (Mail 22, point 4).',
        '- The eight pieces of section b move no bin until his composer lays them.',
        '- Project Planner\'s own edge list beside painter_ab\'s, as his own record and not merged (50 lines on 37 of 219, against 66 on 54 of 258).',
        '- Pick 389 is still to be written by root.',
        '- RI.28b, the struck heart, stays a draft.', '',
        '---', '', 'Draft 21, kept (its text from here down, as landed; its own "as of landing 16" words are history).', '']
# body of draft 21 from its line 3 on, with the B row 3.18 changed
M3W = '; Mend 3 (4dae2c7), Redraw Mend 3: plaque.land.plaque.png, 93 px on row 0 cleared to (0, 0, 0, 0), sha256 41c361a3127f6fc35588d858ed9925bc1a2848862b090889fb946b779f7bbe43; bin stays not judged'
body = L[2:]
n318 = 0
def b_cell_fix(cells):
    global n318
    if cells[0] == '3.18' and cells[1] == 'plaque.land':
        k = cells[5].find('; takes (pass 15')
        must(k > 0 and 'Mend 2' in cells[5], 'plaque cell')
        cells[5] = cells[5][:k] + M3W + cells[5][k:]
        n318 += 1
    return cells
CHG = []
SCH = collections.Counter()
def take_fix(e, s):
    if not LJ: return s
    if e in LJ['take_changed']:
        new = s.replace(tw(T15.get(e, {})), tw(LJ['T16'].get(e, {})))
        if new != s: CHG.append(e); s = new
    if e in LJ['state_changed'] and s == E15.get(e):
        SCH[e] += 1; s = LJ['E16'][e] + ' (pass 16; bin unchanged)'
    return s.replace('(pass 15, MEASURED', '(pass 16, MEASURED').replace('the ledger (pass 15)', 'the ledger (pass 16)')
takes_cache = [takes(L15)[0]] if LJ else [None]
inB = False
IB = [0]
for l in body:
    if l.startswith('## '): inB = l.startswith('## B.')
    if inB and l.startswith('| ') and not l.startswith('| entry |') and not l.startswith('| code |') and not l.startswith('|---'):
        cells = l[2:-2].split(' | ')
        if len(cells) >= 5:
            cells = b_cell_fix(cells)
            must(len(cells) == 12, 'md B row cells: ' + cells[0])
            cells[8] = why_fix(cells[0], cells[8])
            cells = [take_fix(cells[0], x) for x in cells]
            l = '| ' + ' | '.join(cells) + ' |'
    if LJ and inB and l.startswith("The full list of every entry's takes, row by row, is the ledger's (pass 15), which lands beside this report."):
        l = l.replace("is the ledger's (pass 15), which lands beside this report.", "is the ledger's (pass 16, painter_cd's LEDGER-PASS16.tsv, which lands beside this report; draft 21 read pass 15).", 1); IB[0] += 1
    if LJ and inB and l == 'One row for each of the 136 entry rows in LEDGER.tsv (the pass of 6:35:21 PM MT, MEASURED).':
        l = "One row for each of the 136 entry rows in LEDGER-PASS16.tsv (pass 16, painter_cd's PCD-REDRAW-41; MEASURED: 136 entry rows, as in pass 15)."; IB[0] += 1
    out.append(l)
if LJ: must(IB[0] == 2, 'B intro lines')
must(n318 == 1, 'B row 3.18 changed once in md')
# Data tsv
nt = 0; rows_out = [hdr]
for r in tsv_rows[1:]:
    r = list(r)
    if r[0] == 'B':
        if r[1] == '3.18':
            k = r[6].find('; takes (pass 15'); must(k > 0, 'tsv plaque'); r[6] = r[6][:k] + M3W + r[6][k:]; nt += 1
        must(len(r) == 14, 'tsv B row cells')
        r[9] = why_fix(r[1], r[9])
        r = [r[0]] + [take_fix(r[1], x) for x in r[1:]]
    rows_out.append(r)
must(nt == 1, 'tsv 3.18 once')
if LJ:
    must(collections.Counter(CHG) == collections.Counter({e: 2 for e in LJ['take_changed']}), 'take words changed once in md and once in tsv: %r' % CHG)
    must(WHYN == collections.Counter({e: 2 for e in ADD}), 'why cells: %r' % WHYN)
    must(SCH == collections.Counter({e: 2 for e in LJ['state_changed']}), 'states changed once each in md and tsv: %r' % SCH)
os.makedirs(O, exist_ok=True)
MDO = O + 'FINAL-KIT-REPORT-DRAFT22.md'; TSO = O + 'FINAL-KIT-REPORT-DRAFT22.tsv'
for p in (MDO, TSO):
    must(not os.path.exists(p), 'exists: ' + p + ' (new file every time)')
open(MDO, 'w', encoding='utf-8').write('\n'.join(out))
open(TSO, 'w', encoding='utf-8', newline='').write('\n'.join('\t'.join(r) for r in rows_out))
FACT['ledger_join'] = ({k: v for k, v in LJ.items() if k not in ('T16', 'E16')} if LJ else None); FACT['take_words_changed'] = sorted(set(CHG))
FACT['out'] = {MDO: sha(MDO), TSO: sha(TSO)}
json.dump(FACT, open(O + 'mk22.json' if not os.path.exists(O + 'mk22.json') else O + 'mk22-%d.json' % len([x for x in os.listdir(O) if x.startswith('mk22')]), 'w'), indent=1)
print(json.dumps(FACT, indent=1)[:3000])
