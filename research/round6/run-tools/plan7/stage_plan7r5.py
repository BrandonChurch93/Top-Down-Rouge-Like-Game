#!/usr/bin/env python3
"""stage_plan7r5.py - painter_ab, PAB46. Builds r6/kit/STAGE-PLAN-7.md and .tsv, revision 5.

Revision 4 is kept beside it as r6/kit/STAGE-PLAN-7.rev4.md and .tsv; this tool reads rev4.tsv as its base.
Same rules as revision 4: a plan only; nothing staged; no Git; nothing read or written under game/.
Tree facts come from root's listing r6/state/head_tree_0edb751.txt. Blob ids are sha1("blob <size>\\0" + bytes).
Changes (root, PAB46 D):
- block 1 places LANDED.b18b (a85611e6...) instead of LANDED.b18; LANDED.b18 is kept and not placed.
- new rows, each sized, for what was filed after revision 4 was built (6:52 PM MT).
- rows whose reading is open are held (planned and sized, not placed).
Blind sources are read only to hash them. r6/marks/root_only/ is not opened.
"""
import collections, csv, glob, hashlib, json, os, re, shutil, subprocess, sys, time

W = '/home/user/workspace'
TREE = W + '/r6/state/head_tree_0edb751.txt'
TREE_SHA = '272ebe294103e1856c178a46fb6be2bb0a8f9d4bdb2428cdfbd9f1c9e4833e20'
REV4 = W + '/r6/kit/STAGE-PLAN-7.rev4.tsv'
REV4_SHA = 'b453b372'
R6E = 'references/drafts/round-6/extra'
RT = 'research/round6/run-tools'
KIT = 'references/drafts/round-7/kit'
P7 = 'Rouge lite Game - Round 7 Kit - '
P6 = 'Rouge lite Game - Round 6 '
FOLDERS = ('references/drafts/round-6/', 'research/round6/run-tools/', 'references/drafts/round-7/kit/', 'references/kit/parts/')
HELD = 'held: lands with phase 24'
OLD_LREAD = 'after painter_cd reads LANDED.b18'
LREAD = 'after painter_cd reads LANDED.b18b'
B18B = 'a85611e64712a4a16e3a8e45d5258582842f68667144af1c479be35d16ab71a7'
NEWLANDED = 'r6/kit/out/pab44/LANDED.b18b.proposed.json'
H_W5R3 = 'held: reading open (W5-r3 is being checked)'
H_E3R2 = 'held: reading open (E3-r2 is being checked)'
H_EF13 = "held: reading open (painter_ef's 13 decided mask sets)"
H_PAINT1 = 'held: reading open (LDB-PAINT-1 stills, no second hand yet)'
OUTJSON = '/dev/shm/pab46/plan7r5.json'

ROWS = []


def add(block, src, repo, note='', mark='', blind=False, new=True, tag=''):
    ROWS.append(dict(block=block, src=src, repo=repo, note=note, mark=mark, blind=blind, new=new, tag=tag))


def files(d):
    base = d if d.startswith('/') else W + '/' + d
    return sorted(os.path.relpath(p, base) for p in glob.glob(base + '/**/*', recursive=True)
                  if os.path.isfile(p) and '__pycache__' not in p)


def titled(stem, seps=r'[-_ ]+'):
    ws = [w for w in re.split(seps, stem) if w]
    return ' '.join(w.upper() if re.fullmatch(r'kbb\d+\w*', w, re.I) else (w if any(c.isupper() for c in w) else w.capitalize()) for w in ws)


