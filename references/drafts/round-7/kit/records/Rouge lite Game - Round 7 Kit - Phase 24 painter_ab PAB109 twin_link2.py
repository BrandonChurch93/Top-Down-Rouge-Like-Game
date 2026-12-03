#!/usr/bin/env python3
"""twin_link2.py (PAB109 draft, painter_ab, for root). Replace each twin of a plan row by a hard link to the clone's file.
usage: PLAN=<tsv> [DRYRUN=1] [WS=/home/user/workspace] python3 -B twin_link2.py
The plan (TWIN-PLAN-10.tsv) has a header and rows: on_disk, bytes, sha256, clone (game/...), twin (path under WS), tab-separated.
1. Check every row before any change; at one disagreement STOP (exit 3), list them all, change nothing:
   the clone path lies under game/ and is a regular file; the twin lies under WS, not under game/, r6/state/ or rr6-deploy/, and
   not on a closed path (seat, score, root_only, root_view, ROOT-ONLY, QUAL-); both on one file system; the twin is a regular
   file with exactly one link; both files, each read whole, have the plan's bytes and sha256, and equal bytes. A row whose twin
   is already the clone's inode is done and is passed over (a second run does nothing).
2. With DRYRUN=1 print the counts and the blocks a real run frees, and write nothing.
3. Else per row: hard link the clone's file under a new name beside the twin (.<name>.twinlink2.tmp), then rename it over the
   twin. The clone's file is never opened for writing: it keeps its inode, its bytes, its mode and its mtime (its ctime and link
   count change, as for any hard link). The twin takes the clone file's inode, mode and times.
Prints the bytes freed as blocks (st_blocks x 512 of each replaced twin) and statvfs free before and after. exit 0 = done.
"""
import hashlib, os, re, stat, sys, shutil
WS = os.environ.get('WS', '/home/user/workspace').rstrip('/') + '/'
PLAN = os.environ.get('PLAN'); DRY = os.environ.get('DRYRUN') == '1'
CLOSED = re.compile(r'seat|score|root_only|root_view|ROOT-ONLY|QUAL-', re.I)
def main():
    if not PLAN or not os.path.isfile(PLAN):
        print('STOP: PLAN= names no file'); return 3
    lines = open(PLAN, encoding='utf-8', errors='surrogateescape').read().split('\n')
    if not lines or lines[0] != 'on_disk\tbytes\tsha256\tclone\ttwin':
        print('STOP: the plan has not the header on_disk, bytes, sha256, clone, twin'); return 3
    rows, bad, done, todo = [], [], 0, []
    for i, l in enumerate(lines[1:], 2):
        if not l: continue
        f = l.split('\t')
        if len(f) != 5 or not f[0].isdigit() or not f[1].isdigit() or not re.fullmatch(r'[0-9a-f]{64}', f[2]):
            bad.append('line %d: not a row' % i); continue
        rows.append((i, int(f[0]), int(f[1]), f[2], f[3], f[4]))
    twins = [r[5] for r in rows]
    if len(set(twins)) != len(twins): bad.append('a twin is named on more than one row')
    for i, od, b, s, c, t in rows:
        why = []
        if not c.startswith('game/') or '/../' in '/' + c + '/' : why.append('clone path not under game/')
        if t.startswith(('game/', 'r6/state/', 'rr6-deploy/')) or t.startswith('/') or '/../' in '/' + t + '/': why.append('twin path not allowed')
        if CLOSED.search(t): why.append('twin on a closed path')
        if why: bad.append('line %d: %s' % (i, '; '.join(why))); continue
        C, T = WS + c, WS + t
        try: cs, ts = os.lstat(C), os.lstat(T)
        except OSError as e: bad.append('line %d: %s' % (i, e)); continue
        if not stat.S_ISREG(cs.st_mode): bad.append('line %d: clone file not a regular file' % i); continue
        if (cs.st_dev, cs.st_ino) == (ts.st_dev, ts.st_ino): done += 1; continue
        if not stat.S_ISREG(ts.st_mode): bad.append('line %d: twin not a regular file' % i); continue
        if cs.st_dev != ts.st_dev: bad.append('line %d: not on one file system' % i); continue
        if ts.st_nlink != 1: bad.append('line %d: twin has %d links' % (i, ts.st_nlink)); continue
        if os.path.lexists(os.path.join(os.path.dirname(T), '.' + os.path.basename(T) + '.twinlink2.tmp')): bad.append('line %d: the temporary name is taken' % i); continue
        cd, td = open(C, 'rb').read(), open(T, 'rb').read()
        e = []
        if len(cd) != b or hashlib.sha256(cd).hexdigest() != s: e.append('clone file differs from the plan')
        if len(td) != b or hashlib.sha256(td).hexdigest() != s: e.append('twin differs from the plan')
        if cd != td: e.append('the two differ')
        if e: bad.append('line %d: %s' % (i, '; '.join(e))); continue
        todo.append((i, od, ts.st_blocks * 512, C, T, ts))
    print('plan %s: %d rows; already linked %d; to link %d; blocks to free %s B (plan says %s B for them)' % (
        PLAN, len(rows), done, len(todo), format(sum(x[2] for x in todo), ','), format(sum(x[1] for x in todo), ',')))
    if bad:
        print('STOP: %d disagreement(s) between the plan and the disk; nothing changed' % len(bad))
        for x in bad[:50]: print('  ' + x)
        if len(bad) > 50: print('  (%d more)' % (len(bad) - 50))
        return 3
    if DRY:
        print('DRYRUN=1: nothing changed'); return 0
    f0 = shutil.disk_usage(WS).free; freed = n = 0
    for i, od, blk, C, T, ts in todo:
        t2 = os.lstat(T)
        if (t2.st_ino, t2.st_size, t2.st_mtime_ns, t2.st_nlink) != (ts.st_ino, ts.st_size, ts.st_mtime_ns, 1):
            print('STOP at line %d: the twin changed since the check; %d linked so far (%s B), the rest untouched; a rerun checks again' % (i, n, format(freed, ',')))
            return 4
        tmp = os.path.join(os.path.dirname(T), '.' + os.path.basename(T) + '.twinlink2.tmp')
        os.link(C, tmp); os.rename(tmp, T)
        n += 1; freed += blk
    f1 = shutil.disk_usage(WS).free
    print('linked %d twin(s); blocks freed %s B; free on the file system %s -> %s B (%s)' % (n, format(freed, ','), format(f0, ','), format(f1, ','), format(f1 - f0, '+,')))
    return 0
if __name__ == '__main__':
    sys.exit(main())
