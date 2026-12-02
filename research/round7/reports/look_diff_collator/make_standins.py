#!/usr/bin/env python3
"""Rebuilds the one list of stand-ins: dk_compose/list/STAND-INS.md (Part 1: the kit, piece by piece).

Look DIFF collator, Dec 1, 2026. Reads only; writes the one list file (or --out).
Run again after a landing or after the kit switch:

  python3 make_standins.py                 the newest landing whose two records are on origin/main
  python3 make_standins.py --landing 9     that landing's records at origin/main
  python3 make_standins.py --rev <commit>  the records and the parts data as of that commit
  python3 make_standins.py --final <Data.tsv> --ptd <Data.tsv> --parts-dir <folder> --landing 9
                                           the record's paths by hand (a copy in /tmp, say)
  --load-dry <LOAD-DRY-landingN.md>        the lead's dry load (default: the one of that landing)
  --out <file>                             elsewhere than the one list file

A path may be written  git:<repo>:<rev>:<path in the repo>  and is then read with `git show`.
Nothing is decided here: every state word is sorted by the rule printed in the list's head from the
record's own fields, and the record's words stand beside it.
"""
import argparse, csv, glob, hashlib, io, json, os, re, subprocess, sys, collections

HOME = '/home/user/workspace'
REC = 'references/drafts/round-7/kit/records/Rouge lite Game - Round 7 Kit - '
ap = argparse.ArgumentParser()
ap.add_argument('--repo', default=f'{HOME}/tdr_r6')
ap.add_argument('--rev', default='origin/main', help='the commit the record and the parts data are read at')
ap.add_argument('--landing', default='newest', help='a landing number, or newest: the highest "As Of Landing N" among the records at --rev')
ap.add_argument('--final', default='', help='the final report Data.tsv (default: found at --rev for --landing)')
ap.add_argument('--ptd', default='', help='the path to done Data.tsv (default: found at --rev for --landing)')
ap.add_argument('--load-dry', default='', help="the lead's dry load of the kit (default: lead/integrate3/LOAD-DRY-landing<N>.md if it stands; 'none' to leave it out)")
ap.add_argument('--parts-dir', default='', help='a folder holding kit_parts_status.json and kit_parts_measured.json (default: references/kit/parts at --rev)')
ap.add_argument('--order-dir', default=f'{HOME}/dk_decisions/round7/lead/kit-redraw')
ap.add_argument('--compose', default=f'{HOME}/dk_compose')
ap.add_argument('--out', default=f'{HOME}/dk_compose/list/STAND-INS.md')
ap.add_argument('--lead-lines', default=os.path.join(os.path.dirname(os.path.abspath(__file__)), 'STANDINS-lead-lines.md'), help='with --part2 build: a file of stand-ins the lead holds that stand in no writer\'s file; each line that begins with a dash is one, copied whole')
ap.add_argument('--round', default='', help='with --part2 build: the folder of a farm round (it holds layouts/t100, t125, t150); the parts the lead names are looked up in its layout files')
ap.add_argument('--keep-quotes', action='store_true', help='leave the double quotation marks of the copied words as they are (default: write them as code marks; see code_marks)')
ap.add_argument('--part2', default='', help='build: make Part 2 from the writers\' RULES.md, DIFF.md and OPEN.md (standins_part2.py beside this script); or a Markdown file to append as Part 2')
A = ap.parse_args()


def read(path):
    if path.startswith('git:'):
        _, repo, rev, p = path.split(':', 3)
        return subprocess.run(['git', '-C', repo, 'show', f'{rev}:{p}'], capture_output=True, check=True).stdout
    return open(path, 'rb').read()


def sha(b): return hashlib.sha256(b).hexdigest()
def sh(cmd): return subprocess.run(cmd, shell=True, capture_output=True, text=True).stdout.strip()
def tsv(b): return list(csv.reader(io.StringIO(b.decode('utf-8')), delimiter='\t', quoting=csv.QUOTE_NONE))
def esc(t): return re.sub(r'\s+', ' ', str(t)).replace('|', '\\|').strip()


def cut(t, n=300):
    t = esc(t)
    if len(t) <= n: return t
    return t[:n].rsplit(' ', 1)[0] + ' [cut]'


def shown(path):  # a path as the repo names it
    if path.startswith('git:'): return '`' + path.split(':', 3)[3] + '` (read with `git show ' + path.split(':', 3)[2] + ':`)'
    for a, b in ((HOME + '/dk_decisions/round7/lead/', 'research/round7/lead/'), (HOME + '/dk_decisions/round7/', 'research/round7/reports/'),
                 (HOME + '/dk_compose/list/', 'research/round7/compose/list/')):
        if path.startswith(a): path = b + path[len(a):]
    return '`' + path + '`'


