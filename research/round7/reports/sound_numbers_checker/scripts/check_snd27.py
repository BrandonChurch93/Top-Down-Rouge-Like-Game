#!/usr/bin/env python3
"""check_snd27.py <folder> <outdir> <older folder> <older outdir>: the last difference pass that Project Planner asks of the numbers
checker in ruling SND-27 (Dec 2, 2026, 2:45 PM MT): the build 12106fc5 (ruling SND-25) against the build made by the rulings SND-26
and SND-27 together: faults, lines changed, lists byte-equal or not, totals as before or not.
SND-26: the Music Plan as he got it is laid as game-plan/sound/MUSIC-PLAN.md (sha256 faf22cb3...), sections 1, 5.8 and 7 say so.
SND-27: five mends of words in 5.6 and 7. Both: no list, no script result and no figure changes.
Run after check_numbers.py, check_words.py and check_planwords.py have written their lists into <outdir>.
Writes snd27_check.tsv, snd27_diff.tsv and snd27_numbers.tsv; it runs check_numbers.py on the older folder into <outdir>/older_numbers/.
It runs nothing of the writer's."""
import csv, difflib, hashlib, os, re, sys, collections
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import sections
F, O, OLD, OLDO = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4]
AFTERNOON = '/home/user/workspace/dk_decisions/round7/lead/mail/p196/HIS-DEC2-AFTERNOON.txt'
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
T, D = [], []
cl = lambda s: str(s).replace('\t', ' ').replace('\n', ' ').replace('\r', ' ')
def test(name, found, expected, note=''):
    T.append((name, str(found), str(expected), 'agree' if str(found) == str(expected) else 'differ', note))
def rec(name, found, note=''):
    T.append((name, str(found), '', 'for the record', note))
def lines(d, f):
    return open(os.path.join(d, f), encoding='utf-8').read().split('\n')
def tsv(d, f):
    p = os.path.join(d, f)
    return list(csv.DictReader(open(p, encoding='utf-8'), delimiter='\t', quoting=csv.QUOTE_NONE)) if os.path.isfile(p) else []
NUM = re.compile(r'(?<![\w.])\d[\d,]*(?:\.\d+)?')
names = sorted(set(os.listdir(F)) | set(os.listdir(OLD)))
same = [f for f in names if os.path.isfile(os.path.join(F, f)) and os.path.isfile(os.path.join(OLD, f)) and sha(os.path.join(F, f)) == sha(os.path.join(OLD, f))]
diff = [f for f in names if f not in same]
rec('sha256 of SOUND.md: this copy; the older copy (first 8)', sha(os.path.join(F, 'SOUND.md')) + '; ' + sha(os.path.join(OLD, 'SOUND.md'))[:8],
    'bytes %d; lines %d; older lines %d' % (os.path.getsize(os.path.join(F, 'SOUND.md')), len(lines(F, 'SOUND.md')) - 1, len(lines(OLD, 'SOUND.md')) - 1))
rec('files of my two copies: byte for byte the same; not the same', '%d; %d' % (len(same), len(diff)), 'same: %s | not the same: %s' % (', '.join(same), ', '.join(diff)))
LISTS = ('cues.tsv', 'ORDER.tsv', 'music.tsv', 'coverage.tsv', 'BUDGET.txt', 'COUNTS.txt', 'budget.json', 'SECOND-CUT.tsv', 'SETS.tsv', 'rates.json', 'cut.py')
test('the lists and the results of the scripts (%s): how many; byte for byte the older build' % ', '.join(LISTS), '%d; %d' % (len(LISTS), sum(1 for f in LISTS if f in same)), '%d; %d' % (len(LISTS), len(LISTS)),
     'rulings SND-26 and SND-27: no list, no script result and no figure changes' + ('' if all(f in same for f in LISTS) else '; not equal: ' + ', '.join(f for f in LISTS if f not in same)))
