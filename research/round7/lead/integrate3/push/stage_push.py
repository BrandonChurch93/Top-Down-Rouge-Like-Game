#!/usr/bin/env python3
"""stage_push.py : lay everything of research/round7/ that the final push holds into the worktree. Dry unless --apply.

Usage: stage_push.py [--apply] [--tree <tree with the plan files>] [--wt /tmp/dk_integrate]
                     [--remove <prefix under research/round7/> ...] [--only compose,lead,reports,top,written]

Dry: reads only; writes beside itself manifest_push.tsv (group, path in the repo, bytes, state, source), stayed_out.tsv
(what of a source folder is not laid, with the reason), removals.tsv (tracked paths under compose/ that no source holds) and
STAGE-SUMMARY.txt (the totals it prints). With --apply it lays the files by hard link (same disk), removes the tracked files
under each --remove prefix that no source holds, and writes the three notes that carry counts (written/README.md,
written/reports/WHAT-IS-HERE.md, written/lead/farm/r4/layouts/README.md) before it lays the folder written/.
It never runs git add, commit or push.

States against HEAD of the worktree: new (not tracked), changed (tracked, another blob), same (tracked, the same blob).
"""
import os, re, sys, json, hashlib, subprocess, collections, shutil

args = sys.argv[1:]
APPLY = '--apply' in args
WT = args[args.index('--wt') + 1] if '--wt' in args else '/tmp/dk_integrate'
TREE = args[args.index('--tree') + 1] if '--tree' in args else '/tmp/lead_cite/tree'
ONLY = set(args[args.index('--only') + 1].split(',')) if '--only' in args else None
REMOVE = [args[i + 1].strip('/') for i, a in enumerate(args) if a == '--remove']
HERE = os.path.dirname(os.path.abspath(__file__))
R7 = '/home/user/workspace/dk_decisions/round7'
DC = '/home/user/workspace/dk_compose'
REL = '/tmp/dk_release_final/compose'
L3 = '/tmp/compose_tool_builder/r6/lays3'
L4 = '/tmp/compose_tool_builder/r6/lays4'
WRITTEN = os.path.join(HERE, 'written')
P = 'research/round7/'

PIC = ('.png', '.webp', '.jpg', '.jpeg', '.gif')
BIN_OUT = ('.ttf', '.otf', '.woff', '.woff2', '.tar', '.gz', '.tgz', '.zip', '.pyc', '.npy', '.npz', '.pkl', '.pdf', '.mp4', '.mov', '.sqlite', '.db')
TXT_TOK = ('.md', '.json', '.tsv', '.txt', '.py', '.sh', '.html', '.csv', '.jsonl', '.log')
BAK = re.compile(r'\.bak\d*$')
# helpers whose pictures are other people's (store pages, other games): a picture only if tracked or cited by its whole path
THIRD = {'competitor_buttons_measurer', 'menu_practice_reader', 'run_practice_reader', 'hit_area_practice_reader',
         'overlap_practice_reader', 'apple_store_researcher', 'google_play_researcher', 'store_plan_checker',
         'store_route_researcher', 'store_fit_reader', 'window_rule_researcher', 'ads_and_purchases_researcher',
         'rights_and_name_researcher'}
RAW = {'apple_store_researcher': ('raw',), 'google_play_researcher': ('pages',), 'store_plan_checker': ('snap',)}
# folders a report the plan cites gives as its evidence: every picture in them goes in
EVID = {'window_mock_maker': ('sheets/',), 'look_measurer_upright_run': ('crops/',), 'look_measurer_computer': ('crops/',)}
# folders on this machine that are tracked under another name
SPECIAL = {'slices', 'gap_recheck'}


def clock(fmt='+%-I:%M %p'):
    return subprocess.check_output(['date', fmt], env=dict(os.environ, TZ='America/Boise'), text=True).strip()


def blob_sha(path):
    h = hashlib.sha1()
    sz = os.path.getsize(path)
    h.update(b'blob %d\0' % sz)
    with open(path, 'rb') as f:
        while True:
            b = f.read(1 << 20)
            if not b:
                break
            h.update(b)
    return h.hexdigest(), sz


