#!/usr/bin/env python3
"""check_snd23.py <folder> <outdir> <older folder>: ruling SND-23 of Project Planner (Dec 2, 2026, 1:51 PM MT), point 3:
what may change against the build before is cut.py, one sentence in 10.2 of SOUND.md and BUDGET.txt part 9 where it says
the rule. Nothing else. This script tests the difference of my two copies; it runs nothing of the writer's.
Writes snd23_check.tsv (the tests) and snd23_diff.tsv (every line that differs, with the words that went and came)."""
import csv, difflib, hashlib, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import sections
F, O, OLD = sys.argv[1], sys.argv[2], sys.argv[3]
os.makedirs(O, exist_ok=True)
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
T, D = [], []
cl = lambda s: str(s).replace('\t', ' ').replace('\n', ' ').replace('\r', ' ')
def test(name, found, expected, note=''):
    T.append((name, str(found), str(expected), 'agree' if str(found) == str(expected) else 'differ', note))
def rec(name, found, note=''):
    T.append((name, str(found), '', 'for the record', note))
names = sorted(set(os.listdir(F)) | set(os.listdir(OLD)))
same = [f for f in names if os.path.isfile(os.path.join(F, f)) and os.path.isfile(os.path.join(OLD, f)) and sha(os.path.join(F, f)) == sha(os.path.join(OLD, f))]
diff = [f for f in names if f not in same]
rec('sha256 of SOUND.md: this copy; the older copy', sha(os.path.join(F, 'SOUND.md')) + '; ' + sha(os.path.join(OLD, 'SOUND.md'))[:8], 'bytes %d; lines %d' % (
    os.path.getsize(os.path.join(F, 'SOUND.md')), len(open(os.path.join(F, 'SOUND.md'), encoding='utf-8').read().split('\n')) - 1))
test('files of my two copies that are not byte for byte the same', ', '.join(diff), 'BUDGET.txt, SOUND.md, cut.py', 'the same, %d: %s. Ruling SND-23 point 3: cut.py, one sentence in 10.2 of SOUND.md, BUDGET.txt part 9; nothing else' % (len(same), ', '.join(same)))
def lines(d, f):
    return open(os.path.join(d, f), encoding='utf-8').read().split('\n')
def sents(x):
    return [s.strip() for s in re.split(r'(?<=[.;:])\s+', x) if s.strip()]
def changed(f):
    a, b = lines(OLD, f), lines(F, f)
    out = []
    for tag, i1, i2, j1, j2 in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
        if tag != 'equal':
            out.append((tag, i1, i2, j1, j2, a[i1:i2], b[j1:j2]))
    return a, b, out
# SOUND.md
a, b, ch = changed('SOUND.md')
secs = sections.sections(b)
def sec_of(n):
    k_ = ''
    for k, t, i, j in secs:
        if i <= n <= j:
            k_ = k
    return k_
test('SOUND.md: lines in the older build; in this build', len(b), len(a))
ln_new = [j + 1 for tag, i1, i2, j1, j2, x, y in ch for j in range(j1, j2)]
test('SOUND.md: lines that differ; the sections they stand in', '%d; %s' % (len(ln_new), ', '.join(sorted(set(sec_of(n) for n in ln_new)))), '%d; 10.2' % len(ln_new), 'lines: ' + ', '.join(str(n) for n in ln_new))
gone_all, come_all = [], []
for tag, i1, i2, j1, j2, x, y in ch:
    sa, sb = sents(' '.join(x)), sents(' '.join(y))
    gone = [s for s in sa if s not in sb]; come = [s for s in sb if s not in sa]
    gone_all += gone; come_all += come
    D.append(('SOUND.md', 'older lines %d to %d; this build lines %d to %d (section %s)' % (i1 + 1, i2, j1 + 1, j2, sec_of(j1 + 1)), ' | '.join(gone), ' | '.join(come),
              'sentences and clauses (cut at a full stop, a semicolon or a colon) of the older lines that no longer stand; those that are new'))
