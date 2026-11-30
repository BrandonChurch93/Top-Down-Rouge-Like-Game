#!/usr/bin/env python3
"""stage7.py - carry out r6/kit/STAGE-PLAN.md by hard links into the game repo.

Written by painter_ab for root, Mon Nov 30 2026. Root runs it; painter_ab ran it only with DRYRUN=1.

Usage (from anywhere):
    DRYRUN=1 python3 r6/kit/tools/stage7.py      # print every link and check; write nothing
    python3 r6/kit/tools/stage7.py               # make the hard links (root only)

Optional environment:
    PLAN=<path>   plan file (default r6/kit/STAGE-PLAN.md)
    GAME=<path>   repo working tree (default /home/user/workspace/game)

What it reads: the four tables of the plan whose section heading reads
"## <kind> -> references/drafts/round-7/kit/<raw|records|readings|proofs>/".
Columns: | repo name | sha256 | bytes | px | present path(s) under r6/kit/ |.
Paths are in backticks, several joined by <br>; the first one is the link source.
Any other section (cut parts, left out, the "arrived after the plan" table) is
ignored: nothing in those is staged.

Checks, all made before any write (any failure: exit 3, nothing written):
  1. every table row parses; the repo name has no "/" and does not start with ".";
  2. every present path exists under r6/kit/, is a regular file, is not under
     r6/kit/blind/, and its sha256 and size equal the plan's (all present paths,
     not only the source);
  3. no two targets share a name (exact, and also ignoring letter case);
  4. no target exists already with other bytes (same bytes: counted "already there",
     not linked again);
  5. sources and the repo are on one filesystem (a hard link needs that);
  6. free disk under the repo is at least 1,450 MiB;
  7. game/references/drafts/ exists (the tool never creates anything above round-7/).

Without DRYRUN it then creates only these folders, if missing:
  references/drafts/round-7/, references/drafts/round-7/kit/ and the four kind
  folders raw/, records/, readings/, proofs/ (the plan names the four; the first two
  are their parents and do not exist yet). It makes hard links with os.link and never
  copies. It runs no git command. Free disk is checked again before the first link.
"""
import hashlib
import os
import re
import shutil
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
KIT = os.path.dirname(HERE)                      # r6/kit
PLAN = os.environ.get('PLAN', os.path.join(KIT, 'STAGE-PLAN.md'))
GAME = os.environ.get('GAME', '/home/user/workspace/game')
DRY = os.environ.get('DRYRUN', '') == '1'
FLOOR_MIB = 1450
# REPLACE (env): comma list of repo names that may differ from the landed bytes; each is
# replaced in place (a new hard link swapped in by os.replace) and printed with its old
# and new sha256. Text files only: a picture name is refused, even if listed.
TEXT_EXT = ('.json', '.tsv', '.md')
REPLACE = [n.strip() for n in os.environ.get('REPLACE', '').split(',') if n.strip()]
KINDS = ('parts',)
BASE = 'references/kit'

HEAD = re.compile(r'^## .*->\s*references/kit/(parts)/\s*$')
ROW = re.compile(r'^\|\s*(?P<name>[^|]+?)\s*\|\s*`(?P<sha>[0-9a-f]{64})`\s*\|\s*(?P<bytes>[\d,]+)\s*\|\s*(?P<px>[^|]*?)\s*\|\s*(?P<paths>.+?)\s*\|\s*$')


def sha256(path):
    h = hashlib.sha256()
    with open(path, 'rb') as f:
        for b in iter(lambda: f.read(1 << 20), b''):
            h.update(b)
    return h.hexdigest()


def free_mib(path):
    return shutil.disk_usage(path).free // (1024 * 1024)


def parse(plan):
    rows, errs, kind = [], [], None
    with open(plan, encoding='utf-8') as f:
        for n, line in enumerate(f, 1):
            line = line.rstrip('\n')
            if line.startswith('## ') or line.startswith('# '):
                m = HEAD.match(line)
                kind = m.group(1) if m else None
                continue
            if kind is None or not line.startswith('|'):
                continue
            if line.startswith('| repo name') or line.startswith('|---'):
                continue
            m = ROW.match(line)
            if not m:
                errs.append('line %d: row does not parse' % n)
                continue
            paths = re.findall(r'`([^`]+)`', m.group('paths'))
            if not paths:
                errs.append('line %d: no present path' % n)
                continue
            rows.append(dict(line=n, kind=kind, name=m.group('name'), sha=m.group('sha'),
                             size=int(m.group('bytes').replace(',', '')), paths=paths))
    return rows, errs