def walk(root, skip_dirs=(), skip_dir_names=('__pycache__',)):
    for dp, dn, fn in os.walk(root):
        dn[:] = sorted(d for d in dn if d not in skip_dir_names and os.path.relpath(os.path.join(dp, d), root) not in skip_dirs)
        for f in sorted(fn):
            fp = os.path.join(dp, f)
            if os.path.islink(fp):
                continue
            yield fp, os.path.relpath(fp, root)


def is_text(path):
    try:
        with open(path, 'rb') as f:
            return b'\0' not in f.read(8192)
    except Exception:
        return False


# ---- what is tracked
tracked = {}
out = subprocess.check_output(['git', '-C', WT, 'ls-tree', '-r', '-z', 'HEAD', 'research/round7'])
for rec in out.split(b'\0'):
    if not rec:
        continue
    meta, path = rec.split(b'\t', 1)
    tracked[path.decode()] = meta.split()[2].decode()
head = subprocess.check_output(['git', '-C', WT, 'rev-parse', 'HEAD'], text=True).strip()

entries = {}          # path in repo -> (group, source)
stayed = []           # (group, source folder, file, bytes, reason)


def put(group, src, dst):
    entries[dst] = (group, src)


def want(g):
    return ONLY is None or g in ONLY


# ---- compose
if want('compose'):
    for fp, rel in walk(REL):
        put('compose tool (release 6a)', fp, P + 'compose/' + rel)
    for fp, rel in walk(os.path.join(DC, 'parts'), skip_dirs=('before_r6', 'before_rows2')):
        if rel in ('parts.json.before_r6', 'parts.json.before_rows2'):
            continue
        put('compose parts', fp, P + 'compose/parts/' + rel)
    for f in ('KIT-LOADED.md', 'run_proofs.py'):
        put('compose tool (release 6a)', os.path.join(DC, 'proof', f), P + 'compose/proof/' + f)
    for fp, rel in walk(os.path.join(DC, 'screens')):
        put('compose screens', fp, P + 'compose/screens/' + rel)
    for fp, rel in walk(os.path.join(DC, 'list')):
        if rel == 'STAND-INS.md':
            continue
        put('compose list', fp, P + 'compose/list/' + rel)
    for fp, rel in walk(os.path.join(DC, 'k-measure')):
        put('compose k-measure', fp, P + 'compose/k-measure/' + rel)
    # the collator's list of Dec 1 lands beside the table (P2C-194 (g) (1); ruled Dec 2, 10:43 AM MT)
    put('compose k-measure', os.path.join(R7, 'look_diff_collator', 'K-FIELDS-mail29.md'), P + 'compose/k-measure/K-FIELDS-mail29.md')
    for fp, rel in walk(L3):
        put('compose lays (records of release 6a)', fp, P + 'compose/lays-scratch-r6/' + rel)
    for fp, rel in walk(L4):
        put('compose lays (records of release 6a)', fp, P + 'compose/lays4/' + rel)

# ---- names that texts give to pictures
TOK = re.compile(r'[A-Za-z0-9_.+@-]+\.(?:png|webp|jpg|jpeg|gif)')
PTOK = re.compile(r'[A-Za-z0-9_./+@-]+\.(?:png|webp|jpg|jpeg|gif)')


def toks(root, skip=(), files=None):
    names, paths = set(), set()
    it = ((fp, None) for fp in files) if files is not None else walk(root)
    for fp, _ in it:
        if any(fp.startswith(s + os.sep) for s in skip):
            continue
        if not fp.lower().endswith(TXT_TOK):
            continue
        try:
            if os.path.getsize(fp) > 30e6:
                continue
            t = open(fp, encoding='utf-8', errors='replace').read()
        except Exception:
            continue
        names.update(TOK.findall(t))
        paths.update(p for p in PTOK.findall(t) if '/' in p)
    return names, paths


plan_names, plan_paths = toks(TREE, skip=(os.path.join(TREE, 'research'), os.path.join(TREE, '.git')))
# the farm's lists and this folder's own lists name every picture there is: they are no naming
lead_names, lead_paths = toks(os.path.join(R7, 'lead'), skip=(os.path.join(R7, 'lead', 'farm'), HERE))
plan_folders = set()
ct = os.path.join(HERE, 'cited.tsv')
if os.path.exists(ct):
    for ln in open(ct).read().split('\n')[1:]:
        c = ln.split('\t')
        if len(c) > 2 and c[1] == 'folder' and c[0].startswith(P + 'reports/'):
            plan_folders.add(c[0].rstrip('/'))

