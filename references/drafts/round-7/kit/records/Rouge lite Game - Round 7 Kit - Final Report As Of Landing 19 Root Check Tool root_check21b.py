#!/usr/bin/env python3
"""root_check21b.py - root's own check of painter_ab's mend PAB-REDRAW-43 (r6/kit/out/pab71/) before landing 21.
Read only on the hand-ins. Run from /home/user/workspace with python3 -B. Prints findings; writes nothing."""
import difflib, hashlib, importlib.util, io, json, contextlib, os, re, subprocess, sys
W = '/home/user/workspace/'
A, B = 'r6/kit/out/pab70/', 'r6/kit/out/pab71/'
rb = lambda p: open(W + p, 'rb').read()
rt = lambda p: rb(p).decode('utf-8')
sha = lambda b: hashlib.sha256(b).hexdigest()
F = []
def chk(ok, what):
    print(('ok    ' if ok else 'FAULT ') + what)
    if not ok: F.append(what)
def api(path):
    r = subprocess.run(['gh', 'api', path], capture_output=True, text=True)
    assert r.returncode == 0, (path, r.stderr[:200])
    return json.loads(r.stdout)
R = 'repos/BrandonChurch93/Top-Down-Rouge-Like-Game/'
# a. sums of both folders
for d, n in ((A, 14), (B, 8)):
    s = [l.split('  ', 1) for l in rt(d + 'SHA256SUMS').splitlines() if l.strip()]
    chk(len(s) == n and all(sha(rb(d + f)) == h for h, f in s), 'a. %sSHA256SUMS: %d files, all equal' % (d, n))
chk(sorted(os.listdir(W + B)) == sorted(['CHECK23-RESULT.txt', 'COMMIT-MSG-R21.txt', 'DRYRUN-1.txt', 'FINAL-KIT-REPORT-DRAFT23.md', 'SHA256SUMS', 'STAGE-PLAN-R21.md', 'check23.py', 'mk23.py', 'mkplan21.py']), 'a. pab71 holds the nine names and no other')
# b. draft 23 against draft 22, line by line
d22 = rt(A + 'FINAL-KIT-REPORT-DRAFT22.md'); d23 = rt(B + 'FINAL-KIT-REPORT-DRAFT23.md')
l22, l23 = d22.split('\n'), d23.split('\n')
ops = [o for o in difflib.SequenceMatcher(None, l22, l23, autojunk=False).get_opcodes() if o[0] != 'equal']
print('   opcodes:', ops)
chk(ops == [('replace', 0, 1, 0, 1), ('replace', 19, 20, 19, 20), ('insert', 21, 21, 21, 22)], 'b. draft 23 differs from draft 22 in line 1, line 20 and one line put in after line 21, and nowhere else')
chk(l22[20].startswith('- Landing 19 (c672ecd2beece7fd2edb0c391d01dc02f809797a): ') and l23[20] == l22[20] and l23[21].startswith('- Landing 20 (d82c422af8f4ccaeae3025e36fedefcea50b448a, 3:56:50 AM MT, Wed Dec 2): '), 'b. the new line stands right after the line on Landing 19')
sp = importlib.util.spec_from_file_location('mk23', W + B + 'mk23.py'); mk = importlib.util.module_from_spec(sp); sp.loader.exec_module(mk)
chk(mk.build(d22) == d23 and sha(rb(A + 'FINAL-KIT-REPORT-DRAFT22.md')) == mk.D22, 'b. his builder makes draft 23 from draft 22, byte for byte')
chk(sha(rb(B + 'FINAL-KIT-REPORT-DRAFT23.md')) == '9247b6fd7f3ca397cd7d5977e49fe70e03aabae550701b53c1ff1545c74f3c53' and len(rb(B + 'FINAL-KIT-REPORT-DRAFT23.md')) == 318582, 'b. draft 23 is 318,582 B, sha256 9247b6fd...')
chk('10 files, 3,125,012 B' not in d23 and '2 files, 1,399,537 B' not in d23 and '1 files' not in l23[19], 'b. the old Mend 3 counts are gone')
# c. the Mend 3 line against the repo's API, measured again now
c = api(R + 'commits/4dae2c7efe2bb9baf2f46c0354f7788a1d632b5e'); fs = c['files']
st = {}
for f in fs: st[f['status']] = st.get(f['status'], 0) + 1
size = {f['filename']: api(R + 'git/blobs/' + f['sha'])['size'] for f in fs}
grp = {}
for n, b in size.items():
    g = ('kit/parts/redraw/' if n.startswith('references/kit/parts/redraw/') else 'kit/parts/' if n.startswith('references/kit/parts/') else
         'drafts/round-7/kit/records/' if n.startswith('references/drafts/round-7/kit/records/') else 'drafts/round-7/kit/proofs/' if n.startswith('references/drafts/round-7/kit/proofs/') else 'OTHER')
    grp.setdefault(g, [0, 0]); grp[g][0] += 1; grp[g][1] += b
