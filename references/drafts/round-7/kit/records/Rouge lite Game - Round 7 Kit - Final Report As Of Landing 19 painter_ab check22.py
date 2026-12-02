# check22.py - painter_ab's own checks on draft 22 and the path as of landing 19. Proved first on made-up faults (SELFTEST=1).
import os, re, sys, csv, collections, hashlib
W = '/home/user/workspace/r6/kit/'; O = W + 'out/pab70/'
BMD = W + 'out/root_r17/land_r17b/Rouge lite Game - Round 7 Kit - Final Report As Of Landing 16 painter_ab.md'
BTS = W + 'out/root_r17/land_r17b/Rouge lite Game - Round 7 Kit - Final Report As Of Landing 16 painter_ab - Data.tsv'
BPM = W + 'out/root_r17/land_r17b/Rouge lite Game - Round 7 Kit - Path To Done As Of Landing 16 painter_ab.md'
BPT = W + 'out/root_r17/land_r17b/Rouge lite Game - Round 7 Kit - Path To Done As Of Landing 16 painter_ab - Data.tsv'
PICKS = W + 'ROOT-PICKS-376-ON.md'
SRC = [W + 'out/root_pg/land17/land_a/', W + 'out/root_pg/land17/land_b/', W + 'redraw/inbox/x_mail_dec2/', W + 'redraw/inbox/x_kba_REDRAW-58/', '/home/user/workspace/r6/pp/in/', W + 'out/pcd41/']
def run(md, ts, pm, pt):
    F = []
    base = open(BMD, encoding='utf-8').read().split('\n'); new = md.split('\n')
    # 1. the kept body: every base line from line 3 on is in the new md, in order, except the B rows of the changed entries and the two B intro lines
    try: k = new.index('Draft 21, kept (its text from here down, as landed; its own "as of landing 16" words are history).')
    except ValueError: F.append('no kept marker'); k = 0
    kept = new[k + 2:]
    if len(kept) != len(base) - 2: F.append('kept body has %d lines, base %d' % (len(kept), len(base) - 2))
    allowed = {'3.18', '3.25', '3.7', 'O7', 'O9F', '1.12', 'A1.1', 'RI.8'}
    diff = []
    for a, b in zip(base[2:], kept):
        if a == b: continue
        ida = a[2:].split(' | ')[0] if a.startswith('| ') else None
        if ida in allowed or a.startswith("The full list of every entry's takes") or a.startswith('One row for each of the 136 entry rows'): diff.append(ida or a[:20]); continue
        if a.replace('(pass 15, MEASURED', '(pass 16, MEASURED').replace('the ledger (pass 15)', 'the ledger (pass 16)') == b: continue
        F.append('unnamed change: ' + a[:60])
    # 2. bins in the kept tables equal the base
    def bins(lines):
        return [(l.split(' | ')[0], l.split(' | ')[2]) for l in lines if l.startswith('| ') and not l.startswith('|---') and len(l.split(' | ')) > 3]
    if bins(base[2:]) != bins(kept): F.append('a bin differs from draft 21')
    # 3. counts written in the head
    if 'passed 42, fault 48, not judged 168' not in md or 'passed 0, fault 17, not judged 154' not in md or 'passed 6; fault 10; not judged 15' not in md: F.append('head counts')
    # 4. quotes: every "MEASURED..." quote in section b is a substring of a source file
    src = ''
    for d in SRC:
        for f in os.listdir(d):
            p = d + f
            if os.path.isfile(p) and os.path.getsize(p) < 3_000_000 and (f.endswith('.txt') or f.endswith('.md') or f.endswith('.tsv')):
                src += open(p, encoding='utf-8', errors='replace').read().replace('\n', ' ') + '\n'
    sec = md[md.find('## b. Pieces'):md.find("## Root's picks 385")]
    qs = re.findall(r'"((?:MEASURED|What did not work|KBA-REDRAW-58 \\\|)[^"]*)"', sec)
    if len(qs) < 16: F.append('too few quotes found: %d' % len(qs))
    for q in qs:
        q2 = q.replace('\\|', '|')
        if q2 not in src: F.append('quote not in source: ' + q2[:60])
    # 5. picks copied whole
    pk = {int(m.group(1)): m.group(2) for m in re.finditer(r'^- (\d+)\. (.*)$', open(PICKS, encoding='utf-8').read(), re.M)}
    for m in re.finditer(r'^- (\d+)\. (.*)$', md[md.find("## Root's picks 385"):md.find('## The nine K that owe a cutter measure, as of landing 19')], re.M):
        if pk.get(int(m.group(1))) != m.group(2): F.append('pick %s not copied whole' % m.group(1))
    # 6. data tsv: same row count and bins as the base
    bt = [l.split('\t') for l in open(BTS, encoding='utf-8', newline='').read().split('\n')]
    nt = [l.split('\t') for l in ts.split('\n')]
    if len(bt) != len(nt) or [tuple(r[:4]) for r in bt] != [tuple(r[:4]) for r in nt]: F.append('data tsv rows or bins differ')
    # 7. path: same ids and owners
    def pr(t): return [tuple(l.split('\t')[:3]) for l in t.split('\n') if l]
    if pr(open(BPT, encoding='utf-8', newline='').read()) != pr(pt): F.append('path rows or owners differ')
    return F
md = open(O + 'FINAL-KIT-REPORT-DRAFT22.md', encoding='utf-8').read(); ts = open(O + 'FINAL-KIT-REPORT-DRAFT22.tsv', encoding='utf-8', newline='').read()
pm = open(O + 'PATH-TO-DONE-L19.md', encoding='utf-8').read(); pt = open(O + 'PATH-TO-DONE-L19.tsv', encoding='utf-8', newline='').read()
if os.environ.get('SELFTEST'):
    faults = {
     'bin moved': (md.replace('| 1.1 | card.frame.default | not judged |', '| 1.1 | card.frame.default | passed |', 1), ts, pm, pt),
     'kept line changed': (md.replace('RI.28b, the struck heart, stays a draft (Project Planner proposal, 8:15 AM MT).', 'RI.28b stays.', 1), ts, pm, pt),
     'quote altered': (md.replace('98 px below the 729 px brief minimum', '97 px below the 729 px brief minimum', 1), ts, pm, pt),
     'pick cut': (md.replace(re.search(r'^- 391\. .*$', md, re.M).group(0), '- 391. bar.boss.dread: yes.', 1), ts, pm, pt),
     'count wrong': (md.replace('passed 42, fault 48, not judged 168', 'passed 43, fault 48, not judged 168'), ts, pm, pt),
     'tsv bin': (md, ts.replace('\tnot judged\t', '\tpassed\t', 1), pm, pt),
     'path owner': (md, ts, pm, pt.replace('\nBrandon\t', '\nProject Planner\t', 1)),
    }
    caught = 0
    for k, v in faults.items():
        f = run(*v); print('SELFTEST', k, 'caught' if f else 'MISSED', f[:2]); caught += bool(f)
    print('SELFTEST caught %d of %d' % (caught, len(faults)))
    sys.exit(0 if caught == len(faults) else 1)
F = run(md, ts, pm, pt)
print('FINDINGS %d' % len(F)); [print(' -', x) for x in F]