# ---------- A. revision 4 rows ----------
assert hashlib.sha256(open(REV4, 'rb').read()).hexdigest().startswith(REV4_SHA)
rev4 = list(csv.DictReader(open(REV4, encoding='utf-8'), delimiter='\t', quoting=csv.QUOTE_NONE))
REV4_SRC = {}
for r in rev4:
    REV4_SRC[r['source_path']] = r['sha256']
    if r['source_path'].endswith('/'):
        continue  # the PB3 v2 folder row: written again below
    if r['repo_path'] == 'references/drafts/round-6/LANDED.json':
        continue  # block 1 now places LANDED.b18b
    mark, note = r['mark'], r['note']
    if mark == OLD_LREAD:
        mark = LREAD
        note = 'how LANDED.b18 was made from r3; LANDED.b18b is LANDED.b18 plus four evidenceOnly fields, so this is part of its making'
    add(r['block'], r['source_path'], r['repo_path'], note, mark, blind=r['block'].startswith('16'), new=False)

# ---------- 1. LANDED.json from LANDED.b18b ----------
add('1 LANDED.json', NEWLANDED, 'references/drafts/round-6/LANDED.json',
    "changes the landed file: LANDED.b18 (79357a12, kept, not placed) plus \"evidenceOnly\": true on the four UI86 plate 1 take 2 entries "
    "(4 differences, r6/kit/out/pab44/LANDED.b18b-differences.tsv); place_plan7 revision 5 pins this sha256 and places it only with "
    "LANDED_READ=<its sha256> given by root after painter_cd's read; always a copy (changed landed file)", LREAD, new=False)
for f, r in (('make_landed_b18b.py', RT + '/m5c/make_landed_b18b.py'),
             ('LANDED.b18b-differences.tsv', R6E + '/M5c/' + P6 + 'LANDED b18b Differences painter_ab - Data.tsv'),
             ('LANDED.b18b-proof.json', R6E + '/M5c/' + P6 + 'LANDED b18b Proof painter_ab.json')):
    add('1 LANDED.json', 'r6/kit/out/pab44/' + f, r, 'how LANDED.b18b was made from LANDED.b18, and its differences', LREAD)


# ---------- 18. Marks filed after revision 4 ----------
def mark_folder(src_dir, group, mark='', block=None, only_new=False):
    for f in files(src_dir):
        src = src_dir + '/' + f
        if only_new and src in REV4_SRC:
            continue
        b = os.path.basename(f)
        if b.endswith('.py'):
            repo = RT + '/' + group.lower() + '/' + b
        elif b.lower().endswith(('.png', '.jpg')) and not b.startswith('Rouge lite Game'):
            stem = os.path.splitext(b)[0]
            repo = R6E + '/' + group + '/' + P6 + group + ' ' + titled(stem, r'[_ ]+') + ' - %s' + os.path.splitext(b)[1]
        else:
            repo = R6E + '/' + group + '/' + b
        add(block or ('18 Marks after rev 4: ' + group), src, repo, 'as filed in ' + src_dir + '/', mark, tag=group)


mark_folder('r6/marks/inbox/x_hbb_W5_check_2', 'W5-check-2')
mark_folder('r6/marks/inbox/x_hba_B8_read', 'B8-read')
mark_folder('r6/marks/inbox/x_hba_E3_check', 'E3-check', only_new=True)
mark_folder('r6/marks/inbox/x_kba_AT4_2_indep', 'AT4-2-indep')
mark_folder('r6/marks/inbox/x_kba_AT3_2_indep', 'AT3-2-indep')
mark_folder('r6/marks/inbox/x_kba_AT5_2_indep', 'AT5-2-indep')
mark_folder('r6/marks/inbox/x_ldb_AT23_4_v2', 'AT23-4-v2')

# ---------- 19. Kit returns filed after revision 4 (stage7 takes kit rows) ----------
def kind_of(f):
    lo = f.lower()
    if lo.endswith('.md') or 'note' in lo or 'spec' in lo or 'readme' in lo:
        return 'records'
    if lo.endswith(('.tar', '.tar.xz', '.tgz', '.tar.gz', '.py', '.diff', '.sha256', '.png', '.jpg')) or 'proof' in lo or 'code' in lo:
        return 'proofs'
    return 'readings'


def ext_of(f):
    for e in ('.tar.xz', '.tar.gz', '.tgz', '.tar', '.sha256'):
        if f.lower().endswith(e):
            return f[:-len(e)], e
    return os.path.splitext(f)