test('files that differ and are neither SOUND.md nor the new MUSIC-PLAN.md', ', '.join(f for f in diff if f not in ('SOUND.md', 'MUSIC-PLAN.md')) or 'none', 'none', '')
# the Music Plan as he got it
MP = os.path.join(F, 'MUSIC-PLAN.md'); LEAD_MP = '/home/user/workspace/dk_decisions/round7/lead/music/MUSIC-PLAN.partner-v2.md'
LAY_MP = '/home/user/workspace/dk_decisions/round7/sound_plan_writer/lay/game-plan/sound/MUSIC-PLAN.md'
if os.path.isfile(MP):
    raw = open(MP, 'rb').read()
    test('MUSIC-PLAN.md of my copy: sha256; bytes; lines; bytes that are not ASCII', '%s; %d; %d; %d' % (sha(MP), len(raw), raw.count(b'\n'), sum(1 for c in raw if c > 127)),
         'faf22cb3b3ab24c64c31593a1a66f61b5a1609f1f0877ea20266f955d5ed968d; 16697; 136; 0', 'STATED, ruling SND-26: 136 lines, 16,697 bytes, that sha256, ASCII')
    test('MUSIC-PLAN.md: the same bytes as the file Project Planner names (lead/music/MUSIC-PLAN.partner-v2.md)', os.path.isfile(LEAD_MP) and sha(LEAD_MP) == sha(MP), True, 'ruling SND-26, point 1: copied byte for byte')
    rec('MUSIC-PLAN.md in the lay of the writer as it lies at this run: the same bytes as my copy', os.path.isfile(LAY_MP) and sha(LAY_MP) == sha(MP), LAY_MP)
else:
    test('MUSIC-PLAN.md is in my copy of this build', False, True, 'ruling SND-26, point 1')
# ---- SOUND.md
a, b = lines(OLD, 'SOUND.md'), lines(F, 'SOUND.md')
secs = sections.sections(b)
def sec_of(n):
    k_ = ''
    for k, t, i, j in secs:
        if i <= n <= j:
            k_ = k
    return k_
ops = [o for o in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes() if o[0] != 'equal']
added = sum((j2 - j1) - (i2 - i1) for t, i1, i2, j1, j2 in ops if (j2 - j1) > (i2 - i1))
removed = sum((i2 - i1) - (j2 - j1) for t, i1, i2, j1, j2 in ops if (i2 - i1) > (j2 - j1))
changed_new = [j + 1 for t, i1, i2, j1, j2 in ops for j in range(j1, j2)]
rec('SOUND.md: lines of this build that are new or reworded; lines more than the older build; places where lines were added; places where lines were removed',
    '%d; %d; %d; %d' % (len(changed_new), len(b) - len(a), sum(1 for t, i1, i2, j1, j2 in ops if (j2 - j1) > (i2 - i1)), sum(1 for t, i1, i2, j1, j2 in ops if (i2 - i1) > (j2 - j1))),
    'by section: ' + '; '.join('%s: %d' % kv for kv in sorted(collections.Counter(sec_of(n) for n in changed_new).items(), key=lambda kv: [float(x) for x in kv[0].split('.')] if kv[0] else [0])))
ALLOWED = ('1', '5.6', '5.8', '7')
out_sec = sorted(set(sec_of(n) for n in changed_new) - set(ALLOWED))
test('SOUND.md: sections that hold a new or reworded line, outside those the two rulings name (1, 5.8, 7 by SND-26; 5.6, 7 by SND-27)', ', '.join(out_sec) or 'none', 'none',
     'lines by section: ' + '; '.join('%s: %s' % (k, ' '.join(str(n) for n in changed_new if sec_of(n) == k)[:200]) for k in sorted(set(sec_of(n) for n in changed_new), key=lambda k: [float(x) for x in k.split('.')] if k else [0])))
rec('SOUND.md: lines added; lines removed; lines mended in place', '%d; %d; %d' % (added, removed, len(changed_new) - added), 'counted by my own difference of the two copies')
# the writer's own count, when its mail is in: python3 check_snd27.py ... is run again with WRITER_SAYS filled (STATED by the writer; the time of the mail is in the note)
WRITER_SAYS = {}
WS = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'writer_says_snd27.txt')
if os.path.isfile(WS):
    for l in open(WS, encoding='utf-8'):
        if '=' in l:
            k, v = l.split('=', 1); WRITER_SAYS[k.strip()] = v.strip()
