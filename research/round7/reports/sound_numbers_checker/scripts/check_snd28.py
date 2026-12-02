#!/usr/bin/env python3
"""check_snd28.py <folder> <outdir> <older folder> <older outdir>: the difference pass that Project Planner asks of the numbers
checker in ruling SND-28 (Dec 2, 2026, 2:59 PM MT): the build 40c6e211 (rulings SND-26 and SND-27) against the build made by SND-28:
faults, lines changed, lists byte-equal or not, totals as before or not.
SND-28, for house rule 16 (kit/shared/HOUSE-RULES.md): in section 7 the bullet `STATED for the caution: Brotato shipped on six stock tracks`
(line 1672 of 40c6e211) goes whole; the bullet on the store film (line 1677) keeps its first half and loses the clause that begins
`and Apple asks for marketing rights to its music`, with the words it quotes; one short sentence may follow (PROPOSAL of Project Planner).
The row of Brotato in 4.2 (line 97), lines 124 to 126 and 9.4 stay. No list, no script result and no figure changes.
Run after check_numbers.py, check_words.py, check_planwords.py and check_pages.py have written their lists into <outdir>.
Writes snd28_check.tsv, snd28_diff.tsv, snd28_numbers.tsv and snd28_licence_lines.tsv; it runs check_numbers.py on the older folder
into <outdir>/older_numbers/. It runs nothing of the writer's."""
import csv, difflib, hashlib, os, re, sys, collections, subprocess
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import sections
F, O, OLD, OLDO = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4]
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
a, b = lines(OLD, 'SOUND.md'), lines(F, 'SOUND.md')
rec('sha256 of SOUND.md: this copy; the older copy (first 8)', sha(os.path.join(F, 'SOUND.md')) + '; ' + sha(os.path.join(OLD, 'SOUND.md'))[:8],
    'bytes %d; lines %d; older bytes %d; older lines %d' % (os.path.getsize(os.path.join(F, 'SOUND.md')), len(b) - 1, os.path.getsize(os.path.join(OLD, 'SOUND.md')), len(a) - 1))
rec('files of my two copies: byte for byte the same; not the same', '%d; %d' % (len(same), len(diff)), 'same: %s | not the same: %s' % (', '.join(same), ', '.join(diff) or 'none'))
LISTS = ('cues.tsv', 'ORDER.tsv', 'music.tsv', 'coverage.tsv', 'BUDGET.txt', 'COUNTS.txt', 'budget.json', 'SECOND-CUT.tsv', 'SETS.tsv', 'rates.json', 'cut.py', 'MUSIC-PLAN.md')
test('the lists, the results of the scripts and the Music Plan (%s): how many; byte for byte the older build' % ', '.join(LISTS), '%d; %d' % (len(LISTS), sum(1 for f in LISTS if f in same)), '%d; %d' % (len(LISTS), len(LISTS)),
     'ruling SND-28: no list, no script result and no figure changes' + ('' if all(f in same for f in LISTS) else '; not equal: ' + ', '.join(f for f in LISTS if f not in same)))
test('files that differ and are not SOUND.md', ', '.join(f for f in diff if f != 'SOUND.md') or 'none', 'none', '')
MP = os.path.join(F, 'MUSIC-PLAN.md')
test('MUSIC-PLAN.md of my copy: sha256', sha(MP) if os.path.isfile(MP) else 'no such file', 'faf22cb3b3ab24c64c31593a1a66f61b5a1609f1f0877ea20266f955d5ed968d', 'the Music Plan as he got it (ruling SND-26)')
# ---- SOUND.md, line by line
secs_a, secs_b = sections.sections(a), sections.sections(b)
def sec_of(secs, n):
    k_ = ''
    for k, t, i, j in secs:
        if i <= n <= j:
            k_ = k
    return k_