now = sh("TZ=America/Boise date '+%-I:%M %p MT, %a %b %-d, %Y'")
rev = sh(f"git -C '{A.repo}' rev-parse --short=8 '{A.rev}'")
if not rev: sys.exit(f'cannot read {A.rev} in {A.repo}')
names = sh(f"git -C '{A.repo}' ls-tree -r --name-only {rev} -- 'references/drafts/round-7/kit/records/'").split('\n')
fin = {int(m.group(1)): n for n in names for m in [re.search(r'Final Report Draft \d+ As Of Landing (\d+) .* - Data\.tsv$', n)] if m}
ptd = {int(m.group(1)): n for n in names for m in [re.search(r'Path To Done As Of Landing (\d+) .* - Data\.tsv$', n)] if m}
if A.landing == 'newest':
    both = sorted(set(fin) & set(ptd))
    if not both and not (A.final and A.ptd): sys.exit('no landing has both records at ' + rev)
    A.landing = str(both[-1]) if both else 'UNKNOWN'
if not A.final:
    if int(A.landing) not in fin: sys.exit(f'no final report for landing {A.landing} at {rev}; there are {sorted(fin)}')
    A.final = f'git:{A.repo}:{rev}:{fin[int(A.landing)]}'
if not A.ptd:
    if int(A.landing) not in ptd: sys.exit(f'no path to done for landing {A.landing} at {rev}; there are {sorted(ptd)}')
    A.ptd = f'git:{A.repo}:{rev}:{ptd[int(A.landing)]}'

# ---------- the record ----------
fb = read(A.final); pb = read(A.ptd)
F = tsv(fb); P = tsv(pb)
fh = F[0]; ph = P[0]
need_f = ['part', 'code', 'piece(s)', 'bin', 'where it stands', 'ledger state', 'newest blind reading', 'why, with whose', 'faults named']
for c in need_f:
    if c not in fh: sys.exit(f'final report: no column "{c}"; columns are {fh}')
fi = {c: fh.index(c) for c in fh}
si_col = next(i for i, c in enumerate(fh) if c.startswith('STAND-IN'))
tries_col = next((i for i, c in enumerate(fh) if c.startswith('tries spent')), None)
pi = {c: ph.index(c) for c in ph}
ENT = [r for r in F[1:] if r[fi['part']] == 'B']
KPIC = [r for r in F[1:] if r[fi['part']] == 'A']
owe = {r[pi['id']]: r for r in P[1:] if r[pi['kind']] == 'entry'}
oweK = [r for r in P[1:] if r[pi['kind']] == 'K']

pd = A.parts_dir or f'git:{A.repo}:{rev}:references/kit/parts'
sb = read(pd + '/kit_parts_status.json'); mb = read(pd + '/kit_parts_measured.json')
S = json.loads(sb); M = json.loads(mb)
RP = S.get('redraw_parts', {})
pieces = [(p, pc, v) for p, d in RP.items() for pc, v in d.items()]
ids = [r[fi['code']] for r in ENT]
idset = set(ids)
name_of = {r[fi['code']]: r[fi['piece(s)']] for r in ENT}


def entry_of(part, pc, v):
    """which entry a piece of the parts data belongs to, and by what"""
    m = re.search(r'entry ([A-Za-z0-9.]+)\s*$', str(v.get('ledger') or ''))
    if m and m.group(1) in idset: return m.group(1), 'ledger'
    code = str(v.get('take', '')).split(' ')[0].rstrip(',')
    for c in ([code, code[1:]] if code.startswith('R') else []):
        while c:
            if c in idset: return c, 'take'
            if not c[-1].isalpha() or not (c[-1].islower() or c[-1] == 'L'): break
            c = c[:-1]
    for e, n in name_of.items():
        if n in (part, f'{part}.{pc}'): return e, 'name'
    for e, n in name_of.items():  # card.frame.cosmetic.3 and frame_3
        m = re.match(r'(card\.frame\.cosmetic)\.(\d)$', n)
        if m and part == m.group(1) and pc == f'frame_{m.group(2)}': return e, 'name'
    return None, None


by_entry = collections.defaultdict(list); loose = []
for part, pc, v in pieces:
    e, how = entry_of(part, pc, v)
    (by_entry[e].append((part, pc, v, how)) if e else loose.append((part, pc, v)))

# ---------- the lead's dry load: which piece becomes which part of the composing tool ----------
ld = A.load_dry or f'{HOME}/dk_decisions/round7/lead/integrate3/LOAD-DRY-landing{A.landing}.md'
loads = {}; noload = set(); ld_head = ''
if ld != 'none' and os.path.exists(ld):
    sec = ''
    for l in open(ld, encoding='utf-8').read().split('\n'):
        if l.startswith('## '): sec = l[3:]
        elif l.startswith('MEASURED') and not ld_head: ld_head = l.strip()
        elif sec.startswith('Loaded'):
            c = [x.strip() for x in l.strip().strip('|').split('|')]
            if len(c) >= 4 and '/' in c[0] and c[0] != 'kit piece': loads[tuple(c[0].split('/', 1))] = (c[1], c[3])
        elif sec.startswith('Pieces with no part'):
            m = re.match(r'- (\S+?)/(\S+) ', l)
            if m: noload.add((m.group(1), m.group(2)))