# ---- lead
if want('lead'):
    L = os.path.join(R7, 'lead')
    for fp, rel in walk(L):
        sz = os.path.getsize(fp)
        why = None
        if rel.endswith('.pyc'):
            why = 'a cache'
        elif rel.startswith('g23/pages/'):
            why = 'pages of sheets, pictures only, the sheets themselves are under references/'
        elif rel.startswith('farm/r4/layouts/'):
            why = 'the layouts of round 4 are in compose/layouts/'
        elif rel.startswith('farm/r4/logs/') and rel.endswith('.tar'):
            why = 'a packed copy of the logs that lie unpacked beside it'
        elif rel.startswith('integrate3/push/written/'):
            why = 'laid in its own place by this script'
        if why:
            stayed.append(('lead', 'lead', rel, sz, why))
            continue
        put('lead', fp, P + 'lead/' + rel)

# ---- top files and the two folders tracked under another name
if want('top'):
    for f in sorted(os.listdir(R7)):
        fp = os.path.join(R7, f)
        if os.path.isfile(fp) and not os.path.islink(fp):
            put('top files', fp, P + f)
    for fp, rel in walk(os.path.join(R7, 'slices')):
        put('top files', fp, P + 'slices/' + rel)
    for fp, rel in walk(os.path.join(R7, 'gap_recheck')):
        parts = rel.split('/')
        dst = P + ('reports/gap_recheck_%s/%s' % (parts[0], '/'.join(parts[1:])) if len(parts) > 1 else 'reports/gap_recheck_' + rel)
        put('top files', fp, dst)

# ---- reports
pic_stats = collections.Counter()
if want('reports'):
    for h in sorted(os.listdir(R7)):
        hp = os.path.join(R7, h)
        if not os.path.isdir(hp) or h == 'lead' or h in SPECIAL:
            continue
        files = list(walk(hp))
        keep_txt, pics = [], []
        for fp, rel in files:
            sz = os.path.getsize(fp)
            low = rel.lower()
            dst = P + 'reports/%s/%s' % (h, rel)
            top = rel.split('/')[0]
            if '_cache/' in '/' + rel or rel.startswith('_cache/'):
                stayed.append(('reports', h, rel, sz, 'a cache')); continue
            if h in RAW and any(top.startswith(x) for x in RAW[h]) and '/' in rel:
                if dst in tracked:
                    put('reports', fp, dst)
                else:
                    stayed.append(('reports', h, rel, sz, 'a raw copy of a store page'))
                continue
            if low.endswith(PIC):
                pics.append((fp, rel, sz, dst)); continue
            if BAK.search(low):
                stayed.append(('reports', h, rel, sz, 'a backup copy (.bak)')); continue
            if low.endswith(BIN_OUT):
                why = 'a font file' if low.endswith(('.ttf', '.otf', '.woff', '.woff2')) else 'a packed or binary file'
                if dst in tracked:
                    put('reports', fp, dst)
                else:
                    stayed.append(('reports', h, rel, sz, why))
                continue
            if not is_text(fp):
                if dst in tracked:
                    put('reports', fp, dst)
                else:
                    stayed.append(('reports', h, rel, sz, 'a packed or binary file'))
                continue
            keep_txt.append(fp)
            put('reports', fp, dst)
        if not pics:
            continue
        own_names, own_paths = toks(hp, files=keep_txt)
        for fp, rel, sz, dst in pics:
            f = os.path.basename(rel)
            tail = h + '/' + rel
            by = None
            if dst in tracked:
                by = 'tracked already'
            elif h in THIRD:
                if any(p.endswith(tail) for p in plan_paths) or any(p.endswith(tail) for p in lead_paths):
                    by = 'cited by its whole path'
            else:
                if f in plan_names:
                    by = 'named in the plan'
                elif f in lead_names:
                    by = 'named in a file of the lead'
                elif f in own_names:
                    by = 'named in a text of its own helper'
                else:
                    d = os.path.dirname(dst)
                    while d.count('/') >= 3:
                        if d in plan_folders:
                            by = 'in a folder the plan names'
                            break
                        d = os.path.dirname(d)
                if not by and h in EVID and rel.startswith(EVID[h]):
                    by = 'in a folder a report the plan cites gives as its evidence'
            if by:
                put('reports', fp, dst)
                pic_stats['in: ' + by] += 1
                pic_stats['inMB: ' + by] += sz
            else:
                why = 'a picture of another game or of a store page, not cited by its whole path' if h in THIRD else 'a picture no text names'
                stayed.append(('reports', h, rel, sz, why))