STRIP = re.compile(r'^(kbb-R7-)?(kbb-to-root-)?(kbb\d+r?\d*-?|KBA-|KBB\d+r?\d*-?)', re.I)
for folder, tag in (('x_kbb_KBB34', 'KBB34'), ('x_kba_G2R4', 'KBA-G2R4'), ('x_kba_FINAL_check', 'KBA-FINAL')):
    d = 'r6/kit/inbox/' + folder
    for f in files(d):
        if d + '/' + f in REV4_SRC:
            continue  # a revision 4 row already (re-measured above)
        stem, e = ext_of(f)
        s = STRIP.sub('', stem) or stem
        name = P7 + tag + ' ' + titled(s)
        k = kind_of(f)
        if e in ('.tsv', '.json') and k != 'proofs':
            name += ' - Data'
        if f == 'SHA256SUMS':
            name, e, k = P7 + tag + ' SHA256SUMS', '', 'proofs'
        add('19 Kit returns after rev 4', d + '/' + f, KIT + '/' + k + '/' + name + e, 'as filed in ' + d + '/', tag=tag)

# ---------- 20. PB3 matte read, both readers (painter_ef's decided sets held) ----------
d = 'r6/marks/out/pb3_matte_read'
for f in files(d):
    parts = f.split('/')
    reader = parts[0] if len(parts) > 1 else ''
    b = parts[-1]
    nb = b if not reader else ' '.join(parts[:-1]) + ' ' + b
    sub = '/'.join(parts[:-1])
    top = (RT + '/pb3-matte-read') if b.endswith('.py') else (R6E + '/PB3-matte-read')
    repo = top + '/' + (sub + '/' if sub else '') + nb
    held = f.startswith('painter_ef/decided/')
    add('20 PB3 matte read (both readers)' if not held else '23 Held: reading open', d + '/' + f, repo,
        "painter_ef's decided set (one of 13)" if held else '', H_EF13 if held else '', tag=reader or 'PB3')

# ---------- 21. Review page records PAB45 ----------
d = 'r6/kit/out/pab45'
for f in files(d):
    nb = f if f.upper().startswith('PAB45') else 'PAB45 ' + f
    repo = (RT + '/review-page/pab45/' if f.endswith(('.py', '.js')) else R6E + '/review-page/pab45/') + nb
    note = 'kept, not to be used: same duplicate-id flaw as found in PAB46 A (build19b replaces it)' if f == 'build19.py' else ''
    add('21 Review page records PAB45', d + '/' + f, repo, note, tag='PAB45')

# ---------- 22. Copies from memory: M4 and E3 plates, C1 text files ----------
for p in ('/dev/shm/pef_m4/AT168-2_plate1_t1_M4_t1.webp',):
    add('22 Copies from memory', p, R6E + '/M4/' + os.path.basename(p), 'the M4 plate; copy from memory', tag='M4')
for p in ('/dev/shm/pef_e3/AT122-1_plate1_t1_E3_t1.webp', '/dev/shm/pef_e3/AT168-2_plate1_t1_E3_t1.webp'):
    add('22 Copies from memory', p, R6E + '/E3/' + os.path.basename(p), 'the E3 plate; copy from memory', tag='E3')
for kind in ('plate', 'diagnostic', 'blind'):
    n = 'Rouge lite Game - Round 6 C1 %s - Marks Who.txt' % kind
    add('22 Copies from memory', '/dev/shm/pab42b/c1/' + n, R6E + '/C1/' + kind + '/' + n,
        'copy from memory' + ('; blind: hashed only, not opened or counted' if kind == 'blind' else ''), blind=(kind == 'blind'), tag='C1')

