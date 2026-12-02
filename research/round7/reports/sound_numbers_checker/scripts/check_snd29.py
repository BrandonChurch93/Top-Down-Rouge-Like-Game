#!/usr/bin/env python3
"""check_snd29.py <folder> <outdir> <older folder> <older outdir>: the tenth difference pass, asked by Project Planner in ruling
SND-29 (Dec 2, 2026, 3:09 PM MT): the build be8eca5c (ruling SND-28) against the build made by SND-29.
SND-29, a fault of form: the style check of the repo (research/round5/audit-scripts/style_check.py) stops on a bullet under a bullet
and on a bullet under a numbered point. Lines 42 to 44 (section 3): line 42 ends in a full stop in place of its colon, lines 43 and 44
lose their indent. Lines 2554 to 2559 (11.2, point 14): line 2554 ends in a full stop in place of its colon and the five bullets under
it are folded into that line, in their order, word for word without their hyphens. The file loses 5 lines. Nothing else changes.
What Project Planner expects of this pass: old lines 42 to 44 and 2554 to 2559 differ and no other; no word changes but the two colons
that become full stops, the indents and the five hyphens; the lists are byte-equal; the totals are as before; style_check.py exits 0
by my own run.
Run after check_numbers.py, check_words.py, check_planwords.py and check_pages.py have written their lists into <outdir>.
Writes snd29_check.tsv, snd29_diff.tsv, snd29_numbers.tsv and snd29_words.tsv; it runs check_numbers.py on the older folder into
<outdir>/older_numbers/, and the style check of the repo (it reads the file and prints; it writes nothing). It runs nothing of the writer's."""
import csv, difflib, hashlib, os, re, sys, collections, subprocess
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import sections
F, O, OLD, OLDO = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4]
STYLE = '/tmp/dk_integrate/research/round5/audit-scripts/style_check.py'
LAY = '/home/user/workspace/dk_decisions/round7/sound_plan_writer/lay'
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
names = sorted(set(os.listdir(F)) | set(os.listdir(OLD)))
same = [f for f in names if os.path.isfile(os.path.join(F, f)) and os.path.isfile(os.path.join(OLD, f)) and sha(os.path.join(F, f)) == sha(os.path.join(OLD, f))]
diff = [f for f in names if f not in same]
a, b = lines(OLD, 'SOUND.md'), lines(F, 'SOUND.md')
rec('sha256 of SOUND.md: this copy; the older copy (first 8)', sha(os.path.join(F, 'SOUND.md')) + '; ' + sha(os.path.join(OLD, 'SOUND.md'))[:8],
    'bytes %d; lines %d; older bytes %d; older lines %d' % (os.path.getsize(os.path.join(F, 'SOUND.md')), len(b) - 1, os.path.getsize(os.path.join(OLD, 'SOUND.md')), len(a) - 1))
rec('files of my two copies: byte for byte the same; not the same', '%d; %d' % (len(same), len(diff)), 'same: %s | not the same: %s' % (', '.join(same), ', '.join(diff) or 'none'))
LISTS = ('cues.tsv', 'ORDER.tsv', 'music.tsv', 'coverage.tsv', 'BUDGET.txt', 'COUNTS.txt', 'budget.json', 'SECOND-CUT.tsv', 'SETS.tsv', 'rates.json', 'cut.py', 'MUSIC-PLAN.md')
test('the lists, the results of the scripts and the Music Plan (%s): how many; byte for byte the older build' % ', '.join(LISTS), '%d; %d' % (len(LISTS), sum(1 for f in LISTS if f in same)), '%d; %d' % (len(LISTS), len(LISTS)),
     'ruling SND-29 point 4: every list byte for byte' + ('' if all(f in same for f in LISTS) else '; not equal: ' + ', '.join(f for f in LISTS if f not in same)))