print('   Mend 3 by the API: files', len(fs), st, 'bytes', sum(size.values()), grp)
chk(len(fs) == 9 and st == {'added': 3, 'modified': 6} and sum(size.values()) == 2425118, 'c. Mend 3 on main: 9 files (3 added, 6 changed), 2,425,118 B')
chk(grp == {'kit/parts/': [5, 1500790], 'kit/parts/redraw/': [1, 699643], 'drafts/round-7/kit/records/': [2, 12994], 'drafts/round-7/kit/proofs/': [1, 211691]}, 'c. its four groups: 5 files 1,500,790 B; 1 file 699,643 B; 2 files 12,994 B; 1 file 211,691 B')
chk(size.get('references/kit/parts/redraw/plaque.land.plaque.png') == 699643, 'c. the plaque on main at that commit is 699,643 B')
want = ("9 files on main, 2,425,118 B (MEASURED by root through the repo's API, PAB-REDRAW-43: 3 added, 6 changed): kit/parts/ 5 files, 1,500,790 B; kit/parts/redraw/ 1 file, 699,643 B; "
        "drafts/round-7/kit/records/ 2 files, 12,994 B; drafts/round-7/kit/proofs/ 1 file, 211,691 B.")
chk(want in l23[19], 'c. the Mend 3 line carries those figures, word for word')
pm = rt('r6/kit/out/pab68/land_mend3/STAGE-PLAN-M3.md')
prow = re.findall(r'(?m)^\|[^\n]*\|\s*$', pm); pl = [r for r in prow if 'plaque.land.plaque.png' in r]
print('   plan M3: rows naming the plaque file:', len(pl), '; sha256 of the plan', sha(rb('r6/kit/out/pab68/land_mend3/STAGE-PLAN-M3.md'))[:16])
chk(sha(rb('r6/kit/out/pab68/land_mend3/STAGE-PLAN-M3.md')).startswith('160f339a927474f5') and '699,894' in pm and '699,643' in pm, 'c. the plan it names has that sha256 and both plaque sizes')
# d. the Landing 20 line against the API
h = api(R + 'commits/d82c422af8f4ccaeae3025e36fedefcea50b448a'); hf = h['files']
hs = sum(api(R + 'git/blobs/' + f['sha'])['size'] for f in hf)
print('   Landing 20 by the API: files', len(hf), 'bytes', hs, 'date', h['commit']['author']['date'], 'all added', all(f['status'] == 'added' for f in hf))
chk(len(hf) == 4 and hs == 118258 and h['commit']['author']['date'] == '2026-12-02T10:56:50Z' and all(f['status'] == 'added' and f['filename'].startswith('references/drafts/round-7/kit/records/') for f in hf), 'd. Landing 20: 4 new files in records/, 118,258 B, 10:56:50 UTC = 3:56:50 AM MT')
chk('records only, 4 files, 118,258 B: ' in l23[21] and "root's working picks 376 to 444 as one file; no parts data, no bin move" in l23[21], 'd. the Landing 20 line carries those figures and words')
head = api(R + 'commits/main')['sha']; print('   main head now:', head)
chk(head == 'd82c422af8f4ccaeae3025e36fedefcea50b448a', 'd. main still stands at Landing 20')
# e. root's first check again, with the page and the plan taken from pab71
src = rt('r6/kit/out/root_l21/root_check21.py')
n0 = src.count("P + 'FINAL-KIT-REPORT-DRAFT22.md'"), src.count("rt(P + 'STAGE-PLAN-R21.md')"), src.count('tot == 4436174')
assert n0 == (1, 1, 1), n0
src = src.replace("P + 'FINAL-KIT-REPORT-DRAFT22.md'", "'r6/kit/out/pab71/FINAL-KIT-REPORT-DRAFT23.md'").replace("rt(P + 'STAGE-PLAN-R21.md')", "rt('r6/kit/out/pab71/STAGE-PLAN-R21.md')").replace('tot == 4436174', 'tot == 4436743')
ns = {'__name__': 'root_check21_on_pab71'}; buf = io.StringIO()
with contextlib.redirect_stdout(buf): exec(compile(src, 'root_check21.py (page and plan from pab71)', 'exec'), ns)
out = buf.getvalue().splitlines()
for l in out:
    if l.startswith('FAULT') or l.startswith('ok    e.') or l.startswith('ok    b. no bin') or l.startswith('FINDINGS'): print('   | ' + l[:230])
chk(out[-1] == 'FINDINGS 0' and not ns['F'], 'e. root\'s first check, run on draft 23 and the new plan: FINDINGS 0')
# f. the plan's rows against pab70's plan, and the commit message
rowre = r'(?m)^\| (Rouge[^|]*?) \| `([0-9a-f]{64})` \| ([\d,]+) \| ([^|]*?) \| `([^`]*)` \|'
ra = re.findall(rowre, rt(A + 'STAGE-PLAN-R21.md')); rbb = re.findall(rowre, rt(B + 'STAGE-PLAN-R21.md'))
dif = [(x, y) for x, y in zip(ra, rbb) if x != y]
chk(len(ra) == len(rbb) == 15 and [x[0] for x in ra] == [y[0] for y in rbb] and len(dif) == 1 and dif[0][1][4] == 'out/pab71/FINAL-KIT-REPORT-DRAFT23.md', 'f. the plan: the same 15 landed names in the same order; one row differs, the report, now from pab71')
chk(all(os.stat(W + 'r6/kit/' + r[4]).st_nlink == 1 for r in rbb), 'f. every file the plan links has link count 1 now')
cm = rt(B + 'COMMIT-MSG-R21.txt')
chk(cm.rstrip('\n').split('\n')[-1] == 'Co-authored-by: Perplexity <noreply@perplexity.ai>' and cm.count('Co-authored-by:') == 1 and 'draft 23' in cm and 'd82c422af8f4ccaeae3025e36fedefcea50b448a' in cm and '15 new files, 4,436,743 B' in cm, 'f. the commit message: trailer once and last, names draft 23, the base and 15 files of 4,436,743 B')
print('FINDINGS', len(F))
