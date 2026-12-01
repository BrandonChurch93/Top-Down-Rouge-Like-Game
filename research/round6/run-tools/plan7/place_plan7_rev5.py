#!/usr/bin/env python3
"""place_plan7.py - place the STAGE-PLAN-7 rows that stage7.py does not take (column by = place_plan7).

Written by painter_ab for root (PAB39); revision 4 for landing 23 (PAB44); revision 5 (PAB46): pins LANDED.b18b, Mon Nov 30 2026. Under PAB44
painter_ab does not run it at all, because it walks the working tree (game/); root runs the dry run and
the real run. It runs no git command.

Usage:
    python3 r6/kit/out/pab44/place_plan7.py              # dry run (the default): prints, writes nothing
    DRYRUN=0 python3 r6/kit/out/pab44/place_plan7.py     # places the rows (root only)
Environment: PLAN=<tsv> (default r6/kit/STAGE-PLAN-7.tsv), GAME=<repo> (default /home/user/workspace/game),
LANDED_READ=<sha256> (places the block 1 LANDED.b18 rows only when it equals 79357a12...).

Per row: hard link where source and target share a filesystem; copy and verify sha256 where they do
not (the /dev/shm sources). A row whose state says it changes a landed file is always written as a
copy to a new inode (temp file in the target folder, sha256 verified, then renamed over the old name),
never written through the old file or its links.

Refused rows (listed as REFUSE, never placed, not a failure): marked "held: ...", marked "after PCD17"
while r6/marks/out/pcd17/M0B-TILES-CHECK.md is not there, marked "after painter_cd reads LANDED.b18"
while LANDED_READ is not the sha256 of LANDED.b18 (below), or marked "left out".
Checks (any failure: nothing is written, exit 3):
  target outside the four folders gitland7 lands; target exists with other bytes and the row does
  not change a landed file; a name clash (inside the plan, or with a file of the working tree, letter
  case ignored); source missing or not the plan's bytes and sha256; a pinned target (LANDED.json:
  only LANDED.b18, sha256 79357a12...) given any other digest; free disk under 1,450 MiB now or
  after the copies.
"""
import csv, hashlib, os, shutil, sys, collections

W = '/home/user/workspace'
PLAN = os.environ.get('PLAN', W + '/r6/kit/STAGE-PLAN-7.tsv')
GAME = os.environ.get('GAME', W + '/game')
DRY = os.environ.get('DRYRUN', '1') != '0'
FLOOR = 1450 * 1024 * 1024
FOLDERS = ('references/drafts/round-6/', 'research/round6/run-tools/', 'references/drafts/round-7/kit/', 'references/kit/parts/')
PCD17 = W + '/r6/marks/out/pcd17/M0B-TILES-CHECK.md'
B18 = 'a85611e64712a4a16e3a8e45d5258582842f68667144af1c479be35d16ab71a7'  # revision 5: LANDED.b18b (the name B18 is kept)
LREAD = 'after painter_cd reads LANDED.b18b'
LANDED_READ = os.environ.get('LANDED_READ', '')
# revision 5 (PAB46): the only LANDED file to place is LANDED.b18b (LANDED.b18 plus evidenceOnly on the four take 2 entries).
# revision 4 (PAB44): the only LANDED file to place was LANDED.b18 (r3 de1d44ae plus UI86 plate 1 take 3);
# any other digest (r3 de1d44ae..., r2 cd8c9fb4..., r1 62c1a6fa...) is refused.
PINNED = {'references/drafts/round-6/LANDED.json': B18}


def sha256(p):
    h = hashlib.sha256()
    with open(p, 'rb') as f:
        for b in iter(lambda: f.read(1 << 20), b''):
            h.update(b)
    return h.hexdigest()


