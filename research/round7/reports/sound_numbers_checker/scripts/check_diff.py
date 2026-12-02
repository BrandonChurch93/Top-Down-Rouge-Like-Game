#!/usr/bin/env python3
"""check_diff.py <folder> <outdir> <older folder>: the difference between two of my copies of the writer's build, and the
file list of the writer's lay as it lies when this runs (read only; nothing of the writer's is run).
Rulings SND-21 (1:32 PM MT) and SND-22 (1:33 PM MT) of Project Planner, Dec 2, 2026: the checkers test the difference
of the two builds and the file list of the lay.
Writes build_diff.tsv (every line or row that differs), diff_check.tsv (tests) and lay_files.tsv. Checker's own script."""
import sys, os, re, csv, hashlib, collections, difflib
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import calc, plancopy
folder, outdir, older = sys.argv[1], sys.argv[2], sys.argv[3]
WRITER = '/home/user/workspace/dk_decisions/round7/sound_plan_writer'
LAY = os.path.join(WRITER, 'lay')
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
T = []; D = []
def test(name, found, expected, note=''):
    T.append((name, str(found), str(expected), 'agree' if str(found) == str(expected) else 'differ', note))
def rec(name, found, note=''):
    T.append((name, str(found), '', 'for the record', note))
NUM = re.compile(r'\d+(?:,\d{3})*(?:\.\d+)?')
names = sorted(set(os.listdir(folder)) | set(os.listdir(older)))
same = [f for f in names if os.path.isfile(os.path.join(folder, f)) and os.path.isfile(os.path.join(older, f)) and sha(os.path.join(folder, f)) == sha(os.path.join(older, f))]
diff = [f for f in names if f not in same]
rec('files of the two copies: byte for byte the same; not the same', '%d; %d' % (len(same), len(diff)), 'same: %s | not the same: %s' % (', '.join(same), ', '.join(diff)))
# a fourth argument names files that a later ruling moved (BUDGET.txt and cut.py by SND-23): they are tested by the script of that ruling
later = [x for x in (sys.argv[4].split(',') if len(sys.argv) > 4 else []) if x]
_must = [f for f in ('BUDGET.txt', 'ORDER.tsv', 'cues.tsv', 'music.tsv', 'rates.json', 'SETS.tsv', 'SECOND-CUT.tsv', 'budget.json') if f not in later]
test(', '.join(_must) + ': byte for byte the older build', all(f in same for f in _must), True,
     'rulings SND-21 and SND-22: no cue row, no tier, no credit figure moves' + ((' (not tested here, moved by a later ruling and tested in snd23_check.tsv against the build between: ' + ', '.join(later) + ')') if later else ''))
diff = [f for f in diff if f not in later or f == 'SOUND.md']
def lines(d, f):
    return open(os.path.join(d, f), encoding='utf-8').read().split('\n')
for f in diff:
    if f.endswith('.tsv') or not (os.path.isfile(os.path.join(folder, f)) and os.path.isfile(os.path.join(older, f))):
        continue
    a, b = lines(older, f), lines(folder, f)
    if f in later:
        rec('%s: lines in the older build; in this build' % f, '%d; %d' % (len(a), len(b)), 'a later ruling added or took lines (SND-25: a build of words only); line by line against the build before it in snd25_diff.tsv')
    else:
        test('%s: lines in the older build; in this build' % f, len(b), len(a))
    k = 0
    if len(a) == len(b):
        for i, (x, y) in enumerate(zip(a, b), 1):
            if x != y:
                k += 1
                sm = difflib.SequenceMatcher(None, x, y, autojunk=False)
                ops = [o for o in sm.get_opcodes() if o[0] != 'equal']
                lo = min(o[1] for o in ops); hi = max(o[2] for o in ops); lo2 = min(o[3] for o in ops); hi2 = max(o[4] for o in ops)
                na, nb = NUM.findall(x), NUM.findall(y)
                D.append((f, 'line %d' % i, x[max(0, lo - 40):hi + 40][:500], y[max(0, lo2 - 40):hi2 + 40][:1200],
                          'numbers of the line: %d then, %d now; %s' % (len(na), len(nb), 'the same in their order' if na == nb else 'not the same: gone %s; new %s' % (' '.join((collections.Counter(na) - collections.Counter(nb)).elements()) or 'none', ' '.join((collections.Counter(nb) - collections.Counter(na)).elements()) or 'none'))))
    else:
        for l in difflib.unified_diff(a, b, lineterm='', n=0):
            if l[:1] in '+-' and l[:3] not in ('+++', '---'):
                k += 1; D.append((f, 'a line %s' % ('gone' if l[0] == '-' else 'new'), l[1:501] if l[0] == '-' else '', l[1:1201] if l[0] == '+' else '', ''))
    rec('%s: lines that differ' % f, k, '; '.join(d[1] for d in D if d[0] == f)[:300])
