#!/usr/bin/env python3
"""Which pictures in the helpers' folders does a text name? Reads only; writes pics_named.tsv beside itself.
A picture counts as named when its file name stands in a plan file (tree given), in a text file of the lead's folder
(the farm left out), or in a text file of its own helper's folder; or when its folder is named whole by the plan.
Usage: pics_named.py <tree with the plan files> [worktree]"""
import os, re, sys, subprocess, collections
tree = sys.argv[1]
wt = sys.argv[2] if len(sys.argv) > 2 else '/tmp/dk_integrate'
R7 = '/home/user/workspace/dk_decisions/round7'
PIC = ('.png', '.webp', '.jpg', '.jpeg', '.gif')
TXT = ('.md', '.json', '.tsv', '.txt', '.py', '.sh', '.html', '.csv', '.jsonl', '.log')
TOK = re.compile(r'[A-Za-z0-9_.+@-]+\.(?:png|webp|jpg|jpeg|gif)')
here = os.path.dirname(os.path.abspath(__file__))


def toks(root, skip=()):
    s = set()
    for dp, dn, fn in os.walk(root):
        dn[:] = [d for d in dn if d != '__pycache__' and os.path.join(dp, d) not in skip]
        for f in fn:
            if f.lower().endswith(TXT):
                fp = os.path.join(dp, f)
                try:
                    if os.path.getsize(fp) > 30e6:
                        continue
                    t = open(fp, encoding='utf-8', errors='replace').read()
                except Exception:
                    continue
                s.update(TOK.findall(t))
    return s


plan = toks(tree)
lead = toks(os.path.join(R7, 'lead'), skip=(os.path.join(R7, 'lead', 'farm'),))
tracked = set(subprocess.check_output(['git', '-C', wt, 'ls-files', 'research/round7/reports'], text=True).split('\n'))
# folders the plan names whole
folders = set()
ct = os.path.join(here, 'cited.tsv')
if os.path.exists(ct):
    for ln in open(ct).read().split('\n')[1:]:
        c = ln.split('\t')
        if len(c) > 2 and c[1] in ('folder',) and c[0].startswith('research/round7/reports/'):
            folders.add(c[0].rstrip('/'))
rows = []
tot = collections.Counter()
with open(os.path.join(here, 'pics_named.tsv'), 'w') as out:
    out.write('helper\tfile\tbytes\ttracked\tnamed by\n')
    for h in sorted(os.listdir(R7)):
        p = os.path.join(R7, h)
        if not os.path.isdir(p) or h == 'lead':
            continue
        own = None
        c = collections.Counter()
        for dp, dn, fn in os.walk(p):
            dn[:] = [d for d in dn if d != '__pycache__']
            for f in fn:
                if not f.lower().endswith(PIC):
                    continue
                fp = os.path.join(dp, f)
                if os.path.islink(fp):
                    continue
                if own is None:
                    own = toks(p)
                rel = 'research/round7/reports/%s/%s' % (h, os.path.relpath(fp, p))
                sz = os.path.getsize(fp)
                by = []
                if f in plan:
                    by.append('plan')
                if f in lead:
                    by.append('lead')
                if f in own:
                    by.append('own')
                d = os.path.dirname(rel)
                while d.count('/') >= 3:
                    if d in folders:
                        by.append('plan folder')
                        break
                    d = os.path.dirname(d)
                tr = 'yes' if rel in tracked else 'no'
                out.write('%s\t%s\t%d\t%s\t%s\n' % (h, os.path.relpath(fp, p), sz, tr, ', '.join(by)))
                k = 'tracked' if tr == 'yes' else ('named' if by else 'unnamed')
                c[k + '_n'] += 1
                c[k + '_b'] += sz
        if c:
            rows.append((h, c))
            for k, v in c.items():
                tot[k] += v
for h, c in sorted(rows, key=lambda r: -(r[1]['named_b'] + r[1]['unnamed_b'])):
    print('%s: tracked %d/%.1fMB named %d/%.1fMB unnamed %d/%.1fMB' % (h, c['tracked_n'], c['tracked_b'] / 1e6, c['named_n'], c['named_b'] / 1e6, c['unnamed_n'], c['unnamed_b'] / 1e6))
print('ALL: tracked %d/%.1fMB named %d/%.1fMB unnamed %d/%.1fMB' % (tot['tracked_n'], tot['tracked_b'] / 1e6, tot['named_n'], tot['named_b'] / 1e6, tot['unnamed_n'], tot['unnamed_b'] / 1e6))