def main():
    print('place_plan7.py  plan=%s  game=%s  mode=%s' % (os.path.relpath(PLAN, W), GAME, 'DRYRUN' if DRY else 'PLACE'))
    rows = list(csv.DictReader(open(PLAN, encoding='utf-8'), delimiter='\t', quoting=csv.QUOTE_NONE))
    errs, refused, todo, have = [], [], [], []
    # name clashes inside the plan (every row, all kinds)
    cnt = collections.Counter(r['repo_path'].lower() for r in rows)
    for k, n in cnt.items():
        if n > 1:
            errs.append('name clash inside the plan (%d rows): %s' % (n, k))
    # working-tree names of the four folders, letter case ignored
    wt = collections.defaultdict(set)
    for fo in FOLDERS:
        base = os.path.join(GAME, fo)
        for root, dirs, files in os.walk(base):
            for f in files + dirs:
                rel = os.path.relpath(os.path.join(root, f), GAME)
                wt[rel.lower()].add(rel)
    dev_game = os.stat(GAME).st_dev
    copy_b = 0
    for r in rows:
        if r['by'] != 'place_plan7':
            if r['by'] == 'held' or r['mark'].startswith('held'):
                refused.append((r, r['mark'] or 'held'))
            continue
        mark = r['mark']
        if mark.startswith('held') or mark == 'left out':
            refused.append((r, mark)); continue
        if mark == 'after PCD17' and not os.path.isfile(PCD17):
            refused.append((r, 'after PCD17 (r6/marks/out/pcd17/M0B-TILES-CHECK.md not there)')); continue
        if mark == LREAD and LANDED_READ != B18:
            refused.append((r, LREAD + ' (set LANDED_READ=%s after the read)' % B18)); continue
        rp = r['repo_path']
        if (not rp.startswith(FOLDERS) or '..' in rp.split('/') or rp.startswith('/')
                or '//' in rp or rp.startswith('references/approved')):
            errs.append('target outside the four folders: %s' % rp); continue
        if rp in PINNED and r['sha256'] != PINNED[rp]:
            errs.append('refused: %s may only be placed with sha256 %s; the plan gives %s' % (rp, PINNED[rp], r['sha256'])); continue
        src = r['source_path'] if r['source_path'].startswith('/') else os.path.join(W, r['source_path'])
        if not os.path.isfile(src) or os.path.islink(src):
            errs.append('source missing or not a plain file: %s' % r['source_path']); continue
        if os.path.getsize(src) != int(r['bytes']) or sha256(src) != r['sha256']:
            errs.append('source is not the plan\'s bytes: %s' % r['source_path']); continue
        others = wt.get(rp.lower(), set()) - {rp}
        if others:
            errs.append('name clash by letter case: %s with %s' % (rp, sorted(others)[0])); continue
        tgt = os.path.join(GAME, rp)
        # no symlink anywhere on the way to the target
        p, bad = GAME, False
        for part in rp.split('/')[:-1]:
            p = os.path.join(p, part)
            if os.path.islink(p) or (os.path.exists(p) and not os.path.isdir(p)):
                bad = True
        if bad:
            errs.append('a folder on the way is a link or a file: %s' % rp); continue
        changes = r['state'].startswith('changes a landed file')
        if os.path.lexists(tgt):
            if os.path.islink(tgt) or not os.path.isfile(tgt):
                errs.append('target is not a plain file: %s' % rp); continue
            if sha256(tgt) == r['sha256']:
                have.append(r); continue
            if not changes:
                errs.append('target exists with other bytes: %s' % rp); continue
            how = 'copy (new inode over a changed landed file)'
        elif changes:
            how = 'copy (new inode; the landed file is not in the working tree)'
        else:
            how = 'link' if os.stat(src).st_dev == dev_game else 'copy'
        if how != 'link':
            copy_b += int(r['bytes'])
        todo.append((r, src, tgt, how))

    for r, src, tgt, how in todo:
        print('%-4s  %s -> game/%s' % ('LINK' if how == 'link' else 'COPY', r['source_path'], r['repo_path']))
    for r in have:
        print('HAVE  game/%s (same bytes, not placed again)' % r['repo_path'])
    for r, why in refused:
        print('REFUSE  %s  [%s]' % (r['repo_path'], why))
    free = shutil.disk_usage(GAME).free
    if free < FLOOR:
        errs.append('free disk %d B is under 1,450 MiB' % free)
    elif free - copy_b < FLOOR:
        errs.append('free disk after the copies would be %d B, under 1,450 MiB' % (free - copy_b))
    nl = sum(1 for t in todo if t[3] == 'link')
    print('---')
    for e in errs:
        print('CHECK FAILED  ' + e)
    print('rows in plan %d  for place_plan7 %d  refused %d  already there %d' % (
        len(rows), sum(r['by'] == 'place_plan7' for r in rows), len(refused), len(have)))
    print('rows placed %d  links %d  copies %d  bytes %s (copied %s)  free disk %s B (floor 1,450 MiB = %s B)' % (
        len(todo), nl, len(todo) - nl, format(sum(int(t[0]['bytes']) for t in todo), ','), format(copy_b, ','),
        format(free, ','), format(FLOOR, ',')))
    print('checks failed: %d' % len(errs))
    if errs:
        print('STOP: nothing written.'); return 3
    if DRY:
        print('DRYRUN: nothing written (rows placed above are what DRYRUN=0 would place).'); return 0

    if shutil.disk_usage(GAME).free - copy_b < FLOOR:
        print('STOP: free disk under the floor; nothing written.'); return 3
    done = 0
    for r, src, tgt, how in todo:
        d = os.path.dirname(tgt)
        if not os.path.isdir(d):
            base = next(os.path.join(GAME, f) for f in FOLDERS if r['repo_path'].startswith(f))
            if not os.path.isdir(base):
                print('STOP: %s does not exist; placed %d' % (base, done)); return 4
            os.makedirs(d)
        if how == 'link':
            os.link(src, tgt)
        else:
            tmp = os.path.join(d, '.place_plan7.%d.tmp' % os.getpid())
            shutil.copyfile(src, tmp)
            if sha256(tmp) != r['sha256']:
                os.unlink(tmp); print('STOP: copy sha256 differs: %s; placed %d' % (r['repo_path'], done)); return 5
            os.replace(tmp, tgt)
        if sha256(tgt) != r['sha256']:
            print('STOP: placed file sha256 differs: %s; placed %d' % (r['repo_path'], done)); return 5
        done += 1
    print('placed %d rows; free disk %s B' % (done, format(shutil.disk_usage(GAME).free, ',')))
    return 0


if __name__ == '__main__':
    sys.exit(main())