else: ld = ''
def load_cell(e):
    if not ld: return ''
    ps = by_entry.get(e, [])
    if not ps: return ' After the switch: the parts data files no piece under this entry.'
    y = sorted({f"`{loads[(p, pc)][0]}`" for p, pc, _, _ in ps if (p, pc) in loads})
    n = sum(1 for p, pc, _, _ in ps if (p, pc) in noload)
    u = len(ps) - n - sum(1 for p, pc, _, _ in ps if (p, pc) in loads)
    t = f" After the switch (the lead's dry load): {len(ps) - n - u} of {len(ps)} piece{'' if len(ps) == 1 else 's'} load{'s' if len(ps) == 1 else ''}" + (' as ' + ', '.join(y) if y else '')
    if n: t += f"; {n} with no part in the tool"
    if u: t += f"; {u} not in the dry load (UNKNOWN)"
    return t + '.'

# ---------- what the composed pictures list ----------
out = os.path.join(A.compose, 'out')
screens = sorted(x for x in os.listdir(out) if os.path.isdir(os.path.join(out, x, 'look')))
used = collections.defaultdict(set); nfiles = 0; newest = 0; placeh = set(); not_of_round = []
def of_round(s, f):
    # with --round: a measures file counts only where the round holds the layout it was drawn from, at its size
    if not A.round: return True
    stem = os.path.basename(f)[:-len('_measures.json')]; size = 't100'
    for z in ('t125', 't150'):
        if stem.endswith('_' + z): stem, size = stem[:-len(z) - 1], z
    return os.path.isfile(os.path.join(A.round, 'layouts', size, s, stem + '.json'))
for s in screens:
    for f in sorted(glob.glob(os.path.join(out, s, '*_measures.json'))):
        if not of_round(s, f): not_of_round.append(f'{s}/{os.path.basename(f)}'); continue
        try: d = json.load(open(f))
        except Exception: continue
        nfiles += 1; newest = max(newest, os.path.getmtime(f))
        for p in d.get('parts_used', []): used[p].add(s)
        placeh.update(d.get('placeholders_used', []))
try: PJ = json.load(open(os.path.join(A.compose, 'parts', 'parts.json')))
except Exception: PJ = {}
newest_s = sh(f"TZ=America/Boise date -d @{int(newest)} '+%-I:%M %p MT, %b %-d'") if newest else 'UNKNOWN'

# names paired by my reading (the two files name one thing unlike); source in the third cell
READ = [
    ('RI.11', ['icon.horse_head'], 'my reading of the two names'),
    ('RI.14', ['icon.castle', 'icon.crossed_swords'], 'my reading of the two names'),
    ('RI.18', ['icon.turn_left', 'icon.turn_right'], 'my reading of the two names'),
    ('RI.19', ['icon.step_left', 'icon.step_right'], 'my reading of the two names'),
    ('RI.23', ['icon.gate'], 'my reading of the two names'),
    ('RI.25', ['icon.element.'], 'my reading of the two names'),
    ('RI.8', ['icon.stat.'], "the parts data's part name `icon.stat`"),
    ('T2.fills', ['bar.fill.red', 'bar.fill.cyan'], "STATED by the head of T2 in `research/round7/lead/kit-redraw/THIRD-LIST.md`"),
    ('T6', ['box.block'], "STATED by the head of T6 in `research/round7/lead/kit-redraw/THIRD-LIST.md`"),
]
idlike = re.compile(r'^[a-z0-9_.]+$')
match = collections.defaultdict(list)  # entry -> [(compose id, tag)]
taken = {}
allc = sorted(set(used) | {k for k, v in PJ.items() if isinstance(v, dict) and v.get('status')})
cands = []
for e in ids:
    n = name_of[e]
    if idlike.match(n): cands.append((len(n), e, n, 'n'))
for c in allc:
    best = None
    for ln, e, n, tag in cands:
        if c == n or c.startswith(n + '.'):
            if best is None or ln > best[0]: best = (ln, e, tag)
    if best: taken[c] = (best[1], 'n')
for e in ids:
    for part, pc, v, how in by_entry.get(e, []):
        base = re.sub(r'_(t|h)\d+$', '', pc)
        for c in (f'{part}.{pc}', f'{part}.{base}'):
            if c in allc and c not in taken: taken[c] = (e, 'p')
for e, pats, src in READ:
    if e not in idset: continue
    for c in allc:
        if c in taken: continue
        if any(c == p or (p.endswith('.') and c.startswith(p)) for p in pats): taken[c] = (e, 'r')
for c, (e, tag) in taken.items(): match[e].append((c, tag))
uncovered = [c for c in sorted(used) if c not in taken]


def pj_status(c):
    v = PJ.get(c)
    if not isinstance(v, dict): return 'none, a placeholder drawn by the tool' if c in placeh else 'not in `parts.json`'
    s = v.get('status') or 'no status'
    return s


def screens_cell(e):
    ms = sorted(match.get(e, []))
    if not ms:
        return 'No part of this name is in any picture\'s list (MEASURED by name). Whether a picture draws it under another name is UNKNOWN.' + load_cell(e)
    scr = sorted(set(s for c, _ in ms for s in used.get(c, ())))
    tagw = {'n': 'by the entry\'s name', 'p': 'by the piece\'s file name', 'r': 'paired by reading, see the head'}
    names = '; '.join(f"`{c}` ({tagw[t]}; the tool's part: {pj_status(c)}; {len(used.get(c, ()))} screen{'' if len(used.get(c, ())) == 1 else 's'})" for c, t in ms)
    if not scr: return f"{names}. Used on no screen (MEASURED)." + load_cell(e)
    return f"{names}. Screens ({len(scr)}): {', '.join(scr)}." + load_cell(e)


