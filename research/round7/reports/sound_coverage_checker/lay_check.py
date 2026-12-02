#!/usr/bin/env python3
"""lay_check.py <copy of the writer's lay> <copy of the build> [outdir]
The file list of the lay of the sound plan: what is laid where, whether each laid file is the file of the build,
whether SOUND.md names the files of game-plan/sound/, and whether every file SOUND.md names in code marks can be found.
Writes <outdir>/lay.tsv and <outdir>/lay_names.tsv. Read only; `git cat-file -e` on /tmp/dk_integrate changes nothing."""
import sys, os, re, hashlib, collections, subprocess
from lib import write_tsv, GP, PLAN
lay = sys.argv[1].rstrip('/'); build = sys.argv[2].rstrip('/')
out = sys.argv[3] if len(sys.argv) > 3 else 'out_' + os.path.basename(build)
def sha(p): return hashlib.sha256(open(p, 'rb').read()).hexdigest()
files = sorted(os.path.relpath(os.path.join(d, f), lay) for d, _, fs in os.walk(lay) for f in fs)
REC = 'research/round7/reports/sound_plan_writer/'
def folder(p): return 'game-plan/SOUND.md' if p == 'game-plan/SOUND.md' else ('game-plan/sound/' if p.startswith('game-plan/sound/') else (REC if p.startswith(REC) else 'elsewhere'))
rows = []; cnt = collections.Counter(); eq = collections.Counter(); big = []
S = open(os.path.join(lay, 'game-plan/SOUND.md'), encoding='utf-8').read()
para = next((l for l in S.split('\n') if l.startswith('Where the files are')), '')
named1 = set(re.findall(r'`([^`]+)`', para))
for p in files:
    full = os.path.join(lay, p); fo = folder(p); cnt[fo] += 1; size = os.path.getsize(full)
    if size > 1000000: big.append(p)
    rel = p[len('game-plan/sound/'):] if fo == 'game-plan/sound/' else (p[len(REC):] if fo == REC else os.path.basename(p))
    bp = os.path.join(build, rel)
    same = 'not in my copy of the build' if not os.path.isfile(bp) else ('byte-equal' if sha(bp) == sha(full) else 'DIFFERS')
    eq[same] += 1
    n1 = ('named' if rel in named1 else 'NOT NAMED') if fo == 'game-plan/sound/' else ''
    rows.append([p, fo, size, sha(full)[:16], same, n1])
write_tsv(os.path.join(out, 'lay.tsv'), ['file', 'folder', 'bytes', 'sha256_first_16', 'against_my_copy_of_the_build', 'named_in_section_1_of_SOUND.md'], rows)
print('files of the lay: %d | %s' % (len(files), '; '.join('%s %d' % kv for kv in sorted(cnt.items()))))
print('bytes together: %d | largest: %s | over 1 MB: %d' % (sum(r[2] for r in rows), max(rows, key=lambda r: r[2])[0] + ' %d' % max(r[2] for r in rows), len(big)))
print('against my copy of the build:', dict(eq))
for r in rows:
    if r[4] == 'DIFFERS' or r[5] == 'NOT NAMED': print('   ', r[0], '|', r[4], '|', r[5])
insound = set(p[len('game-plan/sound/'):] for p in files if p.startswith('game-plan/sound/'))
print('files of game-plan/sound/ not named in the paragraph `Where the files are`: %d | names of the paragraph that are no file of the lay: %s' % (
    sum(1 for r in rows if r[5] == 'NOT NAMED'), sorted(n for n in named1 if re.search(r'\.(tsv|py|json|txt)$', n) and n not in insound) or 'none'))
print('sha256 of game-plan/SOUND.md of the lay: %s | of SOUND.md of my copy of the build: %s' % (sha(os.path.join(lay, 'game-plan/SOUND.md')), sha(os.path.join(build, 'SOUND.md'))))
print('lines of SOUND.md that hold a path of this machine (/home/, /tmp/, /root/): %d' % sum(1 for l in S.split('\n') if re.search(r'(?<![\w.])/(home|tmp|root)/', l)))
# every file name in code marks in SOUND.md: where is it?
gpfiles = {}
for d, _, fs in os.walk(GP):
    for f in fs: gpfiles.setdefault(f, []).append(os.path.relpath(os.path.join(d, f), GP))
def atcommit(path):
    if os.path.exists(os.path.join(PLAN, path)): return True
    try: return subprocess.run(['git', '-C', '/tmp/dk_integrate', 'cat-file', '-e', '5cf695e2:' + path], capture_output=True).returncode == 0
    except Exception: return False
R7 = '/home/user/workspace/dk_decisions/round7/'   # the folders of the helpers on this machine
reports = collections.defaultdict(list)
try:
    for l in subprocess.run(['git', '-C', '/tmp/dk_integrate', 'ls-tree', '-r', '--name-only', '5cf695e2', 'research/round7/reports/'], capture_output=True, text=True).stdout.split('\n'):
        q = l.split('/')
        if len(q) == 5: reports[q[4]].append(q[3])