ops = [o for o in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes() if o[0] != 'equal']
removed_old = [i + 1 for t, i1, i2, j1, j2 in ops if t == 'delete' for i in range(i1, i2)]
added_new = [j + 1 for t, i1, i2, j1, j2 in ops if t == 'insert' for j in range(j1, j2)]
repl = [(i1 + 1, i2, j1 + 1, j2) for t, i1, i2, j1, j2 in ops if t == 'replace']
mended = [(i1 + k, j1 + k) for i1, i2, j1, j2 in repl if i2 - i1 + 1 == j2 - j1 + 1 for k in range(i2 - i1 + 1)]
odd = [(i1, i2, j1, j2) for i1, i2, j1, j2 in repl if i2 - i1 != j2 - j1]
test('SOUND.md: lines removed whole; lines added; lines mended in place; places where a run of lines was replaced by a run of another length',
     '%d; %d; %d; %d' % (len(removed_old), len(added_new), len(mended), len(odd)), '1; 0; 1; 0',
     'removed: older line %s | mended: %s | lines of the older build %d, of this build %d' % (', '.join(map(str, removed_old)) or 'none', '; '.join('older %d now %d' % m for m in mended) or 'none', len(a) - 1, len(b) - 1))
BROT = '- STATED for the caution: Brotato shipped on six stock tracks'
test('the line removed: its number in the older build; it begins with the words the ruling gives; section', '; '.join('%d; %s; %s' % (n, a[n - 1].startswith(BROT), sec_of(secs_a, n)) for n in removed_old) or 'none', '1672; True; 7',
     'ruling SND-28 point 1. The line as it stood: ' + ' || '.join(a[n - 1][:300] for n in removed_old))
test('the words `for the caution` and `Brotato shipped on six stock tracks` in this build: lines that hold either', len([1 for x in b if 'for the caution' in x or 'Brotato shipped on six stock tracks' in x]), 0, '')
# the mended line
CLAUSE = 'and Apple asks for marketing rights to its music'; QUOTE = 'ensure you have the appropriate licensing rights for your marketing use in all territories.'
KEEP_FROM = 'both stores play the preview film muted by default'; KEEP_TO = 'https://support.google.com/googleplay/android-developer/answer/9866151))'
if len(mended) == 1:
    io, jn = mended[0]; xo, xn = a[io - 1], b[jn - 1]
    test('the line mended: its number in the older build; section', '%d; %s' % (io, sec_of(secs_a, io)), '1677; 7', 'ruling SND-28 point 2; now line %d' % jn)
    ko = xo[xo.find(KEEP_FROM):xo.find(KEEP_TO) + len(KEEP_TO)] if KEEP_FROM in xo and KEEP_TO in xo else 'OLDER HALF NOT FOUND'
    kn = xn[xn.find(KEEP_FROM):xn.find(KEEP_TO) + len(KEEP_TO)] if KEEP_FROM in xn and KEEP_TO in xn else 'NEW HALF NOT FOUND'
    test('the line mended: the kept half, from `both stores play the preview film muted by default` to the Google Play link and its closing bracket: letter for letter the older line; characters', '%s; %d' % (ko == kn, len(kn)), 'True; %d' % len(ko), '')
    tail = xn[xn.find(KEEP_TO) + len(KEEP_TO):] if KEEP_TO in xn else xn
    ALLOWED_TAILS = ('.', '. So the store film has to read with the sound off (PROPOSAL of Project Planner).')
    test('the line mended: what stands after the Google Play link and its closing bracket is a full stop, or a full stop and the one sentence the ruling allows', tail in ALLOWED_TAILS or bool(re.match(r'^\. [A-Z][^.]*sound off[^.]*\(PROPOSAL of Project Planner\)\.$|^\. [A-Z][^.]*sound off[^.]*\.? ?\(PROPOSAL of Project Planner\)\.?$', tail)), True, 'the tail as it stands: ' + tail[:300])
    ho, hn = xo[:xo.find(KEEP_FROM)] if KEEP_FROM in xo else '', xn[:xn.find(KEEP_FROM)] if KEEP_FROM in xn else ''
    rows_o, rows_n = re.findall(r'\bW\d+\b', ho), re.findall(r'\bW\d+\b', hn)
    rec('the line mended: the head before the kept half: letter for letter the older line; rows of the reader named, older; this build', '%s; %s; %s' % (ho == hn, ' '.join(rows_o), ' '.join(rows_n)), 'the head as it stands: ' + hn[:300])
    # the rows of the reader that the kept half rests on
    NOTES = '/home/user/workspace/dk_decisions/round7/store_sound_reader/NOTES.md'
    nl = open(NOTES, encoding='utf-8').read().split('\n') if os.path.isfile(NOTES) else []
    need = {}
    for q_ in re.findall(r'`([^`]+)`', kn):
        need[q_] = [m.group(1) for x in nl for m in [re.match(r'^\| *(W\d+) *\|', x)] if m and q_ in x]
    want = sorted(set(r for v in need.values() for r in v))
    test('the line mended: the rows of `store_sound_reader/NOTES.md` that hold the words in code marks of the kept half; the rows the line names', '%s; %s' % (' '.join(want), ' '.join(sorted(set(rows_n)))), '%s; %s' % (' '.join(want), ' '.join(want)),
         ' || '.join('%s: row %s' % (k[:70], ' '.join(v) or 'NOT FOUND') for k, v in need.items()))