# ---- the notes with counts, then the folder written/
T = clock()
DATE = clock('+%a %b %-d, %Y')


def fmt(n):
    return '{:,}'.format(n)


def mb(b):
    return '%.1f' % (b / 1e6)


def final_listing():
    """every path under research/round7/ as it will stand: tracked less removals, the laid, and what lies untracked in the worktree"""
    fin = {}
    for p in tracked:
        fp = os.path.join(WT, p)
        fin[p] = os.path.getsize(fp) if os.path.exists(fp) else 0
    for p in removals_apply:
        fin.pop(p, None)
    for p, (g, src) in entries.items():
        fin[p] = os.path.getsize(src)
    o = subprocess.check_output(['git', '-C', WT, 'ls-files', '-o', '--exclude-standard', '-z', 'research/round7'])
    for rec in o.split(b'\0'):
        if rec:
            p = rec.decode()
            if p not in fin:
                fin[p] = os.path.getsize(os.path.join(WT, p))
                inplace[p] = fin[p]
    return fin


# removal candidates: tracked under compose/ and in no source
owned = ('compose/k-measure/', 'compose/dk/', 'compose/kit_pilot/', 'compose/fonts/', 'compose/proof/', 'compose/screens/',
         'compose/list/', 'compose/parts/', 'compose/lays-scratch-r6/', 'compose/lays4/')
cands = sorted(p for p in tracked if p.startswith(P + 'compose/') and p not in entries)
removals_apply = [p for p in cands if any(p.startswith(P + r + '/') or p == P + r for r in REMOVE)]
inplace = {}
fin = final_listing()


def tot(prefix, ext=None):
    n = b = 0
    for p, sz in fin.items():
        if p.startswith(P + prefix) and (ext is None or p.lower().endswith(ext)):
            n += 1
            b += sz
    return n, b


def row(label, prefix, what):
    n, b = tot(prefix)
    return '| `%s` | %s | %s | %s |' % (label, what, fmt(n), mb(b))


