#!/usr/bin/env python3
"""Dry look at the helpers' folders for the final push: files and bytes by kind, and what is tracked already.
Usage: manifest_helpers.py [worktree]   (default /tmp/dk_integrate). Writes nothing but manifest_helpers.tsv beside itself."""
import os, sys, subprocess, hashlib, collections
SRC = '/home/user/workspace/dk_decisions/round7'
WT = sys.argv[1] if len(sys.argv) > 1 else '/tmp/dk_integrate'
PIC = {'.png', '.webp', '.jpg', '.jpeg', '.gif'}
TXT = {'.md', '.json', '.tsv', '.txt', '.py', '.sh', '.html', '.csv', '.patch', '.jsonl', '.log', '.err', '.yaml', '.yml', '.css', '.js', '.svg', '.diff', '.out', '.ini', '.cfg', ''}
tracked = set(subprocess.check_output(['git', '-C', WT, 'ls-files', 'research/round7'], text=True).split('\n'))
rows = []
tot = collections.Counter()
for h in sorted(os.listdir(SRC)):
    p = os.path.join(SRC, h)
    if not os.path.isdir(p) or h == 'lead':
        continue
    c = collections.Counter()
    for dp, dn, fn in os.walk(p):
        dn[:] = [d for d in dn if d != '__pycache__']
        for f in fn:
            if f.endswith('.pyc'):
                continue
            fp = os.path.join(dp, f)
            if os.path.islink(fp):
                c['links'] += 1
                continue
            sz = os.path.getsize(fp)
            ext = os.path.splitext(f)[1].lower()
            kind = 'pic' if ext in PIC else ('txt' if ext in TXT else 'other')
            rel = 'research/round7/reports/%s/%s' % (h, os.path.relpath(fp, p))
            c[kind + '_n'] += 1
            c[kind + '_b'] += sz
            if rel in tracked:
                c['tracked_n'] += 1
            if sz > 5 * 1024 * 1024:
                c['big_n'] += 1
                c['big_b'] += sz
            if kind == 'other':
                c['other_ext:' + ext] += 1
    rows.append((h, c))
    for k, v in c.items():
        if not k.startswith('other_ext'):
            tot[k] += v
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'manifest_helpers.tsv')
with open(out, 'w') as f:
    f.write('helper\ttxt_n\ttxt_MB\tpic_n\tpic_MB\tother_n\tother_MB\ttracked_n\tbig_n\tbig_MB\tother_exts\n')
    for h, c in rows:
        ex = ' '.join('%s:%d' % (k.split(':', 1)[1], v) for k, v in c.items() if k.startswith('other_ext'))
        f.write('%s\t%d\t%.1f\t%d\t%.1f\t%d\t%.1f\t%d\t%d\t%.1f\t%s\n' % (h, c['txt_n'], c['txt_b'] / 1e6, c['pic_n'], c['pic_b'] / 1e6, c['other_n'], c['other_b'] / 1e6, c['tracked_n'], c['big_n'], c['big_b'] / 1e6, ex))
print('helpers', len(rows), 'txt %d files %.1f MB; pic %d files %.1f MB; other %d files %.1f MB; tracked already %d; over 5 MB: %d files %.1f MB' % (tot['txt_n'], tot['txt_b'] / 1e6, tot['pic_n'], tot['pic_b'] / 1e6, tot['other_n'], tot['other_b'] / 1e6, tot['tracked_n'], tot['big_n'], tot['big_b'] / 1e6))
print('written', out)