else:
    test('one line is mended in place', len(mended), 1, '')
test('this build: lines that hold the clause `%s`; lines that hold the words `%s`' % (CLAUSE, QUOTE[:50]), '%d; %d' % (sum(1 for x in b if CLAUSE in x), sum(1 for x in b if QUOTE[:50] in x)), '0; 0',
     'the older build: %d; %d' % (sum(1 for x in a if CLAUSE in x), sum(1 for x in a if QUOTE[:50] in x)))
changed_secs = sorted(set([sec_of(secs_a, n) for n in removed_old] + [sec_of(secs_b, n) for n in added_new] + [sec_of(secs_b, j) for i, j in mended] + [sec_of(secs_b, j1) for i1, i2, j1, j2 in odd]))
test('SOUND.md: sections that hold a line removed, added or mended', ', '.join(changed_secs) or 'none', '7', 'ruling SND-28: one last mend in section 7')
# what the ruling says stays
def secl(x, secs, k):
    return [l for n, l in sections.sec_lines(x, secs, k)]
for k, why in (('4.2', 'the row of Brotato in the table of 4.2 stays: the record of what a competitor did'), ('9.4', 'the generated line, a record'), ('10.2', 'ruling SND-23 mended two lines of 10.2; no later ruling moves it')):
    sa_, sb_ = secl(a, secs_a, k), secl(b, secs_b, k)
    test('SOUND.md section %s: lines; letter for letter the older build' % k, '%d; %s' % (len(sb_), sa_ == sb_), '%d; True' % len(sa_), why)
test('SOUND.md lines 97 and 124 to 126: letter for letter the older build, at the same line numbers', all(a[n - 1] == b[n - 1] for n in (97, 124, 125, 126)), True,
     'line 97 begins: %s | line 124 begins: %s' % (b[96][:60], b[123][:80]))
test('SOUND.md line 97 is the row of Brotato in the table of 4.2: begins with a bar and names Brotato; its section', '%s; %s' % (b[96].startswith('|') and 'Brotato' in b[96], sec_of(secs_b, 97)), 'True; 4.2', '')
# his words of 2:03 PM, which section 7 quotes
for t, i1, i2, j1, j2 in ops:
    sent = lambda x: [s.strip() for s in re.split(r'(?<=[.;:])\s+', x) if s.strip()]
    sa_, sb_ = sent(' '.join(a[i1:i2])), sent(' '.join(b[j1:j2]))
    gone = [s for s in sa_ if s not in sb_]; come = [s for s in sb_ if s not in sa_]
    na, nb = collections.Counter(NUM.findall(' '.join(gone))), collections.Counter(NUM.findall(' '.join(come)))
    D.append(('SOUND.md', 'older lines %d to %d; this build lines %d to %d (section %s)' % (i1 + 1, i2, j1 + 1, j2, sec_of(secs_a, i1 + 1)), ' | '.join(gone), ' | '.join(come),
              'numbers gone: %s; numbers new: %s' % (' '.join(sorted((na - nb).elements())) or 'none', ' '.join(sorted((nb - na).elements())) or 'none')))