def notes():
    os.makedirs(os.path.join(WRITTEN, 'reports'), exist_ok=True)
    os.makedirs(os.path.join(WRITTEN, 'lead', 'farm', 'r4', 'layouts'), exist_ok=True)
    # sizes of text in the layouts' table
    lt = os.path.join(WT, P + 'compose/layouts/LAYOUTS.tsv')
    sizes = collections.Counter()
    rewritten = 0
    if os.path.exists(lt):
        lines = open(lt).read().split('\n')
        hd = lines[0].split('\t')
        for ln in lines[1:]:
            c = ln.split('\t')
            if len(c) >= len(hd):
                sizes[c[hd.index('text_size')]] += 1
                if c[hd.index('md5')] != c[hd.index('farm_md5')]:
                    rewritten += 1
    nlay = sum(sizes.values())
    gal_n, gal_b = tot('compose/gallery/')
    s_out = collections.Counter()
    s_outb = collections.Counter()
    for g, src, rel, sz, why in stayed:
        s_out[(g, why)] += 1
        s_outb[(g, why)] += sz
    r = []
    r.append('# Round 7: what is in this folder')
    r.append('')
    r.append('Project Planner, %s MT, %s (clock read). Every count on this page is MEASURED by the script that laid the files, `lead/integrate3/push/stage_push.py`, at that time, against commit %s. Its list of every file it laid is `lead/integrate3/push/manifest_push.tsv`; what it left out, file by file with the reason, is `lead/integrate3/push/stayed_out.tsv`. Files added after that time are not in these counts.' % (T, DATE, head[:8]))
    r.append('')
    r.append('| Folder | What it holds | Files | MB |')
    r.append('|---|---|---|---|')
    r.append(row('compose/', 'compose/', 'the compose tool, its parts, the screens it drew and their records (the rows below are parts of it)'))
    r.append(row('compose/screens/', 'compose/screens/', 'one module a screen: what stands on it, in which moments and shapes'))
    r.append(row('compose/layouts/', 'compose/layouts/', 'the layouts of the fourth drawing, one a picture, with `LAYOUTS.tsv`'))
    r.append(row('compose/gallery/', 'compose/gallery/', 'the pictures of the fourth drawing at 100% text size'))
    r.append(row('compose/look/', 'compose/look/', 'each screen as it was closed: `DIFF.md`, `OPEN.md`, `RULES.md`'))
    r.append(row('compose/known/', 'compose/known/', 'the crops of the known items'))
    r.append(row('compose/list/', 'compose/list/', 'the lists the screens are drawn from'))
    r.append(row('compose/k-measure/', 'compose/k-measure/', 'the K records for the kit\'s cutter'))
    r.append(row('lead/', 'lead/', 'the lead\'s rulings, mails, checks and tools'))
    r.append(row('reports/', 'reports/', 'the helpers\' reports, one folder a helper'))
    n_all = len(fin)
    b_all = sum(fin.values())
    r.append('| all of `research/round7/` | | %s | %s |' % (fmt(n_all), mb(b_all)))
    r.append('')
    r.append('## Read first')
    r.append('')
    r.append('- `compose/STAND-INS.md`: what on the composed screens is a stand-in and what ends it.')
    r.append('- `compose/KNOWN-ITEMS.md` with `compose/KNOWN.tsv` and `compose/known/`: the known items of the fourth drawing, each with its cure.')
    r.append('- `compose/README.md` and `compose/RELEASE-NOTE.md`: the tool and which release this copy is.')
    r.append('- `lead/machine/README.md`: the rulings name files, folders and commands of the planning machine; this table says for each where it stands in the repo or that it was not kept.')
    r.append('- `reports/WHAT-IS-HERE.md`: what of the helpers\' folders is here and what stayed out.')
    r.append('')
    r.append('## What is not here')
    r.append('')
    if nlay:
        r.append('- The pictures at 125%% and 150%% text size are not in the repo. Their layouts are: of the %s layouts in `compose/layouts/`, %s are at 100%%, %s at 125%% and %s at 150%% (`LAYOUTS.tsv`, column `text_size`; a file of the larger sizes ends in `_t125.json` or `_t150.json`). The gallery holds %s pictures, all at 100%%.' % (fmt(nlay), fmt(sizes.get('100%', 0)), fmt(sizes.get('125%', 0)), fmt(sizes.get('150%', 0)), fmt(gal_n)))
        r.append('- The layouts as the render farm sent them are not kept a second time under `lead/farm/r4/layouts/`. `compose/layouts/LAYOUTS.tsv` gives for each layout the md5 here and the md5 as sent (`farm_md5`); %s of %s differ, in path values turned from the planning machine\'s paths to the repo\'s.' % (fmt(rewritten), fmt(nlay)))
    for (g, why), n in sorted(s_out.items()):
        if g == 'lead':
            r.append('- From the lead\'s folder, %s files (%s MB) stayed out: %s.' % (fmt(n), mb(s_outb[(g, why)]), why))
    r.append('- `compose/list/screens_run.json` is the screen list builder\'s order of Nov 30 and is stale (Level up has 15 of its 21 moments there). No script reads it. The screens\' modules under `compose/screens/` govern.')
    r.append('')
    open(os.path.join(WRITTEN, 'README.md'), 'w').write('\n'.join(r))

    # reports/WHAT-IS-HERE.md
    w = []
    rep_n, rep_b = tot('reports/')
    helpers = sorted(set(p[len(P + 'reports/'):].split('/')[0] for p in fin if p.startswith(P + 'reports/') and '/' in p[len(P + 'reports/'):]))
    w.append('# The helpers\' reports: what is here and what stayed out')
    w.append('')
    w.append('Project Planner, %s MT, %s (clock read). Every count is MEASURED by `lead/integrate3/push/stage_push.py` at that time. One folder a helper, under the name the helper worked under: %s folders, %s files, %s MB.' % (T, DATE, fmt(len(helpers)), fmt(rep_n), mb(rep_b)))
    w.append('')
    w.append('## The rule')
    w.append('')
    w.append('- Every text and every script of a helper is here.')
    w.append('- A picture is here when it was tracked already, when the plan, a file of the lead or a text of its own helper names it, or when it lies in a folder the plan names.')
    w.append('- Every picture in a folder that a report the plan cites gives as its evidence is here: %s.' % ', '.join('`%s/%s`' % (k, v[0]) for k, v in sorted(EVID.items())))
    w.append('- A picture of another game or of a store page is here only when it was tracked already or a file of the plan or of the lead cites it by its whole path. These helpers are: %s.' % ', '.join('`%s`' % x for x in sorted(THIRD)))
    w.append('- Caches, backup copies, font files, packed files and raw copies of store pages are not here.')
    w.append('')
    w.append('## Pictures laid, by the reason')
    w.append('')
    w.append('| Reason | Pictures | MB |')
    w.append('|---|---|---|')
    for k in sorted(x for x in pic_stats if x.startswith('in: ')):
        w.append('| %s | %s | %s |' % (k[4:], fmt(pic_stats[k]), mb(pic_stats['inMB: ' + k[4:]])))
    w.append('')
    w.append('## What stayed out')
    w.append('')
    w.append('| Reason | Files | MB |')
    w.append('|---|---|---|')
    for (g, why), n in sorted(s_out.items()):
        if g == 'reports':
            w.append('| %s | %s | %s |' % (why, fmt(n), mb(s_outb[(g, why)])))
    w.append('')
    w.append('File by file: `lead/integrate3/push/stayed_out.tsv`. What stayed out lies on the planning machine only and is lost when that machine is closed.')
    w.append('')
    w.append('## Folders under another name')
    w.append('')
    w.append('- The compose tool builder has no folder here. His papers are under `lead/machine/tmp/`.')
    w.append('- `gap_recheck_<group>/` and `../slices/` are the first passes of Nov 30, under the names they were pushed with then.')
    w.append('')
    open(os.path.join(WRITTEN, 'reports', 'WHAT-IS-HERE.md'), 'w').write('\n'.join(w))

    f = []
    f.append('# The layouts of round 4 as the farm sent them')
    f.append('')
    f.append('Project Planner, %s MT, %s (clock read). They are not kept here a second time. They stand in `research/round7/compose/layouts/`, one file a picture: `<screen>/<moment>_<shape>.json` for 100%% text size, `_t125.json` and `_t150.json` for the larger sizes (here they lay as `t100/<screen>/`, `t125/<screen>/`, `t150/<screen>/`).' % (T, DATE))
    f.append('')
    if nlay:
        f.append('MEASURED by `lead/integrate3/push/stage_push.py` from `research/round7/compose/layouts/LAYOUTS.tsv`: %s layouts; %s have the md5 the farm sent (`farm_md5`), %s have another, in path values turned from the planning machine\'s paths to the repo\'s (column `path_values_rewritten`).' % (fmt(nlay), fmt(nlay - rewritten), fmt(rewritten)))
        f.append('')
    open(os.path.join(WRITTEN, 'lead', 'farm', 'r4', 'layouts', 'README.md'), 'w').write('\n'.join(f))