rec('SOUND.md: clauses of the older lines that no longer stand letter for letter; clauses that are new', '%d; %d' % (len(gone_all), len(come_all)), 'gone: %s || new: %s' % (' | '.join(gone_all)[:600], ' | '.join(come_all)[:900]))
# the example of 100,000 word for word
def example(ls):
    for x in ls:
        m = re.search(r'a number of 100,000 credits pays for .*?come out of the reserve\.', x)
        if m:
            return m.group(0)
    return ''
ea, eb = example(a), example(b)
test('SOUND.md 10.2: the example of 100,000 stands word for word as in the older build; its length in letters', '%s; %d' % (ea == eb and ea != '', len(eb)), 'True; %d' % len(ea), eb[:400])
new_line = next((x for x in b if 'out of the number itself' in x), '')
test('SOUND.md 10.2: lines that say a number that pays for no tier whole buys the first batch first, out of the number itself', sum(1 for x in b if 'out of the number itself' in x), 1)
m = re.search(r'A number that pays for no tier whole buys the first batch first, out of the number itself \(([\d,]+) calls, ([\d,]+) credits\)', new_line)
rec('SOUND.md 10.2, the new sentence: calls and credits of the first batch it gives', ('%s; %s' % (m.group(1), m.group(2))) if m else 'not found', 'tested against my own count in numbers.tsv')
test('SOUND.md 10.2, the new sentence says: what is left buys first takes of must with their reserve of a quarter; a number under the credits of the first batch buys nothing; where a tier is paid whole the calls outside come out of the reserve',
     '%s; %s; %s' % (bool(re.search(r'what is left buys first takes of `must` in the order of the list, with their reserve of a quarter', new_line)),
                     bool(re.search(r'a number under the credits of the first batch buys nothing', new_line)),
                     bool(re.search(r'where a tier is paid whole the calls of the first batch outside the tiers paid whole come out of the reserve', new_line))), 'True; True; True', 'ruling SND-23 point 2, its three sentences')
test('SOUND.md 10.2, the new sentence is labelled a PROPOSAL of Project Planner and names the ruling of 1:51 PM', bool(re.search(r'PROPOSAL of Project Planner, ruling of Dec 2, 1:51 PM', new_line)), True)
# what sections 3 and 9 say of 3,000
k3 = [(i + 1, x) for i, x in enumerate(b) if re.search(r'3,000 credits pays for the 28 calls', x)]
rec('SOUND.md: lines that say 3,000 credits pays for the 28 calls of the first batch; their sections', '%d; %s' % (len(k3), ', '.join('%s (line %d)' % (sec_of(n), n) for n, x in k3)), 'ruling SND-23 point 1 names sections 3 and 9; cut.py 3000 is tested against them in cut_check.tsv')
# 9.5 untouched
for key in ('9.5', '3', '10.4'):
    sa_ = [x for n, x in sections.sec_lines(a, sections.sections(a), key)]; sb_ = [x for n, x in sections.sec_lines(b, secs, key)]
    test('SOUND.md section %s: its lines; equal to the older build letter for letter' % key, '%d; %s' % (len(sb_), sa_ == sb_), '%d; True' % len(sa_))
# BUDGET.txt
a, b, ch = changed('BUDGET.txt')
def part_of(ls, n):
    p = ''
    for i, x in enumerate(ls[:n], 1):
        m = re.match(r'^(\d+)\. \S', x)
        if m:
            p = m.group(1)
    return p
ln_new = [j + 1 for tag, i1, i2, j1, j2, x, y in ch for j in range(j1, j2)]
test('BUDGET.txt: lines that differ or are new in this build; the parts they stand in', '%d; %s' % (len(ln_new), ', '.join(sorted(set(part_of(b, n) for n in ln_new)))), '%d; 9' % len(ln_new),
     'lines: %s; lines of the file: older %d, this build %d' % (', '.join(str(n) for n in ln_new), len(a) - 1, len(b) - 1))
NUM = re.compile(r'\d+(?:,\d{3})*(?:\.\d+)?')
for tag, i1, i2, j1, j2, x, y in ch:
    D.append(('BUDGET.txt', 'older lines %d to %d; this build lines %d to %d (part %s)' % (i1 + 1, i2, j1 + 1, j2, part_of(b, j1 + 1)), ' / '.join(s.strip() for s in x), ' / '.join(s.strip() for s in y),
              'numbers of the older lines: %s; of the new: %s' % (' '.join(NUM.findall(' '.join(x))) or 'none', ' '.join(NUM.findall(' '.join(y))) or 'none')))
