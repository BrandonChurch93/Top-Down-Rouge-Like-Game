#!/usr/bin/env python3
"""Project Planner, Dec 2, 2026. Keeps the scratch files a ruling names and writes the table beside them.

A ruling is a record and keeps its letters. Where a ruling that a plan row carries whole names a file, a folder or
a command of the planning machine, README.md in this folder says where that stands in the repo, or that it was
not kept. This script makes both: it copies the kept scratch files under tmp/ here (real copies, not links) and
writes README.md with what it measured at that minute.

Usage: python3 make_table.py            (copies, writes README.md)
       python3 make_table.py --check    (copies nothing; exit 1 if a kept copy is missing or differs from its source
                                         while the source is still there, or if a path of the rows writer's list has
                                         no row here)
The list of paths comes from the Part 8 rows writer's `close/late/whole.json` (key `kept` of each ruling he lays whole)."""
import os, sys, json, hashlib, shutil, subprocess, datetime

HERE = os.path.dirname(os.path.abspath(__file__))
R7 = os.path.dirname(os.path.dirname(HERE))  # .../round7
WHOLE = os.path.join(R7, 'part8_rows_writer', 'close', 'late', 'whole.json')
MIRROR = 'research/round7/lead/machine'
CHECK = '--check' in sys.argv


def md5(p):
    h = hashlib.md5()
    with open(p, 'rb') as f:
        for b in iter(lambda: f.read(1 << 20), b''):
            h.update(b)
    return h.hexdigest()


def tree(p):
    """files and bytes of a folder (links not followed, caches left out)"""
    n = b = 0
    for dp, dn, fn in os.walk(p):
        dn[:] = [d for d in dn if d != '__pycache__']
        for f in fn:
            fp = os.path.join(dp, f)
            if os.path.islink(fp) or f.endswith('.pyc'):
                continue
            n += 1
            b += os.path.getsize(fp)
    return n, b


def num(n):
    return format(n, ',')