except Exception: pass
helpers_named = sorted(set(re.findall(r'`(\w+_(?:reader|researcher|checker|writer))/', S)))
names = collections.Counter(re.findall(r'`([\w./-]+\.(?:tsv|py|json|txt|md))`', S))
nrows = []; where = collections.Counter()
for nme, k in sorted(names.items()):
    if nme in insound: w = 'the lay, game-plan/sound/'
    elif nme in ('SOUND.md', 'game-plan/SOUND.md'): w = 'the lay, game-plan/SOUND.md'
    elif REC + nme in files or nme in files: w = 'the lay, the record'
    elif nme.startswith('research/round7/reports/sound_plan_writer/') : w = 'NOT FOUND in the record of the lay'
    elif nme.startswith('research/round7/reports/sound_coverage_checker/') or nme.startswith('sound_coverage_checker/') or nme.startswith('research/round7/reports/sound_numbers_checker/') or nme.startswith('sound_numbers_checker/'): w = 'a sheet of a checker, laid by Project Planner with the record of that checker'
    elif nme in gpfiles or os.path.exists(os.path.join(GP, nme)) or (nme.startswith('game-plan/') and os.path.exists(os.path.join(PLAN, nme))): w = 'the plan at 5cf695e2, game-plan/'
    elif atcommit(nme): w = 'the repo at 5cf695e2'
    elif '/' in nme and any(atcommit(pre + nme) for pre in ('research/round7/reports/', 'research/', 'research/round7/', 'game-plan/')): w = 'the repo at 5cf695e2, under research/ or game-plan/'
    elif '/' not in nme and reports.get(nme): w = 'the repo at 5cf695e2, research/round7/reports/' + reports[nme][0] + '/'
    elif os.path.exists(os.path.join(R7, nme)) or os.path.exists(os.path.join(R7, nme.replace('research/round7/', ''))) or any(os.path.exists(os.path.join(R7, h, nme)) for h in helpers_named):
        w = 'NOT AT 5cf695e2 and not in the lay of the writer; it stands on this machine in the folder of its helper (for the lay of Project Planner)'
    elif os.path.exists(os.path.join(os.path.dirname(R7.rstrip('/')), '..', nme)) or os.path.exists(os.path.join('/home/user/workspace', nme)): w = 'outside this repo (it stands on this machine beside the project)'
    else: w = 'NOT FOUND'
    where[w] += 1; nrows.append([nme, k, w])
write_tsv(os.path.join(out, 'lay_names.tsv'), ['name_in_code_marks_in_SOUND.md', 'times', 'where_it_stands'], nrows)
print('file names in code marks in SOUND.md: %d distinct' % len(names))
for w, k in where.most_common(): print('   %4d  %s' % (k, w))
for r in nrows:
    if r[2].startswith('NOT') or r[2].startswith('outside'): print('    %s (%d times): %s' % (r[0], r[1], r[2][:60]))
for f in ('rulings/SND-15.received.txt', 'rulings/SND-16.received.txt'):
    p = os.path.join(lay, REC + f)
    if os.path.exists(p):
        l1 = open(p, encoding='utf-8').read().split('\n')[0]
        print('   %s: %d bytes; first line holds a time: %s | %s' % (f, os.path.getsize(p), 'yes' if re.search(r'\d{1,2}:\d\d (AM|PM)', l1) else 'NO', l1[:110]))
    else: print('   %s: NOT IN THE LAY' % f)
# what the repo at 5cf695e2 already holds in the record folder of the writer, against the record of the lay
try:
    ls = subprocess.run(['git', '-C', '/tmp/dk_integrate', 'ls-tree', '-r', '-l', '5cf695e2', REC], capture_output=True, text=True).stdout.strip().split('\n')
    at = {l.split('\t')[1][len(REC):]: l.split('\t')[0].split()[-1] for l in ls if '\t' in l}
except Exception: at = {}
layrec = set(p[len(REC):] for p in files if p.startswith(REC))
srows = []
for f, size in sorted(at.items()):
    inlay = f in layrec
    twin = 'game-plan/SOUND.md' if f == 'SOUND.md' else ('game-plan/sound/' + f if f in insound else '')
    srows.append([REC + f, size, 'in the record of the lay' if inlay else 'NOT in the record of the lay: it stays in the repo as it stood at 5cf695e2 unless the commit removes it', twin])
write_tsv(os.path.join(out, 'lay_stale.tsv'), ['file_in_the_repo_at_5cf695e2', 'bytes_at_the_commit', 'against_the_lay', 'the_same_name_is_laid_at'], srows)
notin = [r for r in srows if r[2].startswith('NOT')]
print('the repo at 5cf695e2 holds %d files in %s: %d are in the record of the lay, %d are not; of those, %d carry a name that the lay puts in game-plan/ (two files of one name in the repo)' % (
    len(srows), REC, len(srows) - len(notin), len(notin), sum(1 for r in notin if r[3])))
print('   not in the lay:', ', '.join('%s (%s)' % (r[0][len(REC):], r[1]) for r in notin))