if APPLY and want('written'):
    notes()
if want('written') and os.path.isdir(WRITTEN):
    for fp, rel in walk(WRITTEN):
        put('written by the lead for the push', fp, P + rel)
    fin = final_listing()

# ---- states
rows = []
tot_g = collections.defaultdict(collections.Counter)
big = []
for dst in sorted(entries):
    g, src = entries[dst]
    sha, sz = blob_sha(src)
    st = 'new' if dst not in tracked else ('same' if tracked[dst] == sha else 'changed')
    rows.append((g, dst, sz, st, src))
    c = tot_g[g]
    c['n'] += 1; c['b'] += sz; c[st] += 1; c[st + '_b'] += sz
    if dst.lower().endswith(PIC):
        c['pic_new_b'] += sz if st != 'same' else 0
    if sz > 50 * 1024 * 1024:
        big.append((dst, sz))
for p, sz in sorted(inplace.items()):
    g = 'records in place (' + '/'.join(p[len(P):].split('/')[:2]) + ')'
    rows.append((g, p, sz, 'new', '(in the worktree)'))
    c = tot_g[g]
    c['n'] += 1; c['b'] += sz; c['new'] += 1; c['new_b'] += sz
    if p.lower().endswith(PIC):
        c['pic_new_b'] += sz
    if sz > 50 * 1024 * 1024:
        big.append((p, sz))

with open(os.path.join(HERE, 'manifest_push.tsv'), 'w') as f:
    f.write('group\tpath in the repo\tbytes\tstate\tsource\n')
    for r in rows:
        f.write('%s\t%s\t%d\t%s\t%s\n' % r)