unch_a = [x for tag, i1, i2, j1, j2 in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes() if tag == 'equal' for x in a[i1:i2]]
test('BUDGET.txt: lines of the older build that stand letter for letter; lines of the older build that are gone or reworded', '%d; %d' % (len(unch_a), len(a) - len(unch_a)), '%d; %d' % (len(a) - sum(i2 - i1 for t, i1, i2, j1, j2, x, y in ch), sum(i2 - i1 for t, i1, i2, j1, j2, x, y in ch)),
     'every table row of numbers stands: rows of part 9 that begin with a stage or a tier and differ: %d' % sum(1 for t, i1, i2, j1, j2, x, y in ch for s in x if re.match(r'^\s+(first take|take \d|first batch|must|should|could|all)', s)))
nb = [x for x in b if 'out of the number itself' in x]
test('BUDGET.txt part 9: lines that say the first batch comes out of the number itself; lines that say a number under its credits buys nothing', '%d; %d' % (len(nb), sum(1 for i, x in enumerate(b) if 'buys nothing' in x or (x.strip().startswith('under the credits of the first batch buys nothing')))), '1; 1')
eb_a, eb_b = example([' '.join(s.strip() for s in a)]), example([' '.join(s.strip() for s in b)])
if eb_a or eb_b:
    test('BUDGET.txt part 9: the example of 100,000 stands word for word as in the older build', eb_a == eb_b and eb_a != '', True, eb_b[:300])
# cut.py as text
a, b, ch = changed('cut.py')
rec('cut.py, read as text: lines older; this build; hunks that differ', '%d; %d; %d' % (len(a) - 1, len(b) - 1, len(ch)), 'sha256 starts %s; older %s' % (sha(os.path.join(F, 'cut.py'))[:12], sha(os.path.join(OLD, 'cut.py'))[:12]))
for tag, i1, i2, j1, j2, x, y in ch:
    D.append(('cut.py', 'older lines %d to %d; this build lines %d to %d' % (i1 + 1, i2, j1 + 1, j2), ' / '.join(s.strip() for s in x)[:700], ' / '.join(s.strip() for s in y)[:1200], ''))
head = ' '.join(b[:12])
test('cut.py, its head: says the first batch comes out of the number itself where no tier is paid whole; says a number under the credits of the first batch buys nothing',
     '%s; %s' % ('out of the number itself' in head, 'buys nothing' in head), 'True; True', 'ruling SND-23 point 3: its head, its arithmetic, its sentence')
bad = [w for w in ('requests', 'urllib', 'http', 'socket', 'subprocess', 'elevenlabs', 'api_key', 'os.system') if w in '\n'.join(b).lower()]
test('cut.py, read as text: words of a call to the outside in it (requests, urllib, http, socket, subprocess, elevenlabs, api_key, os.system)', ', '.join(bad) or 'none', 'none', 'it reads ORDER.tsv and rates.json beside itself and prints one sentence')
with open(os.path.join(O, 'snd23_check.tsv'), 'w', encoding='utf-8') as fh:
    fh.write('test\tfound\texpected\tverdict\tnote\n')
    for t in T: fh.write('\t'.join(cl(x) for x in t) + '\n')
with open(os.path.join(O, 'snd23_diff.tsv'), 'w', encoding='utf-8') as fh:
    fh.write('file\tplace\tolder_build\tthis_build\tnote\n')
    for t in D: fh.write('\t'.join(cl(x) for x in t) + '\n')
c = lambda v: sum(1 for t in T if t[3] == v)
print('tests: %d; agree %d; differ %d; for the record %d; rows of snd23_diff.tsv: %d' % (len(T), c('agree'), c('differ'), c('for the record'), len(D)))
for t in T:
    print('%s | %s | found %s | expected %s | %s' % (t[3], t[0][:230], t[1][:200], t[2][:100], t[4][:500]))