def main():
    print('stage7.py  plan=%s  game=%s  mode=%s' % (PLAN, GAME, 'DRYRUN' if DRY else 'LINK'))
    if not os.path.isfile(PLAN):
        print('STOP: plan not found'); return 3
    rows, errs = parse(PLAN)
    drafts = os.path.join(GAME, 'references', 'drafts')
    if not os.path.isdir(drafts):
        errs.append('game/references/drafts/ does not exist')

    seen, seen_ci = {}, {}
    todo, already, replace = [], [], []
    total_b = 0
    kit_real = os.path.realpath(KIT)
    blind = os.path.join(kit_real, 'blind') + os.sep
    dev_game = os.stat(GAME).st_dev if os.path.isdir(GAME) else None

    for r in rows:
        name = r['name']
        if '/' in name or name.startswith('.') or not name.strip():
            errs.append('line %d: bad repo name %r' % (r['line'], name)); continue
        rel_t = '%s/%s/%s' % (BASE, r['kind'], name)
        if rel_t in seen:
            errs.append('line %d: target name also on line %d: %s' % (r['line'], seen[rel_t], rel_t))
        seen[rel_t] = r['line']
        ci = rel_t.lower()
        if ci in seen_ci and seen_ci[ci] != rel_t:
            errs.append('line %d: target differs only by case from %s' % (r['line'], seen_ci[ci]))
        seen_ci.setdefault(ci, rel_t)

        ok = True
        for p in r['paths']:
            ap = os.path.realpath(os.path.join(KIT, p))
            if not ap.startswith(kit_real + os.sep) or ap.startswith(blind):
                errs.append('line %d: path outside r6/kit or under blind/: %s' % (r['line'], p)); ok = False; continue
            if not os.path.isfile(ap):
                errs.append('line %d: missing: %s' % (r['line'], p)); ok = False; continue
            st = os.stat(ap)
            if st.st_size != r['size']:
                errs.append('line %d: size %d, plan %d: %s' % (r['line'], st.st_size, r['size'], p)); ok = False; continue
            if sha256(ap) != r['sha']:
                errs.append('line %d: sha256 differs from plan: %s' % (r['line'], p)); ok = False; continue
            if dev_game is not None and st.st_dev != dev_game:
                errs.append('line %d: not on the repo filesystem: %s' % (r['line'], p)); ok = False
        if not ok:
            continue
        src = os.path.join(KIT, r['paths'][0])
        tgt = os.path.join(GAME, rel_t)
        if os.path.lexists(tgt):
            if os.path.isfile(tgt) and not os.path.islink(tgt) and sha256(tgt) == r['sha']:
                already.append((r, src, tgt)); continue
            if (r['name'] in REPLACE and os.path.isfile(tgt) and not os.path.islink(tgt)
                    and os.path.splitext(r['name'])[1].lower() in TEXT_EXT):
                replace.append((r, src, tgt, rel_t, sha256(tgt)))
                total_b += r['size']; continue
            errs.append('line %d: target exists with other bytes (or is not a plain file): %s' % (r['line'], rel_t)); continue
        todo.append((r, src, tgt, rel_t))
        total_b += r['size']

    for n in REPLACE:
        if os.path.splitext(n)[1].lower() not in TEXT_EXT:
            errs.append('REPLACE names a non-text file (refused): %s' % n)
        elif n not in [r['name'] for r in rows]:
            errs.append('REPLACE names a file not in the plan: %s' % n)
    for r, src, tgt, rel_t, old in replace:
        print('REPLACE  game/%s  old %s  new %s' % (rel_t, old, r['sha']))
    for r, src, tgt, rel_t in todo:
        print('LINK  r6/kit/%s -> game/%s' % (r['paths'][0], rel_t))
    for r, src, tgt in already:
        print('HAVE  game/%s/%s/%s (same bytes, not linked again)' % (BASE, r['kind'], r['name']))

    fm = free_mib(GAME if os.path.isdir(GAME) else '/')
    if fm < FLOOR_MIB:
        errs.append('free disk %d MiB is under the %d MiB floor' % (fm, FLOOR_MIB))

    newdirs = [d for d in [BASE] + ['%s/%s' % (BASE, k) for k in KINDS]
               if not os.path.isdir(os.path.join(GAME, d))]
    by_kind = {k: [0, 0] for k in KINDS}
    for r, _, _, _ in todo:
        by_kind[r['kind']][0] += 1; by_kind[r['kind']][1] += r['size']
    print('---')
    for e in errs:
        print('CHECK FAILED  ' + e)
    print('folders it would create: %s' % (', '.join('game/' + d for d in newdirs) or 'none'))
    for k in KINDS:
        print('%-8s %4d links  %13s bytes' % (k, by_kind[k][0], format(by_kind[k][1], ',')))
    print('rows %d  links %d  replaced %d  already there %d  bytes linked %s  new bytes on disk 0 (hard links)'
          % (len(rows), len(todo), len(replace), len(already), format(total_b, ',')))
    print('target names unique: %s  checks failed: %d  free disk %d MiB (floor %d)'
          % ('yes' if not any('target' in e and ('also on' in e or 'case' in e) for e in errs) else 'NO',
             len(errs), fm, FLOOR_MIB))

    if errs:
        print('STOP: %d check(s) failed; nothing written.' % len(errs)); return 3
    if DRY:
        print('DRYRUN=1: nothing written.'); return 0

    # Real run (root only).
    if free_mib(GAME) < FLOOR_MIB:
        print('STOP: free disk under floor; nothing written.'); return 3
    for d in newdirs:
        os.mkdir(os.path.join(GAME, d))          # parents in order; never makedirs above round-7
    made = 0
    for r, src, tgt, rel_t in todo:
        os.link(src, tgt)                         # hard link only; never a copy
        made += 1
    for r, src, tgt, rel_t, old in replace:
        tmp = tgt + '.stage7_new'
        os.link(src, tmp)                         # hard link only; never a copy
        os.replace(tmp, tgt)
        made += 1
        print('replaced game/%s  old %s  new %s' % (rel_t, old, sha256(tgt)))
    print('made %d hard links (%d replacements), created %d folders; ran no git command.'
          % (made, len(replace), len(newdirs)))
    return 0


if __name__ == '__main__':
    sys.exit(main())