with open(os.path.join(HERE, 'stayed_out.tsv'), 'w') as f:
    f.write('group\tfolder\tfile\tbytes\treason\n')
    for r in stayed:
        f.write('%s\t%s\t%s\t%d\t%s\n' % r)
with open(os.path.join(HERE, 'removals.tsv'), 'w') as f:
    f.write('tracked path no source holds\tremoved by this run\n')
    for p in cands:
        f.write('%s\t%s\n' % (p, 'yes' if p in removals_apply else 'no'))

# ignored by git?
ign = []
try:
    pr = subprocess.run(['git', '-C', WT, 'check-ignore', '--stdin', '-z'], input=b'\0'.join(d.encode() for d in entries), capture_output=True)
    ign = [x.decode() for x in pr.stdout.split(b'\0') if x]
except Exception as e:
    ign = ['check-ignore failed: %s' % e]

S = []
S.append('stage_push.py %s at %s MT, %s; worktree %s at %s; plan tree %s' % ('APPLY' if APPLY else 'dry', T, DATE, WT, head[:8], TREE))
S.append('%-46s %7s %9s %7s %7s %7s %10s %10s' % ('group', 'files', 'MB', 'new', 'changed', 'same', 'new+chg MB', 'of it pics'))
gn = gb = gnew = gch = gsame = gnb = gpb = 0
for g in sorted(tot_g):
    c = tot_g[g]
    nb = c['new_b'] + c['changed_b']
    S.append('%-46s %7d %9.1f %7d %7d %7d %10.1f %10.1f' % (g[:46], c['n'], c['b'] / 1e6, c['new'], c['changed'], c['same'], nb / 1e6, c['pic_new_b'] / 1e6))
    gn += c['n']; gb += c['b']; gnew += c['new']; gch += c['changed']; gsame += c['same']; gnb += nb; gpb += c['pic_new_b']
S.append('%-46s %7d %9.1f %7d %7d %7d %10.1f %10.1f' % ('ALL', gn, gb / 1e6, gnew, gch, gsame, gnb / 1e6, gpb / 1e6))
S.append('files over 50 MB: %d %s' % (len(big), ' '.join('%s (%.0f MB)' % (p, s / 1e6) for p, s in big[:5])))
S.append('paths git would ignore: %d %s' % (len(ign), ' | '.join(ign[:6])))
so = collections.Counter(); sob = collections.Counter()
for g, src, rel, sz, why in stayed:
    so[(g, why)] += 1; sob[(g, why)] += sz
for (g, why), n in sorted(so.items()):
    S.append('stayed out, %s: %d files %.1f MB: %s' % (g, n, sob[(g, why)] / 1e6, why))
for k in sorted(x for x in pic_stats if x.startswith('in: ')):
    S.append('helpers\' pictures %s: %d files %.1f MB' % (k, pic_stats[k], pic_stats['inMB: ' + k[4:]] / 1e6))
cc = collections.Counter('/'.join(p[len(P):].split('/')[:2]) for p in cands)
S.append('tracked under compose/ that no source holds: %d %s' % (len(cands), '; '.join('%s %d' % kv for kv in sorted(cc.items()))))
S.append('removed by this run (--remove): %d' % len(removals_apply))
S.append('the tree as it will stand under research/round7/: %d files, %.1f MB' % (len(fin), sum(fin.values()) / 1e6))

# ---- apply
if APPLY:
    laid = kept = 0
    for g, dst, sz, st, src in rows:
        if src == '(in the worktree)':
            continue
        d = os.path.join(WT, dst)
        if os.path.exists(d):
            try:
                if os.path.samefile(src, d):
                    kept += 1
                    continue
            except OSError:
                pass
            if st == 'same' and os.path.getsize(d) == sz and blob_sha(d)[0] == tracked.get(dst):
                kept += 1
                continue
            os.remove(d)
        os.makedirs(os.path.dirname(d), exist_ok=True)
        try:
            os.link(src, d)
        except OSError:
            shutil.copy2(src, d)
        laid += 1
    gone = 0
    for p in removals_apply:
        d = os.path.join(WT, p)
        if os.path.exists(d):
            os.remove(d)
            gone += 1
    S.append('APPLIED: laid %d, already in place %d, removed %d' % (laid, kept, gone))
open(os.path.join(HERE, 'STAGE-SUMMARY.txt'), 'w').write('\n'.join(S) + '\n')
print('\n'.join(S))