# ---------- the state of each entry ----------
def state(r):
    stands = r[fi['where it stands']]; led = r[fi['ledger state']]; b = r[fi['bin']]; br = r[fi['newest blind reading']]
    landed = stands not in ('not landed', '-', '')
    clear = bool(re.search(r':\s*clear\b', br)); shows = 'shows' in br
    tries = tries_col is not None and r[tries_col].startswith('yes')
    if landed:
        if b == 'fault' or shows or re.search(r'fault|shows|stand-in', led) or tries: return 'landed with a fault'
        if clear: return 'landed clear'
        return 'landed, not read blind'
    if 'held for' in led: return 'held for Project Planner'
    if led == 'not painted': return 'not painted'
    return 'not landed'


cc = collections.Counter(esc(r[pi['can root order it now']]) for r in owe.values())
common_can = cc.most_common(1)[0][0] if cc else ''
nst_ids = [r[fi['code']] for r in ENT if 'not yet staged' in r[fi['where it stands']]]; nst = len(nst_ids)
land_log = [x for x in sh(f"git -C '{A.repo}' log -12 --format='%h %s' {rev}").split('\n') if re.search(r'landing \d+', x, re.I)]
land_log = ', '.join(f"{x.split()[0]} landing {re.search(r'landing (\d+)', x, re.I).group(1)}" for x in land_log)
ORDER = ['landed clear', 'landed, not read blind', 'landed with a fault', 'not landed', 'held for Project Planner', 'not painted']
rows = []
for r in ENT:
    e = r[fi['code']]; st = state(r)
    words = [f"ledger state: {esc(r[fi['ledger state']])}", f"bin: {esc(r[fi['bin']])}"]
    br = r[fi['newest blind reading']]
    words.append('newest blind reading: ' + (cut(br, 200) if br not in ('-', '') else 'none in the record'))
    fn = r[fi['faults named']]
    if fn not in ('-', '', 'none named in the files read'): words.append('faults named: ' + cut(fn, 220))
    if tries_col is not None and r[tries_col] not in ('-', ''): words.append('tries: ' + esc(r[tries_col]))
    if st in ('landed with a fault', 'not landed', 'held for Project Planner', 'not painted'):
        words.append('why: ' + cut(r[fi['why, with whose']], 240))
    for part, pc, v, how in by_entry.get(e, []):
        if v.get('status') == 'fault':
            words.append(f"parts data, `{part}.{pc}` status fault" + (': ' + cut(v['fault'], 200) if v.get('fault') else ''))
    if r[si_col] not in ('-', ''): words.append(cut(r[si_col], 240))
    land = esc(r[fi['where it stands']])
    pl = collections.Counter(str(v.get('landing')) for _, _, v, _ in by_entry.get(e, []))
    if pl:
        land += '. Parts data: ' + ', '.join(f"{n} piece{'s' if n > 1 else ''} " + ('with no landing number' if k == 'None' else f'landing {k}') for k, n in sorted(pl.items()))
    o = owe.get(e)
    if o:
        can = esc(o[pi['can root order it now']])
        ow = f"{esc(o[pi['who owes it']])}: {cut(o[pi['the one thing owed']], 200)} (" + ('' if can == common_can else f"can root order it now: {cut(can, 120)}; ") + f"{esc(o[pi['label']])})"
    else:
        ow = 'No row in the path record' + (' (it leaves out an entry whose tries are spent and that is shown with its fault).' if 'tries spent' in r[fi['ledger state']] else '.')
    rows.append((e, r[fi['piece(s)']], st, '; '.join(words), land, ow, screens_cell(e)))

cnt = collections.Counter(x[2] for x in rows)
who = collections.Counter(esc(owe[e][pi['who owes it']]) if e in owe else 'no row' for e in ids)
lab = collections.Counter(esc(owe[e][pi['label']]) for e in ids if e in owe)
nowhere = [x[0] for x in rows if not match.get(x[0])]
onnone = [x[0] for x in rows if match.get(x[0]) and not any(used.get(c) for c, _ in match[x[0]])]

# does the record hold every numbered entry of the order, and T1 to T13?
miss = []
try:
    ot = open(os.path.join(A.order_dir, 'KIT-REDRAW-ORDER.md')).read()
    onum = set(re.findall(r'^### (\d\.\d+) ', ot, re.M)) | set(re.findall(r'^\| (3\.\d+) \|', ot, re.M))
    tt = open(os.path.join(A.order_dir, 'THIRD-LIST.md')).read()
    tnum = set(re.findall(r'^### (T\d+) ', tt, re.M))
    miss = sorted(x for x in onum if x not in idset) + sorted(x for x in tnum if x not in idset and not any(i.startswith(x) for i in idset))
    ocount = (len(onum), len(tnum))