test('files that differ and are not SOUND.md', ', '.join(f for f in diff if f != 'SOUND.md') or 'none', 'none', '')
# ---- line by line
secs_a, secs_b = sections.sections(a), sections.sections(b)
def sec_of(secs, n):
    k_ = ''
    for k, t, i, j in secs:
        if i <= n <= j:
            k_ = k
    return k_
ops = [o for o in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes() if o[0] != 'equal']
old_diff = sorted(set(i + 1 for t, i1, i2, j1, j2 in ops for i in range(i1, i2)))
new_diff = sorted(set(j + 1 for t, i1, i2, j1, j2 in ops for j in range(j1, j2)))
def runs(ns):
    out = []
    for n in ns:
        if out and n == out[-1][1] + 1:
            out[-1][1] = n
        else:
            out.append([n, n])
    return '; '.join('%d to %d' % (x, y) if x != y else str(x) for x, y in out) or 'none'
test('SOUND.md: lines of the older build that do not stand letter for letter in this build', runs(old_diff), '42 to 44; 2554 to 2559', 'ruling SND-29: old lines 42 to 44 and 2554 to 2559 differ and no other. Lines of this build that are new or mended: ' + runs(new_diff))
test('SOUND.md: lines of the older build; of this build; lines lost', '%d; %d; %d' % (len(a) - 1, len(b) - 1, len(a) - len(b)), '%d; %d; 5' % (len(a) - 1, len(a) - 6), 'ruling SND-29 point 2: the file loses 5 lines')
# the lines one by one: what they must be, made here from the older lines by the words of the ruling
def ok(n):
    return 0 < n <= len(b)
exp42 = a[41][:-1] + '.' if a[41].endswith(':') else None
test('line 42: the older line ended in a colon; this line is the older one with a full stop in its place', '%s; %s' % (a[41].endswith(':'), b[41] == exp42), 'True; True', 'ends now: ...' + b[41][-70:])
for n in (43, 44):
    test('line %d: the older line began with white space and a hyphen; this line is the older one without the white space, word for word; it begins with a hyphen and a space' % n,
         '%s; %s; %s' % (bool(re.match(r'^\s+- ', a[n - 1])), b[n - 1] == a[n - 1].lstrip(), b[n - 1].startswith('- ')), 'True; True; True', 'begins now: ' + b[n - 1][:70])
head = a[2553]; bul = a[2554:2559]
test('older lines 2555 to 2559: each begins with white space and a hyphen; older line 2554 begins with 14. and ends in a colon', '%s; %s' % (all(re.match(r'^\s+- ', x) for x in bul), head.startswith('14. ') and head.endswith(':')), 'True; True', '')
exp2554 = head[:-1] + '. ' + ' '.join(re.sub(r'^\s+- ', '', x) for x in bul)
test('line 2554: it is the older line 2554 with a full stop in place of its colon, then the five older bullets in their order, word for word without their hyphens, a space between: letter for letter; characters', '%s; %d' % (b[2553] == exp2554, len(b[2553])), 'True; %d' % len(exp2554),
     '' if b[2553] == exp2554 else 'first place that differs: ' + next(('character %d: mine ...%s... | the file ...%s...' % (i, exp2554[max(0, i - 40):i + 40], b[2553][max(0, i - 40):i + 40]) for i in range(min(len(exp2554), len(b[2553]))) if exp2554[i] != b[2553][i]), 'the length alone'))