# kind: 'repo' (stands in the repo at dest), 'keep' (copied under tmp/ here; src is a file or a folder; only: a list
# of names inside a folder when not the whole folder goes), 'gone' (not kept)
SPEC = [
    ('`--compose /home/user/workspace/dk_compose`', 'repo', 'research/round7/compose/', None,
     'An argument of a command: the folder of the live compose tool. In the repo the tool stands without its drawn pictures (`out/`), its copy of the kit and its scratch; the pictures at 100% stand in `research/round7/compose/gallery/`.'),
    ('`--layouts /tmp/dk_integrate/research/round7/compose/layouts`', 'repo', 'research/round7/compose/layouts', None,
     'An argument of a command: the layouts of round 4 as laid in the checkout for the final push.'),
    ('`--split /home/user/workspace/dk_decisions/round7/lead/farm/r4/split.json`', 'repo', 'research/round7/lead/farm/r4/split.json', None,
     'An argument of a command: which farm worker drew which module in round 4.'),
    ('`/home/user/workspace/dk_compose/k-measure/`', 'repo', 'research/round7/compose/k-measure/', None,
     'The third K record, made on the layouts of round 4.'),
    ('`/home/user/workspace/dk_compose/out/<screen>/look/RULES.md`', 'repo', 'research/round7/compose/look/<screen>/RULES.md', None,
     'A screen writer\'s closing rules.'),
    ('`/home/user/workspace/dk_compose_release/compose/`', 'repo', 'research/round7/compose/', None,
     'The release folder that `make_release.sh` writes from the live tool; its files are the tool\'s files in the repo.'),
    ('`/home/user/workspace/tdr_r6/references/drafts/round-7/kit/proofs/`', 'repo', 'references/drafts/round-7/kit/proofs/', None,
     'A folder of the compose tool\'s own clone of this repo; the same folder of the repo.'),
    ('`/home/user/workspace/tdr_r6/references/kit/parts/redraw/`', 'repo', 'references/kit/parts/redraw/', None,
     'A folder of the compose tool\'s own clone of this repo; the same folder of the repo.'),
    ('`/tmp/compose_tool_builder/r5/dkb/proof/`', 'keep', '/tmp/compose_tool_builder/r5/dkb/proof', ['check_lay.py', 'check_break.py'],
     'The proof folder of release 5 in the tool builder\'s scratch. Kept: the two files the ruling compares, and no other.'),
    ('`/tmp/compose_tool_builder/r6/R6-SCRATCH.md`', 'keep', '/tmp/compose_tool_builder/r6/R6-SCRATCH.md', None,
     'The tool builder\'s list of what release 6 holds.'),
    ('`/tmp/compose_tool_builder/r6/lays4/`', 'repo', 'research/round7/compose/lays4/', None,
     'The fourth set of lay records of the tool builder\'s scratch.'),
    ('`/tmp/compose_tool_builder/r6a/`', 'keep', '/tmp/compose_tool_builder/r6a', None,
     'Release 6a in the tool builder\'s scratch: `lay.py`, the README block, his scripts and their logs.'),
    ('`/tmp/dk_integrate/research/round7/compose/gallery/`', 'repo', 'research/round7/compose/gallery/', None,
     'The gallery as laid in the checkout for the final push.'),
    ('`/tmp/dk_integrate/research/round7/compose/layouts/`', 'repo', 'research/round7/compose/layouts/', None,
     'The layouts of round 4 as laid in the checkout for the final push.'),
    ('`/tmp/dk_integrate/research/round7/compose/layouts`', 'repo', 'research/round7/compose/layouts', None,
     'The same folder, named without its closing stroke.'),
    ('`/tmp/dk_integrate/research/round7/compose/look/`', 'repo', 'research/round7/compose/look/', None,
     'The look files as laid in the checkout for the final push.'),
    ('`/tmp/dk_integrate`', 'repo', 'the top folder of the repo', None,
     'The lead\'s checkout for the final push.'),
    ('`/tmp/dk_live_before_s24/`', 'keep', '/tmp/dk_live_before_s24', None,
     'The library\'s files as they stood before stamp 24 was loaded: stamp 23B.'),
    ('`/tmp/dk_live_before_s24a/dk/`', 'keep', '/tmp/dk_live_before_s24a/dk', None,
     'The library\'s files as they stood before stamp 24a was loaded: stamp 24.'),
    ('`/tmp/dk_live_before_s24b/dk/`', 'keep', '/tmp/dk_live_before_s24b/dk', None,
     'The library\'s files as they stood before stamp 24b was loaded: stamp 24a.'),
    ('`/tmp/dk_slots/hold`', 'gone', None, None,
     'The flag file of a hold on the live tool. It went when the hold ended.'),
    ('`/tmp/gallery_builder/`', 'gone', None, None,
     'The gallery builder\'s scratch, cleared by him when he was done, as his task said. What he made stands in `research/round7/compose/gallery/`.'),
    ('`/tmp/gallery_builder/by_piece_trial/`', 'gone', None, None,
     'The trial of the page by piece, cleared with the scratch. The page itself is `research/round7/compose/gallery/BY-PIECE.md`.'),
    ('`/tmp/layout_library_builder/doc/24b.diff`', 'keep', '/tmp/layout_library_builder/doc/24b.diff', None,
     'The changed lines of stamp 24b.'),
    ('`/tmp/layout_library_builder/kq28/W/pause/pause_stats__sideways_phone__1.5.W.json`', 'keep', '/tmp/layout_library_builder/kq28/W/pause', ['pause_stats__sideways_phone__1.5.W.json', 'pause_stats__sideways_phone__1.5.A.json'],
     'One layout of the library builder\'s count of stamp 24, kept with the `.A.json` beside it that the ruling reads it against.'),
    ('`/tmp/lead_look/B/keep/`', 'keep', '/tmp/lead_look/B/keep', None,
     'Pictures the lead put side by side and opened before ruling.'),
    ('`/tmp/lead_look/B/keep/def_sp125_cmp.jpg`', 'in', '/tmp/lead_look/B/keep/def_sp125_cmp.jpg', None, 'One of them.'),
    ('`/tmp/lead_look/B/keep/out_cmp.jpg`', 'in', '/tmp/lead_look/B/keep/out_cmp.jpg', None, 'One of them.'),
    ('`/tmp/lead_look/B/keep/pause_cmp.jpg`', 'in', '/tmp/lead_look/B/keep/pause_cmp.jpg', None, 'One of them.'),
    ('`/tmp/lead_look/B/keep/set_gd_cmp.jpg`', 'in', '/tmp/lead_look/B/keep/set_gd_cmp.jpg', None, 'One of them.'),
    ('`/tmp/lead_view/r4/mk_shared.py`', 'keep', '/tmp/lead_view/r4/mk_shared.py', None,
     'The lead\'s script that writes `research/round7/lead/farm/r4/KNOWN-SHARED.md`, the known items that several screens share.'),
    ('`/tmp/lead_view/r4/mk_sheets.py`', 'keep', '/tmp/lead_view/r4/mk_sheets.py', None,
     'The lead\'s script that lays pictures of round 4 side by side on a sheet.'),
    ('`/tmp/lead_view/r4/sheets/`', 'keep', '/tmp/lead_view/r4/sheets', None,
     'The sheets the lead opened on round 4, at all three Text sizes.'),
    ('`/tmp/lead_view/r4/sheets/chest_miss_ipad100.jpg`', 'in', '/tmp/lead_view/r4/sheets/chest_miss_ipad100.jpg', None, 'One of them.'),
    ('`/tmp/lead_view/r4/sheets/set_packs_restore_side150.jpg`', 'in', '/tmp/lead_view/r4/sheets/set_packs_restore_side150.jpg', None, 'One of them.'),
    ('`/tmp/text_tools_builder/copy/game-plan/GAME-PLAN-text.md`', 'keep', '/tmp/text_tools_builder/copy/game-plan/GAME-PLAN-text.md', None,
     'The text tools builder\'s scratch copy of the text file, on which his counts of 8:23 and 8:35 AM MT, Dec 2, 2026 were made. It is not the plan\'s text file.'),
    ('`/tmp/text_tools_builder/nb/dk/`', 'gone', None, None,
     'The pair of text tools as it stood in scratch when the lead ruled at 3:05 AM MT, Dec 2, 2026. The scratch moved on after that and the copy of that minute was not kept.'),
    ('`/tmp/text_tools_builder/r4/c6.json`', 'keep', '/tmp/text_tools_builder/r4/c6.json', None,
     'The text tools builder\'s list on which the lead counted 25 strings.'),
    ('`dk_decisions/round7/text_tools_builder/SENTENCES-r4.tsv`', 'repo', 'research/round7/reports/text_tools_builder/SENTENCES-r4.tsv', None,
     'The text tools builder\'s table of sentences of round 4.'),
    ("`git -C /home/user/workspace/tdr_r6 show 'origin/main:<path>'`", 'repo', "the same command in any clone of the repo: `git show 'origin/main:<path>'`", None,
     'A command run in the compose tool\'s own clone of this repo.'),
    ('`sh /tmp/compose_tool_builder/r6/load_r6.sh`', 'keep', '/tmp/compose_tool_builder/r6/load_r6.sh', None,
     'The script that loaded release 6 into the live tool.'),
]