except Exception as ex:
    ocount = None

head_rev = sh(f"git -C '{A.repo}' log -1 --format='%h %s' {rev}")


def kit_at_round():
    """The lead's file in the round's folder that says which kit files the pictures are drawn with (KIT-AT-ROUND*.md). Its figures are copied."""
    if not A.round: return None
    fs = sorted(glob.glob(os.path.join(A.round, 'KIT-AT-ROUND*.md')))
    if not fs: return None
    b = open(fs[-1], 'rb').read(); x = b.decode('utf-8', 'replace')
    m = re.search(r'(\d+) the same, (\d+) differ, (\d+) not on main', x); c = re.search(r'main at commit ([0-9a-f]{7,40})', x)
    u = re.search(r'(\d+) stand under `([^`]+)` and (\d+) under `([^`]+)`', x); w = re.search(r'Written by (.*?) at (.*?) \(clock read\)', x)
    if not (m and c and u): return {'as': shown(fs[-1]), 'md5': hashlib.md5(b).hexdigest(), 'read': False}
    return {'as': shown(fs[-1]), 'md5': hashlib.md5(b).hexdigest(), 'read': True, 'same': int(m.group(1)), 'differ': int(m.group(2)), 'not': int(m.group(3)), 'commit': c.group(1),
            'n1': int(u.group(1)), 'd1': u.group(2), 'n2': int(u.group(3)), 'd2': u.group(4), 'who': re.sub(r' \(the lead\)', '', w.group(1)) if w else 'UNKNOWN', 'when': w.group(2) if w else 'a time not read here'}


def head_note():
    """What the pictures are drawn with: from the round's SNAPSHOT.txt and the `made` lines of parts.json. Nothing is inferred."""
    pjf = os.path.join(A.compose, 'parts', 'parts.json')
    try: live = hashlib.md5(open(pjf, 'rb').read()).hexdigest()
    except Exception: live = ''
    t = 'What the pictures are drawn with. '
    snap = ''
    if A.round:
        ra = shown(A.round).strip('`')
        try: snap = open(os.path.join(A.round, 'SNAPSHOT.txt'), encoding='utf-8').read()
        except Exception: snap = ''
        m1 = re.search(r'start (.*?), epoch (\d+)', snap); m2 = re.search(r'parts/parts\.json ([0-9a-f]{32})', snap)
        t += f"The pictures read here are those of the round `{ra}`. They are drawn with the parts of the tool as live at the round's snapshot"
        t += (f", {m1.group(1)} (epoch {m1.group(2)})" if m1 else ' (its time is UNKNOWN here)')
        if m2:
            t += f": `parts/parts.json` md5 `{m2.group(1)}` (STATED in `{ra}/SNAPSHOT.txt`; "
            t += ('the file in the tool has the same md5 at this run, MEASURED' if live == m2.group(1) else f'the file in the tool has md5 `{live or "UNKNOWN"}` at this run, MEASURED: it is not the same file, and what follows is counted on the file as it is now') + '). '
        else: t += f"; the md5 of `parts/parts.json` at the snapshot is UNKNOWN here (the file in the tool has md5 `{live or 'UNKNOWN'}` at this run, MEASURED). "
    else: t += f"The pictures are drawn with the parts of the tool, `dk_compose/parts/parts.json` (md5 `{live or 'UNKNOWN'}` at this run, MEASURED). "
    loaded = collections.Counter(); changed = collections.defaultdict(list); drafts = collections.defaultdict(list); lands = set()
    for k, v in PJ.items():
        if not isinstance(v, dict): continue
        md = str(v.get('made', ''))
        m = re.search(r'loaded by load_kit\.py on ([A-Z][a-z]{2} \d+, \d{4}, \d+:\d\d [AP]M MT)', md)
        if m: loaded[m.group(1)] += 1
        m = re.search(r'the picture changed on ([A-Z][a-z]{2} \d+, \d{4}, \d+:\d\d [AP]M MT) to the one of main at ([0-9a-f]{7,})', md)
        if m: changed[(m.group(1), m.group(2))].append(k)
        m = re.match(r'(release \d+\w?), a draft take', md)
        if m: drafts[m.group(1)].append(k)
        if m is None and re.search(r'loaded by load_kit\.py', md): lands.update(re.findall(r'landing \d+', md))
    kr = kit_at_round()
    if kr and kr['read']:
        n = kr['same'] + kr['differ'] + kr['not']
        t += (f"The kit's files behind them are those main holds at commit {kr['commit']}" + (' (the commit the record and the parts data are read at here)' if rev.startswith(kr['commit'][:8]) or kr['commit'].startswith(rev) else '')
              + f": MEASURED by {kr['who']} in {kr['as']} (written {kr['when']}; md5 `{kr['md5']}` at this run), of the {n} files that `parts.json` named at the snapshot {kr['same']} are byte for byte the file of main at that commit, {kr['differ']} differ and {kr['not']} are not on main; "
              f"{kr['n1']} stand under `{kr['d1']}` and {kr['n2']} under `{kr['d2']}`. ")
    elif lands: t += "Which landing's pieces these are: the `made` lines of `parts.json` name " + ', '.join(sorted(lands)) + ' (STATED there). '
    else: t += "Which landing's pieces these are is UNKNOWN here: `parts.json` names no landing for a piece it loaded. "
    if loaded and not (kr and kr['read']):
        t += 'What its `made` lines state (counted by this script): ' + ' and '.join(f"{n} part{'s' if n != 1 else ''} loaded by `load_kit.py` on {d}" for d, n in sorted(loaded.items(), key=lambda x: -x[1]))
        if changed: t += '; of these, ' + '; '.join(f"{len(ks)} with the picture changed on {d} to the one of main at {c} ({', '.join('`' + x + '`' for x in sorted(ks))})" for (d, c), ks in sorted(changed.items()))
        t += '. '
    for rel, ks in sorted(drafts.items()):
        try: lead_says = all(x in open(A.lead_lines, encoding='utf-8').read() for x in ks) and A.part2 == 'build'
        except Exception: lead_says = False
        t += (f"{len(ks)} part{'s' if len(ks) != 1 else ''} of {rel} {'are' if len(ks) != 1 else 'is'} drawn from draft takes and not from landed kit pieces: " + ', '.join('`' + x + '`' for x in sorted(ks))
              + f" (STATED by the `made` line of each, which begins `{rel}, a draft take`" + ("; Project Planner's lines in Part 2 say the same" if lead_says else '') + '). ')
    if not drafts: t += 'No part of the tool says of itself that it is a draft take. '
    if kr and kr['read']: t += "A file that changes on main after that commit is not in the pictures. The landing's number of a piece is not read from these files: it stays with the record's own fields (the cell `Landing` in the table of Part 1)."
    else: t += 'A piece landed after that is not in the pictures: they hold what `parts.json` held when they were drawn, and no more.'
    return t