test('older line 2560 (point 15) is now line 2555, letter for letter', b[2554] == a[2559] and b[2554].startswith('15. '), True, '')
# every bullet folded in is its own sentence or sentences: each older bullet ends in a full stop
test('the five older bullets: how many end in a full stop (so that each stands as its own sentence or sentences in the line)', sum(1 for x in bul if x.rstrip().endswith('.')), 5, ' || '.join('...' + x.rstrip()[-40:] for x in bul))
pts = lambda x, secs: [re.match(r'^(\d+)\. ', l).group(1) for n, l in sections.sec_lines(x, secs, '11.2') if re.match(r'^\d+\. ', l)]
test('section 11.2: the numbers of its numbered points, this build; equal to the older build', '%s; %s' % (' '.join(pts(b, secs_b)), pts(a, secs_a) == pts(b, secs_b)), '%s; True' % ' '.join(pts(a, secs_a)), 'ruling SND-29 point 2: points 13 to 16 keep their numbers')
# ---- word by word, the whole file: what went and what came
wa, wb = re.findall(r'\S+', '\n'.join(a)), re.findall(r'\S+', '\n'.join(b))
wops = [o for o in difflib.SequenceMatcher(None, wa, wb, autojunk=False).get_opcodes() if o[0] != 'equal']
WR = []
colon = hyph = other = 0
for t, i1, i2, j1, j2 in wops:
    g, c = wa[i1:i2], wb[j1:j2]
    # one place may hold both: the word that ended in a colon and, straight after it, the hyphen of the first bullet folded in
    g2 = [x for x in g if x != '-']; h_ = len(g) - len(g2)
    col_ = len(g2) == len(c) and len(c) > 0 and all(x.endswith(':') and y == x[:-1] + '.' for x, y in zip(g2, c))
    if (col_ or (not g2 and not c)) and (h_ or col_):
        colon += len(c) if col_ else 0; hyph += h_
        kind = ' and '.join(k for k in ('a colon became a full stop' if col_ else '', ('a hyphen went' if h_ == 1 else '%d hyphens went' % h_) if h_ else '') if k)
    else:
        other += 1; kind = 'OTHER'
    WR.append((kind, ' '.join(wa[max(0, i1 - 6):i1]), ' '.join(g), ' '.join(c), ' '.join(wa[i2:i2 + 6])))
with open(os.path.join(O, 'snd29_words.tsv'), 'w', encoding='utf-8') as fh:
    fh.write('kind\tthe_six_words_before\twent\tcame\tthe_six_words_after\n')
    for r in WR:
        fh.write('\t'.join(cl(x) for x in r) + '\n')
test('SOUND.md word by word (a word is what stands between white space): words of the older build; of this build; places where a colon at the end of a word became a full stop; places where a hyphen that stood alone went; any other place',
     '%d; %d; %d; %d; %d' % (len(wa), len(wb), colon, hyph, other), '%d; %d; 2; 5; 0' % (len(wa), len(wa) - 5),
     'ruling SND-29: no word changes but the two colons that become full stops, the indents and the five hyphens (all in snd29_words.tsv)' + ('' if not other else ' ## other: ' + ' || '.join('went [%s] came [%s]' % (r[2][:80], r[3][:80]) for r in WR if r[0] == 'OTHER')[:600]))
ca, cb = collections.Counter(''.join(a).replace(' ', '')), collections.Counter(''.join(b).replace(' ', ''))
test('SOUND.md letter by letter, spaces and line ends set aside: characters that this build has fewer; has more', '%s; %s' % (' '.join('%s x %d' % kv for kv in sorted((ca - cb).items())) or 'none', ' '.join('%s x %d' % kv for kv in sorted((cb - ca).items())) or 'none'), '- x 5 : x 2; . x 2', 'ruling SND-29: the two colons that become full stops and the five hyphens')
for t, i1, i2, j1, j2 in ops:
    D.append(('SOUND.md', 'older lines %d to %d; this build lines %d to %d (section %s)' % (i1 + 1, i2, j1 + 1, j2, sec_of(secs_a, i1 + 1)), ' | '.join(x[:150] + (' ... ' + x[-60:] if len(x) > 210 else '') for x in a[i1:i2]),
              ' | '.join(x[:150] + (' ... ' + x[-60:] if len(x) > 210 else '') for x in b[j1:j2]), 'each line cut short: its first 150 characters and its last 60'))
