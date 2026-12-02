#!/usr/bin/env python3
"""check_snd25.py <folder> <outdir> <older folder> <older outdir>: the difference pass that ruling SND-25 of Project Planner
(Dec 2, 2026, 2:19 PM MT) asks of the numbers checker: which files differ from the build before; that no number row and no
table row changed; that the quotes of A and B are exact against HIS-DEC2-AFTERNOON.txt. A build of words only.
Run after check_numbers.py and check_words.py have written numbers.tsv and words.tsv into <outdir>.
Writes snd25_check.tsv (the tests), snd25_diff.tsv (every line of SOUND.md, BUDGET.txt and COUNTS.txt that went or came) and
snd25_numbers.tsv (the number rows that are gone or new); it runs check_numbers.py on the older folder into <outdir>/older_numbers/.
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
test('cues.tsv, ORDER.tsv, music.tsv: byte for byte the older build', all(f in same for f in ('cues.tsv', 'ORDER.tsv', 'music.tsv')), True, 'ruling SND-25: no row of cues.tsv, ORDER.tsv or music.tsv changes')
test('files that differ and are neither SOUND.md nor BUDGET.txt', ', '.join(f for f in diff if f not in ('SOUND.md', 'BUDGET.txt')) or 'none', 'none',
     'ruling SND-25, HOW: if a check or a list changes besides SOUND.md and BUDGET.txt the writer says which and why')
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
# the writer's own list of the lines, by letter (STATED: the writer's mail to me and to Project Planner, Dec 2, 2026, 2:25 PM MT)
WRITER = dict(A=[19, 33, 45, 2436],
              B=[23, 34, 42, 44, 49, 190, 1640, 1646, 1650, 1651, 2360, 2369, 2370, 2371, 2373, 2394, 2421, 2425, 2437],
              C=[1641, 1642, 1643, 1644], D=[188], E=[2539, 2540])
wl = sorted(n for v in WRITER.values() for n in v)
if sha(os.path.join(F, 'SOUND.md')).startswith('12106fc5'):
    test('SOUND.md: lines that are new or reworded, by my difference; lines the writer names in its mail; named and not found; found and not named',
         '%d; %d; %s; %s' % (len(changed_new), len(wl), ' '.join(map(str, sorted(set(wl) - set(changed_new)))) or 'none', ' '.join(map(str, sorted(set(changed_new) - set(wl)))) or 'none'),
         '%d; %d; none; none' % (len(wl), len(wl)), 'STATED by the writer, 2:25 PM MT: 25 lines mended in place, 5 added (C: 1641 to 1644; D: 188), 0 removed')
    test('SOUND.md: lines added; lines removed; lines mended in place', '%d; %d; %d' % (added, removed, len(changed_new) - added), '5; 0; 25', 'STATED by the writer, 2:25 PM MT')
    bysec = {}
    for L_, v in sorted(WRITER.items()):
        bysec[L_] = sorted(set(sec_of(n) for n in v), key=lambda k: [float(x) for x in k.split('.')])
    rec('the sections of the lines of each letter', '; '.join('%s: %s' % (k, ', '.join(v)) for k, v in sorted(bysec.items())),
        'ruling SND-25: A sections 2, 3 and 10.1 or 10.2; B sections 2, 3, 7, 9.4, 11.3 and any other place; C section 7; D 5.6; E 11.3')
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
test('SOUND.md: table rows (lines that begin with a bar); rows of the older build that no longer stand letter for letter; rows that are new',
     '%d; %d; %d' % (sum(tb.values()), sum((ta - tb).values()), sum((tb - ta).values())), '%d; 0; 0' % sum(ta.values()),
     ('gone: ' + ' || '.join(x[:160] for x in (ta - tb))[:500] + ' ## new: ' + ' || '.join(x[:160] for x in (tb - ta))[:500]) if ta != tb else 'ruling SND-25: no table row changed')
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
with open(os.path.join(O, 'snd25_numbers.tsv'), 'w', encoding='utf-8') as fh:
    fh.write('side\tfile\tplace\twhat\tprinted\tmine\tverdict\n')
    for r in NR:
        fh.write('\t'.join(cl(x) for x in r) + '\n')
rec('numbers.tsv, the line numbers set aside: rows of the older build that are gone; rows that are new (all in snd25_numbers.tsv)', '%d; %d' % (sum(g_.values()), sum(c_.values())),
    'gone: ' + ' || '.join('%s %s: %s, printed %s' % (k[1], k[2], k[3], k[4]) for k in NR if k[0] == 'gone')[:900])
test('number rows that stand in both builds, the line numbers set aside; rows of the older build in all', '%d; %d' % (sum((na_ & nb_).values()), sum(na_.values())), '%d; %d' % (sum(na_.values()) - sum(g_.values()), sum(na_.values())), '')
# a row that is gone is a sentence the ruling took out or reworded: its number must not have been one of the totals
TOT = set(['57120', '57,120', '14280', '14,280', '71400', '71,400', '71500', '71,500', '106640', '106,640', '26660', '26,660', '133300', '133,300', '133500', '133,500',
           '117000', '117,000', '29250', '29,250', '146250', '146,250', '146500', '146,500', '92500', '92,500', '158000', '158,000', '176000', '176,000', '29500', '29,500', '59000', '59,000', '2560', '2,560'])
gt = [k for k in g_.elements() if k[3] in TOT and sum(1 for q in nb_.elements() if q[0] == k[0] and q[1] == k[1] and q[3] == k[3]) < sum(1 for q in na_.elements() if q[0] == k[0] and q[1] == k[1] and q[3] == k[3])]
test('rows gone that held a total of the budget and are not printed as often in the same place of this build', len(gt), 0, ' || '.join('%s %s: %s, printed %s' % (k[0], k[1], k[2], k[3]) for k in gt)[:500])
badnew = [k for k in c_.elements() if k[5] not in ('agree', 'no source')]
test('new number rows; of them agree; no source; any other verdict', '%d; %d; %d; %d' % (sum(c_.values()), sum(1 for k in c_.elements() if k[5] == 'agree'), sum(1 for k in c_.elements() if k[5] == 'no source'), len(badnew)),
     '%d; %d; %d; 0' % (sum(c_.values()), sum(1 for k in c_.elements() if k[5] == 'agree'), sum(1 for k in c_.elements() if k[5] == 'no source')), '')
# ---- BUDGET.txt, COUNTS.txt
for f in ('BUDGET.txt', 'COUNTS.txt'):
    if f in same:
        rec('%s: byte for byte the older build' % f, True)
        continue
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
test('BUDGET.txt part 9 (the order of spending): lines; letter for letter the older build', '%d; %s' % (len(p9b), p9a == p9b), '%d; True' % len(p9a), 'ruling SND-23 mended this part; SND-25 moves no number')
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
aft = [r for r in wd if r['found_in'] == os.path.basename(AFTERNOON)]
test('passages found in HIS-DEC2-AFTERNOON.txt: how many; word for word; with the day and the time of their message beside them in SOUND.md',
     '%d; %d; %d' % (len(aft), sum(1 for r in aft if r['verdict'] == 'his, word for word'), sum(1 for r in aft if r['day_check'] == 'day agrees; time agrees')), '%d; %d; %d' % (len(aft), len(aft), len(aft)),
     ' || '.join('line %s: message of %s; SOUND.md says %s; %s' % (r['line'], r['heading_there'][:50], r['day_and_time_in_SOUND_md'], r['day_check']) for r in aft)[:900])
# which messages: A = message 2 (2:00 PM), B = message 3 (2:03 PM) and the second paragraph of message 5 (2:07 PM)
src = open(AFTERNOON, encoding='utf-8').read().split('\n') if os.path.isfile(AFTERNOON) else []
def msg_of(line_no):
    h = ''
    for x in src[:int(line_no)]:
        m = re.match(r'^(\d+)\. ', x)
        if m:
            h = m.group(1)
    return h
got = collections.Counter(msg_of(r['found_line']) for r in aft)
test('the quotes of A and B: at least one passage from message 2; from message 3; from message 5; from any other message', '%s; %s; %s; %d' % (got['2'] >= 1, got['3'] >= 1, got['5'] >= 1, sum(v for k, v in got.items() if k not in ('2', '3', '5'))), 'True; True; True; 0',
     'ruling SND-25: A, message 2, its last sentence; B, message 3 and the second paragraph of message 5')
rec('the quotes of A and B: passages from message 2; from message 3; from message 5', '%d; %d; %d' % (got['2'], got['3'], got['5']),
    ' || '.join('message %s: line %s (section %s), %s characters' % (msg_of(r['found_line']), r['line'], r['section'], r['characters']) for r in sorted(aft, key=lambda r: (msg_of(r['found_line']), int(r['line'])))))
m5 = [r for r in aft if msg_of(r['found_line']) == '5']
if m5:
    p2 = [x for x in src if x.startswith('"Again, the music will be supplied by me')]
    rec('message 5, its second paragraph: characters; quoted whole on the lines', len(p2[0].strip().strip('"')) if p2 else 0, ', '.join(r['line'] for r in m5 if p2 and int(r['characters']) == len(p2[0].strip().strip('"'))) or 'none')
    test('every quote from message 5 stands inside its second paragraph', bool(p2) and all(r['passage_first_300'] in p2[0][:400] or p2[0].strip('"').startswith(r['passage_first_300'][:200]) for r in m5), True, ' || '.join(r['passage_first_300'][:120] for r in m5))
m2 = [r for r in aft if msg_of(r['found_line']) == '2']
if m2:
    full = next((x for x in src if x.startswith('"Document is a bit too comprehensive')), '')
    last = full.strip().strip('"').split('? ')[-1]
    rec('the quote from message 2: its characters; the last sentence of the message is inside it; it is the last sentence alone', '%s; %s; %s' % (m2[0]['characters'], last[:250] in m2[0]['passage_first_300'] or m2[0]['passage_first_300'] in last, m2[0]['passage_first_300'] == last[:300]), m2[0]['passage_first_300'][:300])
# the path cited
cite = [i + 1 for i, x in enumerate(b) if 'research/round7/lead/mail/p196/HIS-DEC2-AFTERNOON.txt' in x]
rec('SOUND.md: lines that cite research/round7/lead/mail/p196/HIS-DEC2-AFTERNOON.txt', len(cite), 'lines ' + ', '.join(map(str, cite[:12])))
with open(os.path.join(O, 'snd25_check.tsv'), 'w', encoding='utf-8') as fh:
    fh.write('test\tfound\texpected\tverdict\tnote\n')
    for t in T: fh.write('\t'.join(cl(x) for x in t) + '\n')
with open(os.path.join(O, 'snd25_diff.tsv'), 'w', encoding='utf-8') as fh:
    fh.write('file\tplace\tgone\tnew\tnote\n')
    for t in D: fh.write('\t'.join(cl(x) for x in t) + '\n')
c = lambda v: sum(1 for t in T if t[3] == v)
print('tests: %d; agree %d; differ %d; for the record %d; rows of snd25_diff.tsv: %d' % (len(T), c('agree'), c('differ'), c('for the record'), len(D)))
for t in T:
    print('%s | %s | found %s | expected %s | %s' % (t[3], t[0][:230], t[1][:200], t[2][:100], t[4][:700]))