def dest_of(src):
    assert src.startswith('/tmp/')
    return os.path.join(HERE, 'tmp', src[len('/tmp/'):])


def copy_file(s, d, problems):
    if CHECK:
        if not os.path.isfile(d):
            problems.append('no kept copy: ' + d)
        elif os.path.isfile(s) and md5(s) != md5(d):
            problems.append('kept copy differs from its source: ' + d)
        return
    if os.path.isfile(d) and os.path.isfile(s) and md5(s) == md5(d):
        return
    if not os.path.isfile(s):
        if not os.path.isfile(d):
            problems.append('source gone and no kept copy: ' + s)
        return
    os.makedirs(os.path.dirname(d), exist_ok=True)
    shutil.copy2(s, d)


def main():
    problems = []
    wholes = json.load(open(WHOLE))['wholes']
    named = {}
    for w in wholes:
        for k in w.get('kept', []):
            named.setdefault(k, []).append('P2C-%s' % w['ruling'])
    spec_keys = [s[0] for s in SPEC]
    for k in named:
        if k not in spec_keys:
            problems.append('a path of the rows writer\'s list has no row here: ' + k)
    for k in spec_keys:
        if k not in named:
            problems.append('a row here is not in the rows writer\'s list: ' + k)
    rows = []
    for key, kind, src, only, what in SPEC:
        who = ', '.join(sorted(set(named.get(key, [])))) or 'not in the list'
        if kind == 'repo':
            where = src if src.startswith(('the ', "the same")) else '`%s`' % src
            rows.append((key, who, where, what))
        elif kind == 'gone':
            rows.append((key, who, 'not kept', what))
        elif kind == 'in':
            d = dest_of(src)
            rel = MIRROR + '/tmp/' + src[len('/tmp/'):]
            m = ''
            if os.path.isfile(d):
                m = ' MEASURED: %s bytes, md5 %s.' % (num(os.path.getsize(d)), md5(d))
            else:
                problems.append('named file not in the kept folder: ' + d)
            rows.append((key, who, '`%s`' % rel, what + m))
        elif kind == 'keep':
            d = dest_of(src)
            rel = MIRROR + '/tmp/' + src[len('/tmp/'):]
            if only:
                for nme in only:
                    copy_file(os.path.join(src, nme), os.path.join(d, nme), problems)
                ms = []
                for nme in only:
                    fp = os.path.join(d, nme)
                    if os.path.isfile(fp):
                        ms.append('`%s` %s bytes, md5 %s' % (nme, num(os.path.getsize(fp)), md5(fp)))
                n_src = tree(src)[0] if os.path.isdir(src) else 0
                m = ' MEASURED: %s; the scratch folder held %s files.' % ('; '.join(ms), num(n_src))
                rows.append((key, who, '`%s/` (%d files of it)' % (rel, len(only)), what + m))
            elif os.path.isdir(src) or os.path.isdir(d):
                if os.path.isdir(src):
                    for dp, dn, fn in os.walk(src):
                        dn[:] = [x for x in dn if x != '__pycache__']
                        for f in fn:
                            sp = os.path.join(dp, f)
                            if os.path.islink(sp) or f.endswith('.pyc'):
                                continue
                            copy_file(sp, os.path.join(d, os.path.relpath(sp, src)), problems)
                n, b = tree(d) if os.path.isdir(d) else (0, 0)
                extra = ''
                wp = os.path.join(d, 'dk', 'widgets.py') if os.path.isfile(os.path.join(d, 'dk', 'widgets.py')) else os.path.join(d, 'widgets.py')
                if os.path.isfile(wp):
                    extra = '; `widgets.py` md5 %s' % md5(wp)
                rows.append((key, who, '`%s/`' % rel, what + ' MEASURED: %s files, %s bytes%s.' % (num(n), num(b), extra)))
            else:
                copy_file(src, d, problems)
                m = ''
                if os.path.isfile(d):
                    m = ' MEASURED: %s bytes, md5 %s.' % (num(os.path.getsize(d)), md5(d))
                rows.append((key, who, '`%s`' % rel, what + m))
    if CHECK:
        print('rows', len(rows), 'problems', len(problems))
        for p in problems:
            print('  ', p)
        sys.exit(1 if problems else 0)
    now = subprocess.check_output(['date', '+%-I:%M %p MT, %a %b %-d, %Y'], env=dict(os.environ, TZ='America/Boise'), text=True).strip()
    n_all, b_all = tree(os.path.join(HERE, 'tmp')) if os.path.isdir(os.path.join(HERE, 'tmp')) else (0, 0)
    kept = sum(1 for r in rows if r[2].startswith('`' + MIRROR))
    inrepo = sum(1 for r in rows if r[2] != 'not kept' and not r[2].startswith('`' + MIRROR))
    gone = sum(1 for r in rows if r[2] == 'not kept')
    L = []
    L.append('# Paths of the planning machine that a ruling names')
    L.append('')
    L.append('Project Planner, written by `make_table.py` in this folder at %s (clock read by the script).' % now)
    L.append('')
    L.append('A ruling is a record and keeps its letters. Some rulings name a file, a folder or a command of the machine the plan was made on. A plan row that carries such a ruling whole carries those names with it (`game-plan/rulings/LR511.md`, points (17) and (18)). No such path is a path of this repo. This table says, for each, where it stands in the repo or that it was not kept.')
    L.append('')
    L.append('- The list of names is the Part 8 rows writer\'s: `research/round7/reports/part8_rows_writer/close/late/whole.json`, the key `kept` of each ruling he lays whole. It names %d, and each has one row here.' % len(named))
    L.append('- %d stand in the repo at a path of their own, %d are kept in this folder under `tmp/` as copies made by the script (%s files, %s bytes in all), and %d were not kept.' % (inrepo, kept, num(n_all), num(b_all), gone))
    L.append('- MEASURED in a row means measured by the script on the kept copy at the minute above.')
    L.append('- A copy under `tmp/` has the path it had on the machine with `/tmp/` taken off the front.')
    L.append('')
    L.append('| As the ruling has it | Named in | In the repo | What it is |')
    L.append('|---|---|---|---|')
    for r in rows:
        L.append('| %s | %s | %s | %s |' % (r[0].replace('|', '\\|'), r[1], r[2], r[3]))
    L.append('')
    open(os.path.join(HERE, 'README.md'), 'w', encoding='utf-8').write('\n'.join(L))
    print('rows', len(rows), '; in the repo', inrepo, '; kept', kept, '; not kept', gone, '; files under tmp/', n_all, 'bytes', b_all)
    print('problems', len(problems))
    for p in problems:
        print('  ', p)


main()