# coverage.tsv row by row
def rd(d, f):
    return list(csv.DictReader(open(os.path.join(d, f), encoding='utf-8', newline=''), delimiter='\t', quoting=csv.QUOTE_NONE))
ca, cb = rd(older, 'coverage.tsv'), rd(folder, 'coverage.tsv')
ka = collections.Counter(tuple(r.values()) for r in ca); kb = collections.Counter(tuple(r.values()) for r in cb)
gone = list((ka - kb).elements()); new = list((kb - ka).elements())
hd = list(ca[0].keys())
for g in gone: D.append(('coverage.tsv', 'a row gone', ' | '.join('%s: %s' % (h, v[:160]) for h, v in zip(hd, g)), '', ''))
for g in new: D.append(('coverage.tsv', 'a row new', '', ' | '.join('%s: %s' % (h, v[:160]) for h, v in zip(hd, g)), ''))
test('coverage.tsv: rows of the older build; of this build; rows gone; rows new', '%d; %d; %d; %d' % (len(ca), len(cb), len(gone), len(new)), '%d; %d; 1; 0' % (len(ca), len(ca) - 1), 'ruling SND-21 point 1 strikes one member')
ig = hd.index('thing'); ic = hd.index('cue_ids')
test('coverage.tsv: the row gone is the member An owned pack thing is chosen in the Stable, under U026', '; '.join('%s (%s)' % (g[ig], g[ic]) for g in gone), 'An owned pack thing is chosen in the Stable (U026)')
u10 = [r for r in cb if r['kind'] == 'member' and 'horse cloth' in r['thing'].lower() and 'Stable' in r['thing']]
test('coverage.tsv: members that are the horse cloth stepper in the Stable; their sounds', '%d; %s' % (len(u10), ', '.join(sorted(set(r['cue_ids'] for r in u10)))), '1; U010', 'ruling SND-21 point 1: the stepper is on the map under U010')
md = lines(folder, 'SOUND.md')
p16 = [(i, l) for i, l in enumerate(md, 1) if re.match(r'^16\. ', l) and 'members are on the map' in l]
test('SOUND.md 11.2 point 16: lines found', len(p16), 1)
if p16:
    i, l = p16[0]
    test('SOUND.md line %d: names the Stable beside U026 as a place of a member (the words U026 in the line)' % i, 'U026' in l, False, 'SND-21 point 1')
    test('SOUND.md line %d: says in the Stable a horse cloth is stepped to, the stepper is on the map (U010), and no kind of pack thing is a mount' % i,
         bool(re.search(r'In the Stable a horse cloth is stepped to, the stepper is on the map \(U010\), and no kind of pack thing is a mount', l)), True, 'SND-21 point 1')
    m = re.search(r'(\d+) members are on the map with a sound that stands', l)
    base14 = os.path.join(os.path.dirname(os.path.abspath(folder.rstrip('/'))), 'snd14', 'coverage.tsv')
    if m and os.path.isfile(base14):
        c14 = rd(os.path.dirname(base14), 'coverage.tsv')
        key = lambda r: tuple(r[c] for c in ('thing', 'kind', 'group', 'reader_row', 'cue_ids', 'note'))
        k14 = set(key(r) for r in c14)
        nw = [r for r in cb if key(r) not in k14]
        test('SOUND.md line %d: members on the map with a sound that stands, against the rows this build has and build b1a4ab11 has not' % i, m.group(1), sum(1 for r in nw if r['kind'] == 'member' and r['cue_ids'].strip()),
             'new rows against b1a4ab11: %d; members with a sound %d (%s); members with none %d; events with none %d' % (len(nw), sum(1 for r in nw if r['kind'] == 'member' and r['cue_ids'].strip()),
             ', '.join('%s %d' % kv for kv in sorted(collections.Counter(r['cue_ids'] for r in nw if r['kind'] == 'member' and r['cue_ids'].strip()).items())), sum(1 for r in nw if r['kind'] == 'member' and not r['cue_ids'].strip()), sum(1 for r in nw if r['kind'] == 'event' and not r['cue_ids'].strip())))
    for fn, ln_, has in (('PACKS.md', 128, 'HORSE CLOTH'), ('GAME-PLAN-systems.md', 400, 'horse cloth')):
        p = os.path.join(plancopy.NEW, 'game-plan', fn); pl = open(p, encoding='utf-8').read().split('\n')
        test('SOUND.md line %d cites %s line %d: the line named in the line; the plan line holds %s' % (i, fn, ln_, has), '%s; %s' % (bool(re.search(r'`%s`, line %d\b' % (re.escape(fn), ln_), l)), has in pl[ln_ - 1]), 'True; True', pl[ln_ - 1][:200])
    pl = open(os.path.join(plancopy.NEW, 'game-plan', 'GAME-PLAN-systems.md'), encoding='utf-8').read().split('\n')
    hd_ = [x for x in pl[:400] if x.startswith('#')][-1]
    rec('GAME-PLAN-systems.md line 400 stands under the heading', hd_[:80])