# ---- the style check: my own test of the one line, and the script of the repo run by me
NEST = re.compile(r'^\s+([-*]|\d+\.)\s')
na_ = [i for i, x in enumerate(a, 1) if NEST.match(x)]; nb__ = [i for i, x in enumerate(b, 1) if NEST.match(x)]
test('lines that begin with white space and then a hyphen, an asterisk or a number with a full stop (my own test, the rule as ruling SND-29 gives it): this build; the older build', '%d; %d' % (len(nb__), len(na_)), '0; 7',
     'the older build: lines ' + ', '.join(map(str, na_)) + ((' ## this build: lines ' + ', '.join(map(str, nb__[:20]))) if nb__ else ''))
def style(p):
    r = subprocess.run([sys.executable, STYLE, p], capture_output=True, text=True)
    return r.returncode, ' / '.join(x.strip() for x in r.stdout.strip().split('\n')[1:])[:300] or 'no line of a fault printed'
if os.path.isfile(STYLE):
    c1, o1 = style(os.path.join(F, 'SOUND.md')); c0, o0 = style(os.path.join(OLD, 'SOUND.md'))
    test('style_check.py of the repo, run by me on my copy of SOUND.md: exit code, this build; the older build', '%d; %d' % (c1, c0), '0; 1', 'this build: %s | the older build: %s | the script: %s, sha256 %s' % (o1, o0, STYLE, sha(STYLE)[:16]))
    LS = os.path.join(LAY, 'game-plan', 'SOUND.md')
    if os.path.isfile(LS):
        c2, o2 = style(LS)
        test('style_check.py of the repo, run by me on game-plan/SOUND.md of the lay of the writer as it lies at this run: exit code; the file has the bytes of my copy', '%d; %s' % (c2, sha(LS) == sha(os.path.join(F, 'SOUND.md'))), '0; True', o2)
    lm = sorted(os.path.join(r, f) for r, d, ff in os.walk(os.path.join(LAY, 'game-plan')) for f in ff if f.endswith('.md'))
    bad = [(p, style(p)) for p in lm]
    rec('style_check.py of the repo on every .md file under game-plan/ of the lay: files; files with exit code 0', '%d; %d' % (len(lm), sum(1 for p, (c, o) in bad if c == 0)),
        ' || '.join('%s: exit %d, %s' % (os.path.relpath(p, LAY), c, o) for p, (c, o) in bad if c != 0)[:600] or 'none stops')
    lr = sorted(os.path.join(r, f) for r, d, ff in os.walk(LAY) for f in ff if f.endswith('.md') and os.path.join(r, f) not in lm)
    badr = [(p, style(p)) for p in lr]
    rec('style_check.py of the repo on every .md file of the lay that is not under game-plan/ (the record of the writer; read, not changed): files; files with exit code 0', '%d; %d' % (len(lr), sum(1 for p, (c, o) in badr if c == 0)),
        ' || '.join('%s: exit %d, %s' % (os.path.relpath(p, LAY), c, o) for p, (c, o) in badr if c != 0)[:600] or 'none stops')
else:
    test('style_check.py of the repo is where ruling SND-29 says', False, True, STYLE)
# ---- table rows, headings
ta, tb = collections.Counter(x for x in a if x.startswith('|')), collections.Counter(x for x in b if x.startswith('|'))
test('SOUND.md: table rows (lines that begin with a bar); rows of the older build that no longer stand letter for letter; rows that are new', '%d; %d; %d' % (sum(tb.values()), sum((ta - tb).values()), sum((tb - ta).values())), '%d; 0; 0' % sum(ta.values()), '')
ha, hb = [x for x in a if x.startswith('#')], [x for x in b if x.startswith('#')]
test('SOUND.md: headings; equal to the older build in words and order', '%d; %s' % (len(hb), ha == hb), '%d; True' % len(ha), '')
# ---- number rows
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
nra, nrb = numrows(OLDN), numrows(O)
vc = collections.Counter(r['verdict'] for r in tsv(O, 'numbers.tsv')); vo = collections.Counter(r['verdict'] for r in tsv(OLDN, 'numbers.tsv'))
rec('numbers.tsv of the older build, run again today: rows; agree; differ; no source; not found; not handled', '%d; %d; %d; %d; %d; %d' % (sum(vo.values()), vo['agree'], vo['differ'], vo['no source'], vo['not found'], vo['not handled']))
test('numbers.tsv of this build: rows; agree; differ; no source; not found; not handled', '%d; %d; %d; %d; %d; %d' % (sum(vc.values()), vc['agree'], vc['differ'], vc['no source'], vc['not found'], vc['not handled']),
     '%d; %d; 0; %d; 0; 0' % (sum(vo.values()), vo['agree'], vo['no source']), 'the expected figures are those of the older build: no number moves')