# table rows, headings
ta, tb = collections.Counter(x for x in a if x.startswith('|')), collections.Counter(x for x in b if x.startswith('|'))
test('SOUND.md: table rows (lines that begin with a bar); rows of the older build that no longer stand letter for letter; rows that are new', '%d; %d; %d' % (sum(tb.values()), sum((ta - tb).values()), sum((tb - ta).values())), '%d; 0; 0' % sum(ta.values()), '')
ha, hb = [x for x in a if x.startswith('#')], [x for x in b if x.startswith('#')]
test('SOUND.md: headings; equal to the older build in words and order', '%d; %s' % (len(hb), ha == hb), '%d; True' % len(ha), '')
# ---- references that the removed line leaves hanging: a line that points at the caution or at the claims of streamers in section 7
hang = [i + 1 for i, x in enumerate(b) if re.search(r'caution', x, re.I)]
rec('this build: lines that hold the word caution', len(hang), 'lines ' + (', '.join(map(str, hang)) or 'none'))
# ---- point 3 of the ruling, read by my own search: lines outside 4.2 and 9.4 that hold a word of licence, rights, claim, royalty or copyright
LIC = re.compile(r'licen[cs]|\brights?\b|\bclaims?\b|royalt|copyright|cleared for|allowed for', re.I)
LL = []
for i, x in enumerate(b, 1):
    k = sec_of(secs_b, i)
    if k in ('4.2', '9.4') or not LIC.search(x):
        continue
    for m in LIC.finditer(x):
        LL.append((i, k, m.group(0), cl(x[max(0, m.start() - 110):m.end() + 130])))
with open(os.path.join(O, 'snd28_licence_lines.tsv'), 'w', encoding='utf-8') as fh:
    fh.write('line\tsection\tword\twords_around\n')
    for r in LL:
        fh.write('\t'.join(cl(v) for v in r) + '\n')
by = collections.Counter(k for i, k, w_, c_ in LL)
rec('this build, outside 4.2 and 9.4: places that hold a word of licence, rights, claim, royalty, copyright, cleared for or allowed for (all in snd28_licence_lines.tsv); lines', '%d; %d' % (len(LL), len(set(i for i, k, w_, c_ in LL))),
    'by section: ' + '; '.join('%s: %d' % kv for kv in sorted(by.items(), key=lambda kv: [float(v) for v in kv[0].split('.')] if kv[0] else [0])))