# the U026 row of section 8
row = [(i, l) for i, l in enumerate(md, 1) if re.match(r'^\| U026[ |]', l)]
nU026 = sum(1 for r in cb if r['kind'] == 'member' and 'U026' in re.findall(r'\b[A-Z]\d{3}\b', r['cue_ids']))
row8 = [(i, [c.strip() for c in l.strip().strip('|').split('|')]) for i, l in row]
row8 = [(i, c) for i, c in row8 if re.fullmatch(r'\d+', c[-1])]
test('SOUND.md section 8: rows of the map table that begin with U026', len(row8), 1)
if row8:
    test('SOUND.md line %d (the row of U026 in the table of section 8): its count of members against the members of coverage.tsv that name U026' % row8[0][0], row8[0][1][-1], nU026, 'SND-21 point 1: U026 gains no member')
# SND-22: rule 6 of 5.8
r6 = [(i, l) for i, l in enumerate(md, 1) if re.match(r'^6\. Under a full-screen ad', l)]
test('SOUND.md 5.8 rule 6: lines found', len(r6), 1)
if r6:
    i, l = r6[0]
    first = l[:l.find('. ', 3) + 1]
    test('SOUND.md line %d: the first sentence' % i, first, '6. Under a full-screen ad the game makes no sound.', 'SND-22 point 4: it no longer names the purchase sheet beside the ad')
    st = open(os.path.join(plancopy.NEW, 'game-plan', 'STORES.md'), encoding='utf-8').read().split('\n')
    q = re.search(r'STATED \(`STORES\.md`, line (\d+)\): the gate `([^`]+)`', l)
    test('SOUND.md line %d: cites STORES.md with a line and words in code marks; the words stand at that line of the plan as pushed' % i, bool(q and q.group(2) in st[int(q.group(1)) - 1]), True, ('line %s: %s' % (q.group(1), q.group(2))) if q else '')
    rule = [r for r in cb if r['reader_row'].strip() == 'STO:7' or 'STO:7' in r['reader_row'].split(';')]
    rule = [r for r in cb if 'STO:7' in r['reader_row'] and r['kind'] == 'event' and not r['cue_ids'].strip()]
    note = rule[0]['note'] if rule else ''
    for part in ('no sound of its own', "the menu's music and air carry on", 'unchanged; if the phone takes the sound away they fade out in about 0.2 seconds and come back the same way when the sheet is gone'):
        test('SOUND.md line %d and the rule row of the map (STO:7) both hold, capitals apart: %s' % (i, part), '%s; %s' % (part.lower() in l.lower(), part.lower() in note.lower()), 'True; True', 'SND-22 point 2')
    test('SOUND.md line %d: holds UNKNOWN: whether a store\'s purchase sheet takes the game\'s sound on an iPhone or on an Android phone; No page was read on it; measured on a device with the store build' % i,
         '%s; %s; %s' % ("UNKNOWN: whether a store's purchase sheet takes the game's sound on an iPhone or on an Android phone." in l, 'No page was read on it.' in l, 'It is measured on a device with the store build, where the packs are on; the showcase build holds no purchase code.' in l), 'True; True; True', 'SND-22 point 3')
    oi = next((j for j, x in enumerate(lines(older, 'SOUND.md'), 1) if re.match(r'^6\. Under a full-screen ad', x)), None)
    if oi:
        x = lines(older, 'SOUND.md')[oi - 1]
        sents = lambda s: [t.strip() for t in re.split(r'(?<=[.)]) (?=[A-Z])', s) if t.strip()]
        so, sn = sents(x), sents(l)
        rec('SOUND.md rule 6: sentences of the older build; of them, sentences that stand in this build letter for letter; the ones that do not', '%d; %d' % (len(so), sum(1 for s in so if s in l)), ' || '.join(s[:120] for s in so if s not in l))