if WRITER_SAYS.get('sha256', '')[:8] and sha(os.path.join(F, 'SOUND.md')).startswith(WRITER_SAYS['sha256'][:8]):
    test('SOUND.md: sha256 and lines as the writer mails them', '%s; %d' % (sha(os.path.join(F, 'SOUND.md')), len(b) - 1), '%s; %s' % (WRITER_SAYS['sha256'], WRITER_SAYS.get('lines', '')), 'STATED by the writer, ' + WRITER_SAYS.get('time', ''))
def sents(x):
    return [s.strip() for s in re.split(r'(?<=[.;:])\s+', x) if s.strip()]
gone_nums, come_nums = collections.Counter(), collections.Counter()
for t, i1, i2, j1, j2 in ops:
    xa, xb = a[i1:i2], b[j1:j2]
    sa, sb = sents(' '.join(xa)), sents(' '.join(xb))
    gone = [s for s in sa if s not in sb]; come = [s for s in sb if s not in sa]
    na, nb = collections.Counter(NUM.findall(' '.join(gone))), collections.Counter(NUM.findall(' '.join(come)))
    gone_nums += na - nb; come_nums += nb - na
    D.append(('SOUND.md', 'older lines %d to %d; this build lines %d to %d (section %s)' % (i1 + 1, i2, j1 + 1, j2, sec_of(j1 + 1) or sec_of(j1)), ' | '.join(gone), ' | '.join(come),
              'numbers gone: %s; numbers new: %s' % (' '.join(sorted((na - nb).elements())) or 'none', ' '.join(sorted((nb - na).elements())) or 'none')))
rec('SOUND.md: numerals in the clauses that went and are not in the clauses that came in their place; numerals in the new clauses that were not there',
    '%d; %d' % (sum(gone_nums.values()), sum(come_nums.values())), 'gone: %s || new: %s' % (' '.join(sorted(gone_nums.elements()))[:300] or 'none', ' '.join(sorted(come_nums.elements()))[:500] or 'none'))
# table rows
ta, tb = collections.Counter(x for x in a if x.startswith('|')), collections.Counter(x for x in b if x.startswith('|'))
pt = []; on = False
for i, x in enumerate(b):
    if x.startswith('| Place in the Music Plan |'):
        on = True
    if on and x.startswith('|'):
        pt.append(x)
    elif on:
        on = False
newrows = list((tb - ta).elements())
test('SOUND.md: table rows (lines that begin with a bar); rows of the older build that no longer stand letter for letter; rows that are new; new rows outside the table of places of section 7',
     '%d; %d; %d; %d' % (sum(tb.values()), sum((ta - tb).values()), sum((tb - ta).values()), sum(1 for x in newrows if x not in pt)), '%d; 0; %d; 0' % (sum(ta.values()) + len(pt), len(pt)),
     'the table of places (ruling SND-26, point 5): %d lines with its head and its rule' % len(pt) + ((' ## gone: ' + ' || '.join(x[:160] for x in (ta - tb))[:500]) if ta - tb else ''))
# headings
ha, hb = [x for x in a if x.startswith('#')], [x for x in b if x.startswith('#')]
test('SOUND.md: headings; equal to the older build in words and order', '%d; %s' % (len(hb), ha == hb), '%d; True' % len(ha), '' if ha == hb else 'differ: ' + ' || '.join(sorted(set(ha) ^ set(hb)))[:400])
# ---- number rows: the older build is run again here with the script as it stands today, so that like is held against like
import subprocess
OLDN = os.path.join(O, 'older_numbers')
os.makedirs(OLDN, exist_ok=True)
subprocess.run([sys.executable, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'check_numbers.py'), OLD, OLDN], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
def numrows(d):
    out = collections.Counter()
    for r in tsv(d, 'numbers.tsv'):
        what = re.sub(r' \[\d+\]$', '', re.sub(r'\.\.\..*?\.\.\.', '...', r['what']))
        place = re.sub(r',? ?lines? \d+(?: ?(?:to|-) ?\d+)?', '', r['place'])
        out[(r['file'], place, what, r['printed'], r['mine'], r['verdict'])] += 1
    return out
