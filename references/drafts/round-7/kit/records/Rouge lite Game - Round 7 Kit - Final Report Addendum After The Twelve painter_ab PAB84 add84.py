# add84.py: PAB84 job 1, painter_ab. The check by code (01 a-d) and the addendum data (.tsv) and text (.md) after KBA-REDRAW-65.
# Reads: the cutter's two hand-in folders, Planner's mail of 12:42, part A of pab70/FINAL-KIT-REPORT-DRAFT22.tsv, the lays4 folder;
# main through the GitHub API (git refs and trees, non-recursive, read only; blob bytes fetched only if no local file has the blob's git id).
# Writes only under r6/kit/out/pab84/ with mode 'x'. Bins nothing.
import hashlib, os, re, json, subprocess, time, glob, csv, io
os.environ['TZ'] = 'America/Boise'; time.tzset()
W = '/home/user/workspace/'; R6 = W + 'r6/'; O = R6 + 'kit/out/pab84/'; REPO = 'repos/BrandonChurch93/Top-Down-Rouge-Like-Game'
H1 = R6 + 'kit/redraw/inbox/x_kba_REDRAW_65_handin1/'; H2 = R6 + 'kit/redraw/inbox/x_kba_REDRAW_65_handin2/'
FETCHED = [0]
def api(path):
    r = subprocess.run(['gh', 'api', path], capture_output=True, check=True); FETCHED[0] += len(r.stdout); return r.stdout
def sha(b): return hashlib.sha256(b).hexdigest()
def gitid(b): return hashlib.sha1(b'blob %d\0' % len(b) + b).hexdigest()
def clock(): return time.strftime('%I:%M:%S %p MT, %a %b %d %Y')
T = []   # check rows: step, item, value, label
def t(s, i, v, lab='MEASURED'): T.append((s, i, str(v), lab))
# ---- a. files against his SHA256SUMS
for d in (H1, H2):
    n = ok = 0; bad = []; listed = set()
    for l in open(d + 'SHA256SUMS'):
        if not l.strip(): continue
        h, f = l.split(None, 1); f = f.strip().lstrip('*'); listed.add(f); n += 1
        p = d + f
        if os.path.isfile(p) and sha(open(p, 'rb').read()) == h: ok += 1
        else: bad.append(f)
    extra = sorted(set(os.listdir(d)) - listed - {'SHA256SUMS'})
    t('a', '%s: lines in SHA256SUMS / files that match / not / files in the folder not listed' % d.split('/')[-2], '%d / %d / %s / %s' % (n, ok, bad or 0, extra or 0))
md = open(H2 + 'KBA-REDRAW-65.md', encoding='utf-8').read().splitlines()
def table(head):
    i = next(k for k, l in enumerate(md) if l.strip() == head); rows = []
    for k in range(i + 1, len(md)):
        l = md[k]
        if l.startswith('## '): break
        if l.startswith('| ') and not l.startswith('| Number') and not l.startswith('| K |') and not l.startswith('| Id') and not l.startswith('|---'):
            rows.append((k + 1, [c.strip() for c in l.strip().strip('|').split(' | ')]))
    return rows
TW = {c[0]: (ln, c[1]) for ln, c in table('## The twelve')}
FB = {c[0]: (ln, c[1], c[2]) for ln, c in table('## Filed bins and what changes')}
NA = [(ln, c) for ln, c in table('## The names apart')]
TWELVE = ['K01', 'K02', 'K03', 'K06', 'K07', 'K17', 'K18', 'K20', 'K21', 'K22', 'K29', 'K30']
assert set(TW) == set(FB) == set(TWELVE), (sorted(TW), sorted(FB))
# ---- my table, part A
A = {}; cnts = {}
with open(R6 + 'kit/out/pab70/FINAL-KIT-REPORT-DRAFT22.tsv', encoding='utf-8') as f:
    for r in csv.DictReader(f, delimiter='\t'):
        if r['part'] == 'A': A[r['code']] = r['bin']; cnts[r['bin']] = cnts.get(r['bin'], 0) + 1