g_, c_ = nra - nrb, nrb - nra
NR = [('gone',) + k for k in sorted(g_.elements())] + [('new',) + k for k in sorted(c_.elements())]
with open(os.path.join(O, 'snd29_numbers.tsv'), 'w', encoding='utf-8') as fh:
    fh.write('side\tfile\tplace\twhat\tprinted\tmine\tverdict\n')
    for r in NR:
        fh.write('\t'.join(cl(x) for x in r) + '\n')
test('numbers.tsv, the line numbers set aside: rows of the older build that are gone; rows that are new (all in snd29_numbers.tsv)', '%d; %d' % (sum(g_.values()), sum(c_.values())), '0; 0',
     ' || '.join('%s: %s %s: %s, printed %s, %s' % (k[0], k[1], k[2], k[3][:80], k[4], k[6]) for k in NR)[:900])
TOT = set(['57120', '57,120', '14280', '14,280', '71400', '71,400', '71500', '71,500', '106640', '106,640', '26660', '26,660', '133300', '133,300', '133500', '133,500',
           '117000', '117,000', '29250', '29,250', '146250', '146,250', '146500', '146,500', '92500', '92,500', '158000', '158,000', '176000', '176,000', '29500', '29,500', '59000', '59,000', '2560', '2,560'])
tot_a = collections.Counter((k[0], k[3]) for k in nra.elements() if k[3] in TOT and k[5] == 'agree'); tot_b = collections.Counter((k[0], k[3]) for k in nrb.elements() if k[3] in TOT and k[5] == 'agree')
test('the totals of the budget (%d figures such as 71,500, 133,500, 146,500, 92,500, 158,000, 176,000, 29,500, 2,560): rows that print one and agree with my own run, older build; this build; equal figure by figure and file by file' % (len(TOT) // 2),
     '%d; %d; %s' % (sum(tot_a.values()), sum(tot_b.values()), tot_a == tot_b), '%d; %d; True' % (sum(tot_a.values()), sum(tot_a.values())), 'totals as before')
# ---- his words, the words of the plan, the words of pages
cq = lambda rows: collections.Counter(r['passage_first_300'] for r in rows)
wd, wo = tsv(O, 'words.tsv'), tsv(OLDO, 'words.tsv')
test('passages in quotation marks: in the older build; in this build; his word for word; gone; new', '%d; %d; %d; %d; %d' % (len(wo), len(wd), sum(1 for r in wd if r['verdict'] == 'his, word for word'), sum((cq(wo) - cq(wd)).values()), sum((cq(wd) - cq(wo)).values())),
     '%d; %d; %d; 0; 0' % (len(wo), len(wo), len(wo)), 'line 44 holds his words of 2:03 PM MT; it loses its indent and nothing else')
pw, po = tsv(O, 'plan_words.tsv'), tsv(OLDO, 'plan_words.tsv')
BADV = ('not found', 'another line', 'not letter for letter')
test('passages in code marks of three words or more (plan_words.tsv): in the older build; in this build; gone; new; not found, at another line or not letter for letter in this build',
     '%d; %d; %d; %d; %d' % (len(po), len(pw), sum((cq(po) - cq(pw)).values()), sum((cq(pw) - cq(po)).values()), sum(1 for r in pw if any(v in r['verdict'] for v in BADV))), '%d; %d; 0; 0; 0' % (len(po), len(po)), '')
pg, pgo = tsv(O, 'pages.tsv'), tsv(OLDO, 'pages.tsv')
ck = lambda rows: collections.Counter((r['page'], r['claim'], r['verdict']) for r in rows)
test('pages.tsv (the words and facts of public pages): rows of the older build; of this build; gone or new or of another verdict', '%d; %d; %d' % (len(pgo), len(pg), sum((ck(pgo) - ck(pg)).values()) + sum((ck(pg) - ck(pgo)).values())), '%d; %d; 0' % (len(pgo), len(pgo)), '')
# the line numbers of plan files that SOUND.md names: a line of SOUND.md that moved up by 5 names the same plan line as before
pl, plo = tsv(O, 'plan_lines.tsv'), tsv(OLDO, 'plan_lines.tsv')
if pl and plo and 'verdict' in pl[0]:
    v1, v0 = collections.Counter(r['verdict'] for r in pl), collections.Counter(r['verdict'] for r in plo)
    test('plan_lines.tsv (line numbers of plan files): rows of the older build; of this build; the verdicts counted the same', '%d; %d; %s' % (len(plo), len(pl), v1 == v0), '%d; %d; True' % (len(plo), len(plo)), '; '.join('%s: %d' % kv for kv in sorted(v1.items()))[:300])
# references to lines of SOUND.md inside SOUND.md or the lists: a line number of the file itself that would now be 5 too high
selfref = [(i, m.group(0)) for i, x in enumerate(b, 1) for m in re.finditer(r'(?:`SOUND\.md`,? |this file,? )lines? \d+', x)]
rec('SOUND.md: places that name a line of SOUND.md itself by its number (such a number would have moved by the mend)', len(selfref), ' || '.join('line %d: %s' % x for x in selfref[:10]) or 'none')
# ---- the writer's own figures, when its mail is in
WRITER_SAYS = {}
WS = os.path.join(HERE, 'writer_says_snd29.txt')
if os.path.isfile(WS):
    for l in open(WS, encoding='utf-8'):
        if '=' in l:
            k, v = l.split('=', 1); WRITER_SAYS[k.strip()] = v.strip()
if WRITER_SAYS.get('sha256'):
    test('SOUND.md: sha256, lines and bytes as the writer mails them', '%s; %d; %d' % (sha(os.path.join(F, 'SOUND.md')), len(b) - 1, os.path.getsize(os.path.join(F, 'SOUND.md'))), '%s; %s; %s' % (WRITER_SAYS['sha256'], WRITER_SAYS.get('lines', ''), WRITER_SAYS.get('bytes', '')), 'STATED by the writer, ' + WRITER_SAYS.get('when', ''))
layn = sum(len(ff) for r, d, ff in os.walk(LAY))
if WRITER_SAYS.get('lay_files'):
    test('files in the lay of the writer as it lies at this run; as the writer mails it', layn, WRITER_SAYS['lay_files'], 'STATED by the writer, ' + WRITER_SAYS.get('when', ''))
else:
    rec('files in the lay of the writer as it lies at this run', layn, '')
with open(os.path.join(O, 'snd29_check.tsv'), 'w', encoding='utf-8') as fh:
    fh.write('test\tfound\texpected\tverdict\tnote\n')
    for t in T: fh.write('\t'.join(cl(x) for x in t) + '\n')
with open(os.path.join(O, 'snd29_diff.tsv'), 'w', encoding='utf-8') as fh:
    fh.write('file\tplace\tgone\tnew\tnote\n')
    for t in D: fh.write('\t'.join(cl(x) for x in t) + '\n')
c = lambda v: sum(1 for t in T if t[3] == v)
print('tests: %d; agree %d; differ %d; for the record %d; rows of snd29_diff.tsv: %d' % (len(T), c('agree'), c('differ'), c('for the record'), len(D)))
for t in T:
    print('%s | %s | found %s | expected %s | %s' % (t[3], t[0][:230], t[1][:200], t[2][:100], t[4][:700]))