# the lay, as it lies now
files = []
if os.path.isdir(LAY):
    for root, ds, fs in os.walk(LAY):
        for f in fs:
            p = os.path.join(root, f); files.append((os.path.relpath(p, LAY), os.path.getsize(p), sha(p)))
    files.sort()
    by = collections.Counter()
    for rel, sz, h in files:
        by['game-plan/SOUND.md' if rel == 'game-plan/SOUND.md' else ('game-plan/sound/' if rel.startswith('game-plan/sound/') else ('record (research/round7/reports/sound_plan_writer/)' if rel.startswith('research/round7/reports/sound_plan_writer/') else 'elsewhere: ' + os.path.dirname(rel)))] += 1
    rec('the lay of the writer as it lies now: files; by folder', len(files), '; '.join('%s %d' % kv for kv in sorted(by.items())))
    test('the lay: files outside game-plan/SOUND.md, game-plan/sound/ and the record folder', sum(v for k, v in by.items() if k.startswith('elsewhere')), 0)
    mine = {f: sha(os.path.join(folder, f)) for f in os.listdir(folder)}
    eq = []; ne = []
    for rel, sz, h in files:
        b = os.path.basename(rel)
        if rel.startswith('game-plan/') and b in mine and (rel == 'game-plan/SOUND.md' or os.path.dirname(rel) == 'game-plan/sound'):
            (eq if mine[b] == h else ne).append(b)
    test('the lay: files of game-plan/ that my copy of this build also holds; byte for byte equal to my copy; not equal', '%d; %d; %d' % (len(eq) + len(ne), len(eq), len(ne)), '%d; %d; 0' % (len(mine), len(mine)), ('not equal: ' + ', '.join(ne)) if ne else 'equal: ' + ', '.join(sorted(eq)))
    # the names line 13 of SOUND.md gives for game-plan/sound/
    l13 = next((l for l in md if l.startswith('Where the files are.')), '')
    seg = l13[:l13.find('The sheets of the helpers')] if 'The sheets of the helpers' in l13 else l13
    named = [t for t in re.findall(r'`([^`]+)`', seg) if re.search(r'\.(tsv|txt|json|py)$', t) or re.search(r'^[^/]+\.md$', t)]
    inlay = set(rel[len('game-plan/sound/'):] for rel, sz, h in files if rel.startswith('game-plan/sound/'))
    test('SOUND.md section 1 (Where the files are): file names it gives for game-plan/sound/; of them in the lay; files of the lay folder it does not name', '%d; %d; %d' % (len(set(named)), len(set(named) & inlay), len(inlay - set(named))),
         '%d; %d; 0' % (len(set(named)), len(set(named))), 'not in the lay: %s | not named: %s' % (', '.join(sorted(set(named) - inlay)) or 'none', ', '.join(sorted(inlay - set(named))) or 'none'))
    big = sorted(files, key=lambda t: -t[1])[:1]
    rec('the lay: bytes together; the largest file', '%d; %s %d' % (sum(t[1] for t in files), big[0][0], big[0][1]))
    ls = sha(os.path.join(LAY, 'game-plan', 'SOUND.md')) if os.path.isfile(os.path.join(LAY, 'game-plan', 'SOUND.md')) else ''
    test('the lay: sha256 of game-plan/SOUND.md is that of SOUND.md of my copy', ls[:16], sha(os.path.join(folder, 'SOUND.md'))[:16])
else:
    rec('the lay of the writer', 'no folder lay/ found')
os.makedirs(outdir, exist_ok=True)
cl = lambda s: str(s).replace('\t', ' ').replace('\n', ' ').replace('\r', ' ')
with open(os.path.join(outdir, 'diff_check.tsv'), 'w', encoding='utf-8') as fh:
    fh.write('test\tfound\texpected\tverdict\tnote\n')
    for t in T: fh.write('\t'.join(cl(x) for x in t) + '\n')
with open(os.path.join(outdir, 'build_diff.tsv'), 'w', encoding='utf-8') as fh:
    fh.write('file\tplace\tolder_build\tthis_build\tnote\n')
    for t in D: fh.write('\t'.join(cl(x) for x in t) + '\n')
with open(os.path.join(outdir, 'lay_files.tsv'), 'w', encoding='utf-8') as fh:
    fh.write('path_in_the_lay\tbytes\tsha256_first_16\n')
    for rel, sz, h in files: fh.write('%s\t%d\t%s\n' % (cl(rel), sz, h[:16]))
c = collections.Counter(t[3] for t in T)
print('tests: %d; agree %d; differ %d; for the record %d; rows of build_diff.tsv: %d; files of the lay: %d' % (len(T), c['agree'], c['differ'], c['for the record'], len(D), len(files)))
for t in T:
    if t[3] != 'agree':
        print('%s| %s | found %s | expected %s | %s' % (t[3], t[0][:200], t[1][:200], t[2][:120], t[4][:330]))