na_, nb_ = numrows(OLDN), numrows(O)
vc = collections.Counter(r['verdict'] for r in tsv(O, 'numbers.tsv')); vo = collections.Counter(r['verdict'] for r in tsv(OLDN, 'numbers.tsv'))
rec('numbers.tsv of the older build, run again today: rows; agree; differ; no source; not found; not handled', '%d; %d; %d; %d; %d; %d' % (sum(vo.values()), vo['agree'], vo['differ'], vo['no source'], vo['not found'], vo['not handled']))
test('numbers.tsv of this build: rows; agree; differ; no source; not found; not handled', '%d; %d; %d; %d; %d; %d' % (sum(vc.values()), vc['agree'], vc['differ'], vc['no source'], vc['not found'], vc['not handled']),
     '%d; %d; 0; %d; 0; 0' % (sum(vc.values()), vc['agree'], vc['no source']), 'no number differs from mine, no sentence of mine is missing, no numeral is left unread')
g_, c_ = na_ - nb_, nb_ - na_
NR = []
for k in sorted(g_.elements()):
    NR.append(('gone',) + k)
for k in sorted(c_.elements()):
    NR.append(('new',) + k)
with open(os.path.join(O, 'snd27_numbers.tsv'), 'w', encoding='utf-8') as fh:
    fh.write('side\tfile\tplace\twhat\tprinted\tmine\tverdict\n')
    for r in NR:
        fh.write('\t'.join(cl(x) for x in r) + '\n')
rec('numbers.tsv, the line numbers set aside: rows of the older build that are gone; rows that are new (all in snd27_numbers.tsv)', '%d; %d' % (sum(g_.values()), sum(c_.values())),
    'gone: ' + ' || '.join('%s %s: %s, printed %s' % (k[1], k[2], k[3], k[4]) for k in NR if k[0] == 'gone')[:900])
test('number rows that stand in both builds, the line numbers set aside; rows of the older build in all', '%d; %d' % (sum((na_ & nb_).values()), sum(na_.values())), '%d; %d' % (sum(na_.values()) - sum(g_.values()), sum(na_.values())), '')
# a row that is gone is a sentence the ruling took out or reworded: its number must not have been one of the totals
TOT = set(['57120', '57,120', '14280', '14,280', '71400', '71,400', '71500', '71,500', '106640', '106,640', '26660', '26,660', '133300', '133,300', '133500', '133,500',
           '117000', '117,000', '29250', '29,250', '146250', '146,250', '146500', '146,500', '92500', '92,500', '158000', '158,000', '176000', '176,000', '29500', '29,500', '59000', '59,000', '2560', '2,560'])