t('count', 'part A of FINAL-KIT-REPORT-DRAFT22.tsv: kit pictures; passed / fault / not judged', '%d; %d / %d / %d' % (len(A), cnts.get('passed', 0), cnts.get('fault', 0), cnts.get('not judged', 0)))
# ---- b. my bin against his before -> after
DIS = []
for k in TWELVE:
    ln, ba, why = FB[k]; parts = [p.strip() for p in ba.split(';')]
    befores = [re.split(r'\s*→\s*', p)[0] for p in parts]; afters = [re.split(r'\s*→\s*', p)[1] for p in parts]
    bstate = [re.search(r'(not judged|fault|passed)$', b).group(1) for b in befores]
    same = all(b == a for b, a in zip(bstate, afters)); mine = A[k]; inafter = mine in afters
    note = 'agree' if (inafter and len(set(afters)) == 1) else ('scope: his after holds %s; my K bin is %s' % (' and '.join(sorted(set(afters))), mine))
    if note != 'agree': DIS.append(k)
    t('b', '%s: my bin / his before -> after (md line %d) / before = after / ' % (k, ln), '%s / %s / %s / %s' % (mine, ba, same, note))
# ---- c. pieces he names with a SHA-256 as on main
head = json.loads(api(REPO + '/git/ref/heads/main'))['object']['sha']; t('c', 'main head read through the API at ' + clock(), head)
cm = json.loads(api(REPO + '/git/commits/' + head)); root = cm['tree']['sha']
def subtree(sha_, name):
    for e in json.loads(api(REPO + '/git/trees/' + sha_))['tree']:
        if e['path'] == name: return e
    return None
tsv2 = open(H2 + 'KBA-REDRAW-65.tsv', encoding='utf-8', errors='replace').read()
PIECES = []
for m in re.finditer(r'references/kit/parts/[A-Za-z0-9_./-]*\.(?:png|webp)', tsv2):
    ctx = tsv2[max(0, m.start() - 400):m.end() + 400]; hs = re.findall(r'(?<![0-9a-f])[0-9a-f]{64}(?![0-9a-f])', ctx)
    if hs and m.group(0) not in [p for p, _ in PIECES]: PIECES.append((m.group(0), hs[0]))
TREES = {}
def lookup(path):
    parts = path.split('/'); cur = root; pre = ''
    for i, n in enumerate(parts[:-1]):
        pre = pre + n + '/'
        if pre not in TREES:
            e = subtree(cur, n); TREES[pre] = e['sha'] if e else None
        cur = TREES[pre]
        if cur is None: return None
    key = pre + '*'
    if key not in TREES: TREES[key] = {e['path']: e for e in json.loads(api(REPO + '/git/trees/' + cur))['tree']}
    return TREES[key].get(parts[-1])
LOCAL = {}
for p in glob.glob(W + 'game/references/kit/parts/**/*', recursive=True) + glob.glob(R6 + 'kit/**/*.png', recursive=True)[:0]:
    if os.path.isfile(p): LOCAL.setdefault(os.path.basename(p), []).append(p)
for path, h in PIECES:
    e = lookup(path)
    if not e: t('c', path, 'not on main at %s; his SHA-256 %s' % (head[:8], h)); continue
    loc = [q for q in LOCAL.get(path.rsplit('/', 1)[-1], []) if os.path.getsize(q) == e['size'] and gitid(open(q, 'rb').read()) == e['sha']]
    if loc: b = open(loc[0], 'rb').read(); how = 'local bytes with the same git blob id as main (%s), not fetched' % loc[0][len(W):]
    else: b = api(REPO + '/git/blobs/' + e['sha']); b = __import__('base64').b64decode(json.loads(b)['content']); how = 'fetched through the API'
    assert gitid(b) == e['sha']
    t('c', path, 'main %s: %d B, blob %s, SHA-256 %s; his %s; %s (%s)' % (head[:8], len(b), e['sha'][:12], sha(b), h, 'MATCH' if sha(b) == h else 'DIFFER', how))
# ---- d. lays4 figures found again from pixels + .lay.json
from PIL import Image
import numpy as np
L4 = R6 + 'pp/in/main_6f9caf6e_lays4/'
def lay(n): return json.load(open(L4 + n + '.lay.json')), Image.open(L4 + n + '.lay.webp')
for n, claim, rest in (('panel.gold__456x437.5pt__k2', '456x437.5 pt (names apart, panel.gold)', 'names apart'), ('panel.gold__796x530.5pt__k1', '796x530.5 pt (names apart, panel.gold)', 'names apart'),
                       ('cap.trigger.wide__58.5x36.5pt__k2', '58.5x36.5 pt (names apart, cap.trigger.wide)', 'names apart')):
    j, im = lay(n); k = j['asked']['device_px_per_pt']
    t('d', '%s: raster px / asked pt x px-per-pt (rest on: %s)' % (claim, rest), '%s / %.1f x %.1f -> %s' % (im.size, im.size[0] / k, im.size[1] / k, 'found again (height rounds down by 0.5 pt at k1)' if abs(im.size[0] / k - j['asked']['w_pt']) < 1 and abs(im.size[1] / k - j['asked']['h_pt']) < 1 else 'DIFFER'))