s7 = [(i, w_, c_) for i, k, w_, c_ in LL if k in ('7', '5.6', '5.8')]
rec('of them in the sections on the music he supplies (5.6, 5.8, 7): places; lines', '%d; %s' % (len(s7), ', '.join(map(str, sorted(set(i for i, w_, c_ in s7)))) or 'none'), ' || '.join('line %d: ...%s...' % (i, c_[:240]) for i, w_, c_ in s7)[:2400])
# ---- number rows: the older build is run again with the script as it stands today
OLDN = os.path.join(O, 'older_numbers')
os.makedirs(OLDN, exist_ok=True)
subprocess.run([sys.executable, os.path.join(HERE, 'check_numbers.py'), OLD, OLDN], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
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
NR = [('gone',) + k for k in sorted(g_.elements())] + [('new',) + k for k in sorted(c_.elements())]
with open(os.path.join(O, 'snd28_numbers.tsv'), 'w', encoding='utf-8') as fh:
    fh.write('side\tfile\tplace\twhat\tprinted\tmine\tverdict\n')
    for r in NR:
        fh.write('\t'.join(cl(x) for x in r) + '\n')
rec('numbers.tsv, the line numbers set aside: rows of the older build that are gone; rows that are new (all in snd28_numbers.tsv)', '%d; %d' % (sum(g_.values()), sum(c_.values())),
    ('gone: ' + ' || '.join('%s %s: %s, printed %s, %s' % (k[1], k[2], k[3], k[4], k[6]) for k in NR if k[0] == 'gone')[:900]) + (' ## new: ' + ' || '.join('%s %s: %s, printed %s, %s' % (k[1], k[2], k[3], k[4], k[6]) for k in NR if k[0] == 'new')[:600]))
gone_out = [k for k in g_.elements() if not k[1].startswith('section 7')]
test('number rows gone that stood outside section 7 of SOUND.md; number rows that are new', '%d; %d' % (len(gone_out), sum(c_.values())), '0; 0', ' || '.join('%s %s: %s, printed %s' % (k[0], k[1], k[2], k[3]) for k in gone_out)[:500])
TOT = set(['57120', '57,120', '14280', '14,280', '71400', '71,400', '71500', '71,500', '106640', '106,640', '26660', '26,660', '133300', '133,300', '133500', '133,500',
           '117000', '117,000', '29250', '29,250', '146250', '146,250', '146500', '146,500', '92500', '92,500', '158000', '158,000', '176000', '176,000', '29500', '29,500', '59000', '59,000', '2560', '2,560'])
tot_a = collections.Counter((k[0], k[3]) for k in na_.elements() if k[3] in TOT and k[5] == 'agree'); tot_b = collections.Counter((k[0], k[3]) for k in nb_.elements() if k[3] in TOT and k[5] == 'agree')
test('the totals of the budget (%d figures such as 71,500, 133,500, 146,500, 92,500, 158,000, 176,000, 29,500, 2,560): rows that print one and agree with my own run, older build; this build; equal figure by figure and file by file' % (len(TOT) // 2),
     '%d; %d; %s' % (sum(tot_a.values()), sum(tot_b.values()), tot_a == tot_b), '%d; %d; True' % (sum(tot_a.values()), sum(tot_a.values())), 'totals as before')
# ---- his words, the words of the plan, the words of pages
wd, wo = tsv(O, 'words.tsv'), tsv(OLDO, 'words.tsv')
cq = lambda rows: collections.Counter(r['passage_first_300'] for r in rows)
test('passages in quotation marks: in the older build; in this build; his word for word; gone; new', '%d; %d; %d; %d; %d' % (len(wo), len(wd), sum(1 for r in wd if r['verdict'] == 'his, word for word'), sum((cq(wo) - cq(wd)).values()), sum((cq(wd) - cq(wo)).values())),
     '%d; %d; %d; 0; 0' % (len(wo), len(wo), len(wo)), 'the ruling touches none of his words')
m203 = [r for r in wd if '2:03' in ' '.join(r.values())]
rec('his words of Dec 2, 2026, 2:03 PM MT that the ruling names: passages in quotation marks whose row of words.tsv holds 2:03; their lines; their sections', '%d; %s; %s' % (len(m203), ' '.join(r['line'] for r in m203), ' '.join(r['section'] for r in m203)),
    ' || '.join('%s: %s' % (r['verdict'], r['passage_first_300'][:200]) for r in m203)[:900])
pw, po = tsv(O, 'plan_words.tsv'), tsv(OLDO, 'plan_words.tsv')
gp, np_ = cq(po) - cq(pw), cq(pw) - cq(po)
test('passages in code marks of three words or more (plan_words.tsv): in the older build; in this build; new', '%d; %d; %d' % (len(po), len(pw), sum(np_.values())), '%d; %d; 0' % (len(po), len(po) - sum(gp.values())),
     'gone: ' + (' || '.join(k[:120] for k in gp.elements())[:500] or 'none'))
BADV = ('not found', 'another line', 'not letter for letter')
test('plan_words.tsv of this build: passages not found, at another line or not letter for letter', sum(1 for r in pw if any(v in r['verdict'] for v in BADV)), sum(1 for r in po if any(v in r['verdict'] for v in BADV)), 'the count of the older build is the expected one')
pg, pgo = tsv(O, 'pages.tsv'), tsv(OLDO, 'pages.tsv')
ck = lambda rows: collections.Counter((r['page'], r['claim']) for r in rows)
ggp, nnp = ck(pgo) - ck(pg), ck(pg) - ck(pgo)
test('pages.tsv (the words and facts of public pages): rows of the older build; of this build; differ in this build; new', '%d; %d; %d; %d' % (len(pgo), len(pg), sum(1 for r in pg if r['verdict'] == 'differ'), sum(nnp.values())),
     '%d; %d; 0; 0' % (len(pgo), len(pgo) - sum(ggp.values())), 'gone: ' + (' || '.join('%s: %s' % (k[0][:70], k[1][:110]) for k in ggp.elements())[:600] or 'none'))
test('pages.tsv: rows gone that are not the words of the Apple page on licensing rights', sum(1 for k in ggp.elements() if QUOTE[:40] not in k[1]), 0, '')
# ---- the writer's own figures, when its mail is in (STATED by the writer)
WRITER_SAYS = {}
WS = os.path.join(HERE, 'writer_says_snd28.txt')
if os.path.isfile(WS):
    for l in open(WS, encoding='utf-8'):
        if '=' in l:
            k, v = l.split('=', 1); WRITER_SAYS[k.strip()] = v.strip()
if WRITER_SAYS.get('sha256'):
    test('SOUND.md: sha256 and lines as the writer mails them', '%s; %d' % (sha(os.path.join(F, 'SOUND.md')), len(b) - 1), '%s; %s' % (WRITER_SAYS['sha256'], WRITER_SAYS.get('lines', '')), 'STATED by the writer, ' + WRITER_SAYS.get('when', ''))
LAY = '/home/user/workspace/dk_decisions/round7/sound_plan_writer/lay'
layn = sum(len(ff) for r, d, ff in os.walk(LAY))
if WRITER_SAYS.get('lay_files'):
    test('files in the lay of the writer as it lies at this run; as the writer mails it', layn, WRITER_SAYS['lay_files'], 'STATED by the writer, ' + WRITER_SAYS.get('when', ''))
else:
    rec('files in the lay of the writer as it lies at this run', layn, '')
LS = os.path.join(LAY, 'game-plan', 'SOUND.md')
rec('SOUND.md in the lay of the writer as it lies at this run: the same bytes as my copy', os.path.isfile(LS) and sha(LS) == sha(os.path.join(F, 'SOUND.md')), LS)
# ---- house rule 16, as the kit lies now (the kit is not in commit 5cf695e2)
HR = '/tmp/dk_integrate/kit/shared/HOUSE-RULES.md'
RULE = 'All music Brandon supplies is royalty-free and cleared for social media posts. He handles licensing. Builders do not raise licence questions and do not restrict how the music is used or stored on licence grounds.'
hl = [(i, x) for i, x in enumerate(open(HR, encoding='utf-8').read().split('\n'), 1) if RULE in x] if os.path.isfile(HR) else []
rec('house rule 16 as ruling SND-28 gives it: lines of kit/shared/HOUSE-RULES.md (as the kit lies now) that hold its words letter for letter; the line; begins with 16.', '%d; %s; %s' % (len(hl), ' '.join(str(i) for i, x in hl), all(x.startswith('16. ') for i, x in hl) if hl else 'no line'), HR)
with open(os.path.join(O, 'snd28_check.tsv'), 'w', encoding='utf-8') as fh:
    fh.write('test\tfound\texpected\tverdict\tnote\n')
    for t in T: fh.write('\t'.join(cl(x) for x in t) + '\n')
with open(os.path.join(O, 'snd28_diff.tsv'), 'w', encoding='utf-8') as fh:
    fh.write('file\tplace\tgone\tnew\tnote\n')
    for t in D: fh.write('\t'.join(cl(x) for x in t) + '\n')
c = lambda v: sum(1 for t in T if t[3] == v)
print('tests: %d; agree %d; differ %d; for the record %d; rows of snd28_diff.tsv: %d' % (len(T), c('agree'), c('differ'), c('for the record'), len(D)))
for t in T:
    print('%s | %s | found %s | expected %s | %s' % (t[3], t[0][:230], t[1][:200], t[2][:100], t[4][:700]))