# ---------- 23. Held: reading open ----------
mark_folder('r6/marks/inbox/x_hbb_W5r3', 'W5-r3', H_W5R3, '23 Held: reading open')
add('23 Held: reading open', 'r6/tools/mark_paint7_e3r2.py', RT + '/e3r2/mark_paint7_e3r2.py', 'the E3-r2 tool', H_E3R2, tag='E3R2')
for f in files('r6/out/pef_e3r2'):
    repo = (RT + '/e3r2/' if f.endswith(('.py', '.diff')) else R6E + '/E3R2/') + f
    add('23 Held: reading open', 'r6/out/pef_e3r2/' + f, repo, 'as filed in r6/out/pef_e3r2/', H_E3R2, tag='E3R2')
mark_folder('r6/marks/inbox/x_ldb_PAINT1_b1', 'PAINT1-b1', H_PAINT1, '23 Held: reading open')
mark_folder('r6/marks/inbox/x_ldb_PAINT1_b2a', 'PAINT1-b2a', H_PAINT1, '23 Held: reading open')

# ---------- measure ----------
tree, lower, byblob = {}, collections.defaultdict(list), collections.defaultdict(list)
assert hashlib.sha256(open(TREE, 'rb').read()).hexdigest() == TREE_SHA
for line in open(TREE, encoding='utf-8'):
    meta, path = line.rstrip('\n').split('\t', 1)
    tree[path] = meta.split()[2]
for p, b in tree.items():
    lower[p.lower()].append(p)
    byblob[b].append(p)


def px_of(p):
    from PIL import Image
    with Image.open(p) as im:
        return '%dx%d' % im.size


def full(s):
    return s if s.startswith('/') else W + '/' + s


for r in ROWS:
    if '%s' in r['repo']:
        r['repo'] = r['repo'] % px_of(full(r['src']))
# house rule 12: every target file name unique. A new row whose file name repeats takes its group's tag in front.
renamed = []
for _ in range(3):
    seen_base = collections.Counter(os.path.basename(r['repo']).lower() for r in ROWS)
    for r in ROWS:
        b = os.path.basename(r['repo'])
        if r['new'] and seen_base[b.lower()] > 1 and r['tag'] and not r['blind'] and not b.startswith(r['tag'] + ' '):
            r['repo'] = os.path.dirname(r['repo']) + '/' + r['tag'] + ' ' + b
            renamed.append(r['repo'])
seen = collections.Counter(r['repo'].lower() for r in ROWS)
seen_base = collections.Counter(os.path.basename(r['repo']).lower() for r in ROWS)
CARD = re.compile(rb'Card ?[0-9]|planted|control card')
KEYW = re.compile(rb'\bkey\b', re.I)
out = []
for r in ROWS:
    src = full(r['src'])
    st = os.stat(src)
    data = open(src, 'rb').read()
    h = hashlib.sha256(data).hexdigest()
    blob = hashlib.sha1(b'blob %d\0' % len(data) + data).hexdigest()
    tgt = tree.get(r['repo'])
    if tgt == blob:
        state = 'same bytes already at the repo path: not a row'
    elif tgt:
        state = 'changes a landed file (M)'
    elif byblob.get(blob):
        state = 'new (A); same bytes already in the tree as ' + byblob[blob][0]
    else:
        state = 'new (A)'
    clash = ''
    if seen[r['repo'].lower()] > 1:
        clash = 'NAME CLASH inside the plan'
    elif not tgt and r['repo'].lower() in lower:
        clash = 'NAME CLASH by letter case with ' + lower[r['repo'].lower()][0]
    if not r['repo'].startswith(FOLDERS):
        clash += ' OUTSIDE THE FOUR FOLDERS'
    cards, keys = '', ''
    if not r['blind'] and not src.lower().endswith(('.png', '.jpg', '.webp', '.tar', '.xz', '.tgz', '.gz', '.zip', '.npz')) and '.png.part' not in src:
        cards = str(len(CARD.findall(data)))
        keys = str(len(KEYW.findall(data)))
    px = '-'
    if not r['blind'] and src.lower().endswith(('.png', '.jpg', '.webp')):
        px = px_of(src)
    changed4 = (not r['new']) and REV4_SRC.get(r['src']) not in (None, h)
    out.append(dict(r, bytes=st.st_size, sha256=h, nlink=st.st_nlink, blob=blob, state=state, clash=clash, cards=cards, keys=keys, px=px,
                    mem=src.startswith('/dev/shm/'), base_dupe=seen_base[os.path.basename(r['repo']).lower()] > 1, changed4=changed4))