def code_marks(lines):
    """Double quotation marks stand around Brandon's words alone. A pair set by a record, a writer or this script is written as code marks;
    as single quotation marks where it stands inside code marks, holds a code mark or touches one. A cell with an odd count is left."""
    st = collections.Counter(); out = []
    def one(m):
        t = m.group(1); pre = m.string[:m.start()]; nxt = m.string[m.end():m.end() + 1]
        if re.search(r'Brandon[^.`"]{0,60}[:,]\s*$', pre): st['kept'] += 1; return m.group(0)
        if pre.count('`') % 2 == 1 or '`' in t or pre.endswith('`') or nxt == '`' or not t.strip(): st['single'] += 1; return "'" + t + "'"
        st['code'] += 1; return '`' + t + '`'
    for l in lines:
        if '"' not in l: out.append(l); continue
        cells = l.split(' | ') if l.startswith('|') else [l]
        for i, c in enumerate(cells):
            if '"' not in c: continue
            tail = ''
            if c.count('"') % 2:
                j = c.rfind('"'); rest = c[j + 1:]
                # words this script cut short: the mark that opens them has no partner; the code marks close before [cut]
                if rest.rstrip().endswith('[cut]') and '`' not in rest and c[:j].count('`') % 2 == 0 and not c[:j].endswith('`'):
                    w = rest.rstrip()[:-len('[cut]')].rstrip()
                    tail = '`' + w + '` [cut]' + rest[len(rest.rstrip()):]; c = c[:j]; st['cut'] += 1
                else: st['left'] += c.count('"'); st['left cells'] += 1; continue
            cells[i] = re.sub(r'"([^"]*)"', one, c) + tail
        out.append(' | '.join(cells))
    return out, st