gt = [k for k in g_.elements() if k[3] in TOT and sum(1 for q in nb_.elements() if q[0] == k[0] and q[1] == k[1] and q[3] == k[3]) < sum(1 for q in na_.elements() if q[0] == k[0] and q[1] == k[1] and q[3] == k[3])]
test('rows gone that held a total of the budget and are not printed as often in the same place of this build', len(gt), 0, ' || '.join('%s %s: %s, printed %s' % (k[0], k[1], k[2], k[3]) for k in gt)[:500])
tot_a = collections.Counter((k[0], k[3]) for k in na_.elements() if k[3] in TOT and k[5] == 'agree'); tot_b = collections.Counter((k[0], k[3]) for k in nb_.elements() if k[3] in TOT and k[5] == 'agree')
test('the totals of the budget (%d figures such as 71,500, 133,500, 146,500, 92,500, 158,000, 176,000, 29,500, 2,560): rows that print one and agree with my own run, older build; this build; equal figure by figure and file by file' % (len(TOT) // 2),
     '%d; %d; %s' % (sum(tot_a.values()), sum(tot_b.values()), tot_a == tot_b), '%d; %d; True' % (sum(tot_a.values()), sum(tot_a.values())), 'totals as before')
badnew = [k for k in c_.elements() if k[5] not in ('agree', 'no source')]
test('new number rows; of them agree; no source; any other verdict', '%d; %d; %d; %d' % (sum(c_.values()), sum(1 for k in c_.elements() if k[5] == 'agree'), sum(1 for k in c_.elements() if k[5] == 'no source'), len(badnew)),
     '%d; %d; %d; 0' % (sum(c_.values()), sum(1 for k in c_.elements() if k[5] == 'agree'), sum(1 for k in c_.elements() if k[5] == 'no source')), '')
# ---- BUDGET.txt, COUNTS.txt
for f in ('BUDGET.txt', 'COUNTS.txt'):
    if f in same:
        test('%s: byte for byte the older build' % f, True, True)
        continue
    test('%s: byte for byte the older build' % f, False, True)
    xa, xb = lines(OLD, f), lines(F, f)
    o2 = [o for o in difflib.SequenceMatcher(None, xa, xb, autojunk=False).get_opcodes() if o[0] != 'equal']
    gn, cn = collections.Counter(), collections.Counter()
    rows_moved = 0
    for t, i1, i2, j1, j2 in o2:
        A_, B_ = ' '.join(s.strip() for s in xa[i1:i2]), ' '.join(s.strip() for s in xb[j1:j2])
        sa, sb = sents(A_), sents(B_)
        gone = [s for s in sa if s not in sb]; come = [s for s in sb if s not in sa]
        na, nb = collections.Counter(NUM.findall(' '.join(gone))), collections.Counter(NUM.findall(' '.join(come)))
        gn += na - nb; cn += nb - na
        rows_moved += sum(1 for s in xa[i1:i2] + xb[j1:j2] if re.search(r'\s{2,}\d[\d,]*\s{2,}\d[\d,]*\s*', s) or re.match(r'^\s+\S.*\s{3,}\d[\d,.]*\s*$', s))
        D.append((f, 'older lines %d to %d; this build lines %d to %d' % (i1 + 1, i2, j1 + 1, j2), ' | '.join(gone), ' | '.join(come),
                  'numbers gone: %s; numbers new: %s' % (' '.join(sorted((na - nb).elements())) or 'none', ' '.join(sorted((nb - na).elements())) or 'none')))
    rec('%s: places that differ; lines older, this build; numerals gone; numerals new' % f, '%d; %d, %d; %d; %d' % (len(o2), len(xa) - 1, len(xb) - 1, sum(gn.values()), sum(cn.values())),
        'gone: %s || new: %s' % (' '.join(sorted(gn.elements()))[:200] or 'none', ' '.join(sorted(cn.elements()))[:300] or 'none'))
    test('%s: lines that hold a row of a table of numbers (columns of figures) among the lines that went or came' % f, rows_moved, 0)
# ---- the places of ruling SND-23 (cut.py, part 9 of BUDGET.txt, section 10.2 of SOUND.md) must stand as in the older build
test('cut.py: byte for byte the older build', 'cut.py' in same, True, 'ruling SND-23 was tested on the older build (snd23_check.tsv, made on it); cut.py is run again in a copy by check_cut.py')
def part9(d):
    x = lines(d, 'BUDGET.txt'); out = []; on = False
    for l in x:
        m = re.match(r'^(\d+[a-z]?)\. ', l)
        if m:
            on = m.group(1) == '9'
        if on:
            out.append(l)
    return out
p9a, p9b = part9(OLD), part9(F)
test('BUDGET.txt part 9 (the order of spending): lines; letter for letter the older build', '%d; %s' % (len(p9b), p9a == p9b), '%d; True' % len(p9a), 'ruling SND-23 mended this part; no later ruling moves it')
_sa, _sb = sections.sections(a), sections.sections(b)
s102a = [l for n, l in sections.sec_lines(a, _sa, '10.2')]; s102b = [l for n, l in sections.sec_lines(b, _sb, '10.2')]
test('SOUND.md section 10.2: lines; letter for letter the older build', '%d; %s' % (len(s102b), s102a == s102b), '%d; True' % len(s102a), 'ruling SND-23 mended two lines of 10.2 (2462 and 2463 of the older build)')
# ---- his words
wd = tsv(O, 'words.tsv'); wo = tsv(OLDO, 'words.tsv')
bad = [r for r in wd if r['verdict'] != 'his, word for word' and r['verdict'] != 'quotation marks inside code marks']
test('words.tsv: passages in quotation marks in SOUND.md; his word for word; not word for word or not found', '%d; %d; %d' % (len(wd), sum(1 for r in wd if r['verdict'] == 'his, word for word'), len(bad)),
     '%d; %d; 0' % (len(wd), len(wd) - sum(1 for r in wd if r['verdict'] == 'quotation marks inside code marks')), ' || '.join('line %s: %s: %s' % (r['line'], r['verdict'], r['passage_first_300'][:120]) for r in bad)[:700])
old_q = collections.Counter(r['passage_first_300'] for r in wo)
newq = [r for r in wd if old_q[r['passage_first_300']] == 0]
rec('passages in quotation marks that the older build did not have', len(newq), ' || '.join('line %s (section %s), %s characters, %s, found in %s line %s (%s), %s' % (
    r['line'], r['section'], r['characters'], r['verdict'], r['found_in'], r['found_line'], r['heading_there'][:60], r['day_check']) for r in newq)[:1400])
test('passages in quotation marks: in the older build; in this build; new ones', '%d; %d; %d' % (len(wo), len(wd), len(newq)), '%d; %d; 0' % (len(wo), len(wo)), 'rulings SND-26 and SND-27 bring words of the Music Plan (code marks), none of his')
# the words in code marks that are new: where each stands
pw = tsv(O, 'plan_words.tsv'); po = tsv(OLDO, 'plan_words.tsv')
old_p = collections.Counter(r['passage_first_300'] for r in po)
newp = []
for r in pw:
    if old_p[r['passage_first_300']] > 0:
        old_p[r['passage_first_300']] -= 1
    else:
        newp.append(r)
BADV = ('not found', 'another line', 'not letter for letter')
badp = [r for r in newp if any(x in r['verdict'] for x in BADV)]
test('passages in code marks of three words or more that the older build did not have; of them words of MUSIC-PLAN.md; not found where the line says', '%d; %d; %d' % (len(newp), sum(1 for r in newp if 'MUSIC-PLAN.md' in r['verdict']), len(badp)),
     '%d; %d; 0' % (len(newp), sum(1 for r in newp if 'MUSIC-PLAN.md' in r['verdict'])), ' || '.join('line %s: %s: %s (%s)' % (r['line'], r['verdict'], r['passage_first_300'][:90], r['found_at'][:60]) for r in newp)[:2400])
# every passage in code marks of the new and reworded lines, short ones too, that names no file: does it stand in MUSIC-PLAN.md letter for letter
mpl = open(MP, encoding='utf-8').read() if os.path.isfile(MP) else ''
short = []
for n in changed_new:
    for m in re.finditer(r'`([^`]+)`', b[n - 1]):
        t = m.group(1)
        if re.search(r'\.(md|tsv|txt|json|py)$|/$', t) or re.match(r'^[a-z]+\.[A-Za-z.]+$', t) or t in ('must', 'should', 'could'):
            continue
        short.append((n, t, t in mpl))
oldticks = collections.Counter(t for x in a for t in re.findall(r'`([^`]+)`', x))
fresh = [(n, t, ok) for n, t, ok in short if oldticks[t] == 0]
rec('passages in code marks on the new and reworded lines that are no file name and were in no line of the older build: how many; of them letter for letter in MUSIC-PLAN.md; not in it',
    '%d; %d; %d' % (len(fresh), sum(1 for x in fresh if x[2]), sum(1 for x in fresh if not x[2])), 'not in MUSIC-PLAN.md: ' + (' || '.join('line %d: %s' % (n, t[:80]) for n, t, ok in fresh if not ok)[:900] or 'none'))
# the path cited
cite = [i + 1 for i, x in enumerate(b) if 'research/round7/lead/mail/p196/HIS-DEC2-AFTERNOON.txt' in x]
rec('SOUND.md: lines that cite research/round7/lead/mail/p196/HIS-DEC2-AFTERNOON.txt', len(cite), 'lines ' + ', '.join(map(str, cite[:12])))
with open(os.path.join(O, 'snd27_check.tsv'), 'w', encoding='utf-8') as fh:
    fh.write('test\tfound\texpected\tverdict\tnote\n')
    for t in T: fh.write('\t'.join(cl(x) for x in t) + '\n')
with open(os.path.join(O, 'snd27_diff.tsv'), 'w', encoding='utf-8') as fh:
    fh.write('file\tplace\tgone\tnew\tnote\n')
    for t in D: fh.write('\t'.join(cl(x) for x in t) + '\n')
c = lambda v: sum(1 for t in T if t[3] == v)
print('tests: %d; agree %d; differ %d; for the record %d; rows of snd27_diff.tsv: %d' % (len(T), c('agree'), c('differ'), c('for the record'), len(D)))
for t in T:
    print('%s | %s | found %s | expected %s | %s' % (t[3], t[0][:230], t[1][:200], t[2][:100], t[4][:700]))