for n, fig in (('bar.boss.track__199x16pt__k3', 24816), ('bar.xp.track__932x17pt__k2', 60180)):
    j, im = lay(n); s = j['map']['segments'][1]; sp = s['spans_with_no_seam'][0]; run = Image.open(L4 + n + '.run.webp')
    a = np.asarray(im)[..., 3] if im.mode == 'RGBA' else None
    v = (sp[1] - sp[0]) * im.size[1]
    t('d', '%s: his run samples %d (Point 4, not one of the twelve) / seam-free span x %s x raster height / run.webp px' % (n, fig, sp), '%d / %d / %d -> %s' % (fig, v, run.size[0] * run.size[1], 'found again' if v == fig == run.size[0] * run.size[1] else 'DIFFER'))
held = sorted(re.match(r'cap\.trigger\.wide__(.*)pt__', f).group(1) for f in os.listdir(L4) if f.startswith('cap.trigger.wide__') and f.endswith('.lay.json'))
t('d', 'cap.trigger.wide: "Neither 38.5x24 nor 82x51 pt has a retained isolated lay here": sizes held in lays4', '%s -> %s' % (held, 'found again' if not {'38.5x24', '82x51'} & set(held) else 'DIFFER'))
t('d', 'rows of the twelve that rest on a lay of lays4', 'K17 only (bar.boss.dread.floor 254.5x16 pt k3); his K17 line gives that lay no figure ("The isolated Dread floor is history"), so none could be tested', 'STATED')
t('fetch', 'bytes fetched through the API by this run', FETCHED[0])
# ---- data rows
PP = open(R6 + 'pp/in/mail_pp_dec2_1242.txt', encoding='utf-8').read().splitlines(); pp = {n: next(l for l in PP if l.startswith('%d. ' % n)) for n in (1, 2, 3)}
STAND = {'K06': 'Installed R1.1 t3', 'K07': 'Installed R1.2c t2', 'K20': 'Installed t5'}
OWED = {'K01': 'K01', 'K03': 'the widest folds of K03', 'K18': 'K18', 'K22': 'K22'}
D = []
for k in TWELVE:
    ln, res = TW[k]; fl, ba, why = FB[k]
    if k in STAND: kind, ppl, extra = 'recorded stand-in', pp[2], 'standing take kept; laid take named beside it: %s; "a recorded stand-in"; no bin moves' % STAND[k]
    elif k in OWED: kind, ppl, extra = 'measure owed', pp[3], 'the measure owed, recorded as owed (%s)' % OWED[k]
    else: kind, ppl, extra = 'owed in his words', pp[1], 'left owed, his words (Filed bins, md line %d): %s' % (fl, why)
    D.append(dict(row=k, kind=kind, bin=A[k], bin_moves='no', cutter_result=res, cutter_file='x_kba_REDRAW_65_handin2/KBA-REDRAW-65.md', cutter_line=ln,
                  cutter_before_after=ba, cutter_before_after_line=fl, planner_line=ppl, addendum=extra, check_b=('agree' if k not in DIS else 'scope differs, named')))
for ln, c in NA:
    D.append(dict(row=c[0].strip('`'), kind='name apart', bin='-', bin_moves='no', cutter_result='lays-scratch-r6 and lays4: ' + c[1] + ' || k-measure and disposition: ' + c[2],
                  cutter_file='x_kba_REDRAW_65_handin2/KBA-REDRAW-65.md', cutter_line=ln, cutter_before_after='-', cutter_before_after_line='-', planner_line='-', addendum='as he tables it', check_b='-'))
cols = list(D[0].keys())
with open(O + 'FINAL-KIT-REPORT-ADDENDUM-AFTER-THE-TWELVE.tsv', 'x', encoding='utf-8', newline='') as f:
    w = csv.writer(f, delimiter='\t', lineterminator='\n'); w.writerow(cols); [w.writerow([d[c] for c in cols]) for d in D]
with open(O + 'PAB84-JOB1-CHECK.tsv', 'x', encoding='utf-8', newline='') as f:
    w = csv.writer(f, delimiter='\t', lineterminator='\n'); w.writerow(['step', 'item', 'value', 'label']); [w.writerow(r) for r in T]
json.dump(dict(D=D, T=T, DIS=DIS, cnts=cnts, head=head, pp=pp), open(O + '.add84-state.json', 'x'), ensure_ascii=False)
for r in T: print('\t'.join(r)[:600])
print('DIS', DIS)