KR = kit_at_round()
L = []
L += ['# Stand-ins on the composed screens: what is not final, and what ends it', '',
      f"Made by `research/round7/reports/look_diff_collator/make_standins.py` (look DIFF collator) at {now} (clock read). Run it again after a landing or a new round; it rebuilds this file from the sources below and decides nothing.", '',
      head_note(), '', '@@MARKS@@', '',
      'Only Brandon approves a look. A state here is a sorting of the record\'s words, not an approval.', '',
      '## Part 1. The kit, piece by piece', '',
      '### Sources', '',
      f"- The reference chat's record, as of landing {A.landing}: the final kit report, {shown(A.final)}, sha256 `{sha(fb)[:16]}`, {len(ENT)} entries and {len(KPIC)} K pictures; the path to done, {shown(A.ptd)}, sha256 `{sha(pb)[:16]}`, {len(P) - 1} rows. Both are painter_ab's; their labels are carried as they stand.",
      f"- The parts data: `references/kit/parts/kit_parts_status.json` (sha256 `{sha(sb)[:16]}`) and `kit_parts_measured.json` (sha256 `{sha(mb)[:16]}`), read at commit `{head_rev}` (MEASURED by `git log -1` on `{A.rev}`). Its own words: revision \"{cut(S.get('revision', 'UNKNOWN'), 150)}\". MEASURED: {len(RP)} redraw parts, {len(pieces)} pieces; in the measured file {sum(len(d) for d in M.get('redraw_parts', {}).values())} pieces.",
      *([f"- The lead's dry load of this kit into the composing tool: {shown(ld)}. Its head: \"{esc(ld_head)}\" Read here: {len(loads)} pieces load as a part of the tool, {len(noload)} have no part. It wrote nothing; the pictures are not yet drawn with these."] if ld else ([f"- The kit's files at the round: {KR['as']} (md5 `{KR['md5']}` at this run), by {KR['who']}, written {KR['when']}. MEASURED by him there: {KR['same']} of the {KR['same'] + KR['differ'] + KR['not']} files that `parts/parts.json` named at the round's snapshot are byte for byte the file of main at commit {KR['commit']}; {KR['differ']} differ, {KR['not']} are not on main. This script copies his figures and compares no file itself."] if KR and KR['read'] else [f"- The kit's files at the round: {KR['as']} was found and its figures were not read by this script (UNKNOWN here)."] if KR else ["- The kit's files at the round: no file of the lead's found; which files the pictures are drawn with is UNKNOWN here beyond the note at the head."])),
      f"- The composed pictures: the `parts_used` list of {nfiles} measures files in `dk_compose/out/<screen>/` of {len(screens)} screens (MEASURED by this script at the time above; the newest file is of {newest_s}). `dk_compose/out/USES.md` is of Nov 30, 1:51 PM MT and knows 42 folders, so the same measures files are read here directly. A picture made before its module last changed still counts." + ((f" Only the pictures of the round `{shown(A.round).strip('`')}` are read (a measures file counts where the round holds the layout it was drawn from, at its Text size)" + (f"; {len(not_of_round)} measures files in the same folders are of no layout of the round and are left out: " + ', '.join(f'`{x}`' for x in not_of_round[:12]) + (' and more' if len(not_of_round) > 12 else '') if not_of_round else '') + '.') if A.round else ''),
      '- The order and its added lists: `research/round7/lead/kit-redraw/KIT-REDRAW-ORDER.md`, `LEAD-ADDITIONS.md`, `THIRD-LIST.md`.' + (f" MEASURED: the order numbers {ocount[0]} entries 1.1 to 3.35 and the third list T1 to T13 ({ocount[1]}); " + ('every one has a line below.' if not miss else 'with no line in the record: ' + ', '.join(miss) + '.') if ocount else ' Not read (UNKNOWN).'), '',
      '### How a state is sorted (by this script, from the record\'s fields; the record\'s words stand in the next cell)', '',
      '- `landed clear`: the record names a landing, its bin is not `fault`, and its newest blind reading says clear. The record itself says of every redraw piece: "' + cut(S.get('redraw_statuses_note', ''), 200) + '"',
      '- `landed, not read blind`: the record names a landing and has no blind reading for the part. Whether it is clear is UNKNOWN.',
      '- `landed with a fault`: the record names a landing and its bin is `fault`, or its newest blind reading shows, or its ledger state speaks of a fault, a showing or a stand-in. The fault is in the record\'s words.',
      '- `not landed`: no landing in the record, and the ledger state is neither held nor not painted. What is owed, and by whom, is in the next cell but one.',
      '- `held for Project Planner`: the ledger state says held.',
      '- `not painted`: the ledger state says not painted; the record\'s words say whether code, another piece or nothing stands in its place.', '',
      '### How a screen is found for an entry', '',
      'A part id in a picture\'s list is given to an entry (a) by the entry\'s own name, where the name is a part id: the same id, or an id that begins with it and a full stop, the longest name winning; (b) by the file name `<part>.<piece>` of a piece the parts data files under the entry; (c) by a pairing of two unlike names, which is not in any record: ' +
      '; '.join(f"{e} with `{'`, `'.join(p + '*' if p.endswith('.') else p for p in pats)}` ({src})" for e, pats, src in READ if e in idset) +
      '. Pairings marked "my reading" are mine and may be wrong (UNKNOWN to the record). The ids are those of the parts of the tool in `dk_compose/parts/parts.json`, which the pictures are drawn with; `the tool\'s part` gives that part\'s status there.', '',
      '### Counts (MEASURED by this script on the record)', '',
      f"- Entries: {len(rows)}. " + '; '.join(f"{k} {cnt.get(k, 0)}" for k in ORDER) + '.',
      '- Who owes the next thing (path record): ' + '; '.join(f"{k} {v}" for k, v in who.most_common()) + '. Its labels on these rows: ' + '; '.join(f"{k} {v}" for k, v in lab.most_common()) + '.',
      f"- Where the owed cell names Brandon and says no more, the path record's cell \"can root order it now\" reads: \"{common_can}\" ({cc.get(common_can, 0)} rows).",
      f"- Entries with no part of their name in any picture's list: {len(nowhere)} ({', '.join(nowhere)}). Entries whose part is in `parts.json` and on no screen: {len(onnone)}" + (f" ({', '.join(onnone)})" if onnone else '') + '.',
      *([f"- The record says \"not yet staged\" of a landing in {nst} entr{'y' if nst == 1 else 'ies'} ({', '.join(nst_ids)}), while `git log` at `{rev}` shows these landing commits (MEASURED): {land_log}. The record's words are left as they stand."] if nst else []),
      *([f"- After the switch, by the lead's dry load: of the {sum(1 for e in ids if by_entry.get(e))} entries the parts data files a piece under, {sum(1 for e in ids if any((p, pc) in loads for p, pc, _, _ in by_entry.get(e, [])))} have a piece that loads as a part of the tool and {sum(1 for e in ids if by_entry.get(e) and not any((p, pc) in loads for p, pc, _, _ in by_entry[e]))} have none ({', '.join(e for e in ids if by_entry.get(e) and not any((p, pc) in loads for p, pc, _, _ in by_entry[e]))}). {sum(1 for e in ids if not by_entry.get(e))} entries have no piece in the parts data."] if ld else []),
      f"- Pieces of the parts data given to no entry by ledger, take or name: {len(loose)}" + (' (' + ', '.join(f'`{p}.{pc}`' for p, pc, _ in loose) + ')' if loose else '') + '.',
      f"- The path record also holds {len(oweK)} rows for K pictures of the earlier kit (a cutter measure owed on each): " + ', '.join(esc(r[pi['id']]) for r in oweK) + '. They are in the second table below by part.', '']