PB3V2 = W + '/r6/marks/inbox/x_ldb_PB3_queueB_v2'
pb3_bytes = int(subprocess.run(['du', '-sb', PB3V2], capture_output=True, text=True).stdout.split()[0])


def is_stage7(o):
    return (o['src'].startswith('r6/kit/') and not o['src'].startswith('r6/kit/blind/') and o['repo'].startswith(KIT + '/')
            and o['state'].startswith('new') and not o['mark'] and o['repo'].split('/')[4] in ('raw', 'records', 'readings', 'proofs')
            and o['repo'].count('/') == 5)


for o in out:
    o['by'] = 'held' if o['mark'].startswith('held') else ('stage7' if is_stage7(o) else 'place_plan7')
S = lambda L: sum(o['bytes'] for o in L)
now = [o for o in out if o['by'] != 'held']
held = [o for o in out if o['by'] == 'held']
mem = [o for o in now if o['mem']]
links = [o for o in now if not o['mem'] and not o['state'].startswith('changes')]
copies_changed = [o for o in now if o['state'].startswith('changes')]
newrows = [o for o in out if o['new']]
os.environ['TZ'] = 'America/Boise'; time.tzset()
stamp = time.strftime('%-I:%M %p MT, %a %b %d %Y')
free = shutil.disk_usage(W).free
summary = dict(rows=len(out), now=len(now), now_bytes=S(now), held=len(held) + 1, held_bytes=S(held) + pb3_bytes,
               held_new=len([o for o in held if o['mark'] != HELD]), held_new_bytes=S([o for o in held if o['mark'] != HELD]),
               mem=len(mem), mem_bytes=S(mem), links=len(links), link_bytes=S(links), changed=len(copies_changed),
               changed_bytes=S(copies_changed), multi=sum(o['nlink'] > 1 for o in out), clashes=sum(bool(o['clash']) for o in out),
               not_rows=sum(o['state'].startswith('same bytes already at') for o in out),
               same_elsewhere=sum('same bytes already in the tree as' in o['state'] for o in out),
               stage7=sum(o['by'] == 'stage7' for o in out), free=free, stamp=stamp, pb3_bytes=pb3_bytes,
               new=len(newrows), new_bytes=S(newrows), new_now=len([o for o in newrows if o['by'] != 'held']),
               new_now_bytes=S([o for o in newrows if o['by'] != 'held']),
               changed_since_rev4=[o['src'] for o in out if o['changed4']], renamed=renamed,
               cards=[(o['src'], o['cards']) for o in out if o['cards'] not in ('', '0')],
               keys=[(o['src'], o['keys']) for o in newrows if o['keys'] not in ('', '0')],
               base_dupes=sorted(set(os.path.basename(o['repo']) for o in out if o['base_dupe'])))
os.makedirs('/dev/shm/pab46', exist_ok=True)
json.dump(out, open(OUTJSON, 'w'), indent=1)
json.dump(summary, open('/dev/shm/pab46/summary7r5.json', 'w'), indent=1)
print(json.dumps({k: v for k, v in summary.items() if k not in ('cards', 'base_dupes', 'keys', 'renamed')}, indent=0))
print('cards', len(summary['cards']), 'keys(new rows)', len(summary['keys']), 'base_dupes', summary['base_dupes'], 'renamed', len(renamed))
print('blocks', collections.Counter(o['block'] for o in out).most_common())
if '--write' not in sys.argv:
    sys.exit(0)
exec(open(W + '/r6/kit/out/pab46/write_plan7r5.py').read())