L += ['### The entries', '',
      '| Entry | Part | State | The record\'s words (STATED by painter_ab\'s record unless a cell says otherwise) | Landing | Owed next, and by whom | Composed screens that list the part (MEASURED) |',
      '|---|---|---|---|---|---|---|']
for e, n, st, w, land, ow, sc in rows:
    L.append(f"| {e} | {'`' + n + '`' if idlike.match(n) else esc(n)} | {st} | {w} | {land} | {ow} | {sc} |")
L.append('')

# second table: parts in the pictures that no entry covers
kp = S.get('parts', {})
kof = {}
for r in KPIC:
    for m in re.finditer(r'([a-z0-9_.]+):([a-z0-9_]+) \((K\d+[A-Z]?) t\d+\): ([^;]+)', r[fi['piece(s)']]):
        for key in (m.group(1), f'{m.group(1)}.{m.group(2)}'): kof.setdefault(key, []).append(f"{m.group(3)}: {m.group(4).strip()}")
L += ['### Parts the pictures list that no entry above covers', '',
      f"MEASURED: {len(uncovered)} part ids. These are pieces of the earlier kit that the order does not paint again, and names the pairing above did not reach. The K picture and its bin are from the final report's part A where the name stands there in full; a cut name there is not matched (UNKNOWN).", '',
      '| Part id in the pictures | The tool\'s part: status in `parts.json` | Its fault there | K picture in the record | Screens |', '|---|---|---|---|---|']
for c in uncovered:
    v = PJ.get(c) if isinstance(PJ.get(c), dict) else {}
    k = kof.get(c) or kof.get(c.rsplit('.', 1)[0]) or []
    scr = sorted(used[c])
    L.append(f"| `{c}` | {pj_status(c)} | {cut(v.get('fault', '') or '-', 200)} | {esc('; '.join(sorted(set(k)))) or 'not found by name'} | {len(scr)}: {', '.join(scr)} |")
L.append('')
p2stats = None
if A.part2 == 'build':  # the Part 2 pass: the writers' stand-ins and open points, and the cross-check
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import standins_part2
    L2, p2stats = standins_part2.build(A.compose, rows, match, now, used=used, lead_file=A.lead_lines, round_dir=A.round, round_as=shown(A.round).strip('`') if A.round else '')
    L += L2
elif A.part2 and os.path.exists(A.part2): L += [open(A.part2).read().rstrip(), '']
else: L += ['## Part 2. The writers\' stand-ins', '', 'Not written yet: it waits for every screen\'s `RULES.md` (the lead\'s mail).', '']
marks = None
if not A.keep_quotes: L, marks = code_marks(L)
k = L.index('@@MARKS@@')
if marks is None: del L[k:k + 2]
else:
    L[k] = (f"Quotation marks. Double quotation marks stand in this list around Brandon's words alone. Where a record, a writer or this script had set them around other words, this script writes those words in code marks: {marks['code']} pairs. "
            f"{marks['single']} pairs are written as single quotation marks instead, since they stand inside code marks, hold a code mark or touch one. Kept, as words of Brandon's: {marks['kept']} pairs. "
            + (f"{marks['cut']} marks open words of the record that this script cut short, so they have no partner: those words stand in code marks that close before `[cut]`. " if marks['cut'] else '')
            + (f"Left as they were: {marks['left']} marks in {marks['left cells']} cells, where the count in the cell is odd. " if marks['left'] else 'None is left as it was. ') + 'No other sign of a copied word is changed (MEASURED by this script at this run).')
os.makedirs(os.path.dirname(A.out), exist_ok=True)
open(A.out, 'w').write('\n'.join(L) + '\n')
print('written', A.out, len(L), 'lines;', dict(cnt))
print('who', dict(who)); print('no name in pictures', len(nowhere), nowhere); print('on no screen', onnone)
if p2stats: print('part 2', p2stats)
print('marks', dict(marks) if marks is not None else 'kept')
print('loose pieces', [(p, pc) for p, pc, _ in loose]); print('uncovered', len(uncovered)); print('order ids missing in record', miss, ocount)
