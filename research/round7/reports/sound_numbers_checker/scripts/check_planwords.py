#!/usr/bin/env python3
"""check_planwords.py <folder> <outdir>: checker one, point 6. The plan's own words.
Every passage in code marks in SOUND.md that reads as words (three words or more) is looked up:
 - in the file that the same line names, at the line or lines that the line names (the plan copy /tmp/lead_cite/tree);
 - then anywhere in that file; then anywhere in the plan copy; then in the other files the text names
   (the older research list, the studio rules, the helpers' files of round 7).
A passage that is followed by a link to a web page is a page's words: it is listed and left to check_pages.py.
Writes plan_words.tsv. Checker's own script."""
import sys, os, re, collections
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sections import load_md, sections
folder, outdir = sys.argv[1], sys.argv[2]
import plancopy
TREE = plancopy.TREE
OTHER = ['/tmp/dk_integrate', '/home/user/workspace', '/home/user/workspace/studio-workflow', '/home/user/workspace/dk_decisions/round7']
OWN = ('budget.py', 'counts.py', 'build.py', 'render.py', 'cues.tsv', 'music.tsv', 'coverage.tsv', 'ORDER.tsv', 'BUDGET.txt', 'COUNTS.txt', 'rates.json', 'budget.json', 'SOUND.md', 'SECOND-CUT.tsv', 'events.tsv', 'SETS.tsv', 'cut.py', 'lib.py', 'counts.json', 'group_b_items.tsv', 'giant_cards.tsv')
R7 = '/home/user/workspace/dk_decisions/round7'

def read(p):
    try:
        with open(p, encoding='utf-8', errors='replace') as fh:
            return fh.read().split('\n')
    except Exception:
        return None
plan = {}      # relative path -> lines
for root, ds, fs in os.walk(TREE):
    for f in fs:
        if f.endswith(('.md', '.txt', '.json', '.py', '.tsv')):
            p = os.path.join(root, f)
            if os.path.getsize(p) < 6_000_000:
                plan[os.path.relpath(p, TREE)] = read(p)
for _rel, _abs in plancopy.extra_files().items():
    if _rel.endswith(('.md', '.txt', '.json', '.py', '.tsv')) and os.path.getsize(_abs) < 6_000_000:
        plan[_rel] = read(_abs)
_mp = os.path.join(folder, 'MUSIC-PLAN.md')
MPLAN = open(_mp, encoding='utf-8').read().split('\n') if os.path.isfile(_mp) else []
def find_file(name):
    """a file named in SOUND.md -> list of (label, lines)"""
    name = name.strip()
    # the sheets of this round lie in the repo as research/round7/<folder>/ only when the round is pushed; until then they are read where they lie
    if name.startswith('research/round7/'):
        for cand in (os.path.join(R7, name[len('research/round7/'):]), os.path.join(R7, name[len('research/round7/'):].replace('reports/', '', 1))):
            if os.path.isfile(cand) and not any(rel == name for rel in plan):
                return [(cand, read(cand))], 'not a file of the plan as pushed; read where it lies now, at ' + cand
    if name.startswith('/') and os.path.isfile(name):
        return [(name, read(name))], 'not in the plan copy; read at ' + name
    out = [(rel, ls) for rel, ls in plan.items() if rel == name or rel.endswith('/' + name) or os.path.basename(rel) == os.path.basename(name) and (('/' not in name) or rel.endswith(name))]
    if out:
        return out, 'plan copy'
    for base in OTHER:
        for cand in (os.path.join(base, name),):
            if os.path.isfile(cand):
                return [(cand, read(cand))], 'not in the plan copy; read at ' + cand
    if '/' not in name:
        # a helper's file of round 7, named without its folder: skip the writer's and the checkers' own folders
        hits = []
        for d in sorted(os.listdir(R7)):
            if d in ('sound_plan_writer', 'sound_numbers_checker', 'sound_coverage_checker'):
                continue
            cand = os.path.join(R7, d, name)
            if os.path.isfile(cand):
                hits.append((cand, read(cand)))
        if hits:
            return hits, 'not in the plan copy; a helper file of round 7'
    return [], 'file not found'
def norm(s):
    s = s.replace('`', '').replace('*', '').replace('\u2019', "'").replace('\u2018', "'").replace('\u201c', '"').replace('\u201d', '"')
    s = s.replace('\\|', '|')
    return re.sub(r'\s+', ' ', s).strip()
def parts_of(q):
    ps = [p.strip() for p in re.split(r'\s*(?:\.\.\.|\u2026|\[\.\.\.\])\s*', q) if p.strip()]
    return ps or [q]
_NC = {}
def nlines(ls):
    k = id(ls)
    if k not in _NC:
        _NC[k] = [norm(x) for x in ls]
    return _NC[k]
_JC = {}
def where(ls, q):
    """line numbers (1-based) where every part of q stands; exact first, then with marks and spaces set aside.
    returns (lines, how)"""
    ps = parts_of(q)
    for how, f, src in (('exact', lambda s: s, ls), ('marks and spaces set aside', norm, nlines(ls))):
        hits = []
        fps = [f(p) for p in ps]
        for n, t in enumerate(src, 1):
            if fps[0] in t:
                # the other parts in the same line or the next ones
                ok = True
                span = ' '.join(src[n - 1:n + 3])
                pos = 0
                for p in fps:
                    k = span.find(p, pos)
                    if k < 0:
                        ok = False; break
                    pos = k + len(p)
                if ok:
                    hits.append(n)
        if hits:
            return hits, how
    # a passage that runs over two lines of the file
    if id(ls) not in _JC:
        _JC[id(ls)] = norm(' '.join(ls))
    joined = _JC[id(ls)]
    if all(norm(p) in joined for p in ps):
        return [0], 'runs over more than one line of the file'
    return [], ''
lines = load_md(folder); secs = sections(lines)
def sec_of(n):
    k0 = ''
    for k, t, i, j in secs:
        if i <= n <= j:
            k0 = k
    return k0
FILE_RX = re.compile(r'^[\w./*-]+\.(md|tsv|json|py|txt)$')
rows = []
for n, ln in enumerate(lines, 1):
    k = sec_of(n)
    spans = [(m.start(), m.end(), m.group(1)) for m in re.finditer(r'`([^`]+)`', ln)]
    if not spans:
        continue
    in_list = (k.startswith('6.') or k == '8') and ln.startswith('|')
    files = [(s, e, t) for s, e, t in spans if FILE_RX.match(t) and os.path.basename(t) not in OWN]
    # file names that stand without code marks (in a table cell, for instance)
    for m in re.finditer(r'(?<![`\w/.-])((?:[\w-]+/)*[A-Z][\w-]*\.md)\b(?!`)', ln):
        if not any(s <= m.start() < e for s, e, t in spans):
            files.append((m.start(), m.end(), m.group(1)))
    files.sort()
    links = [(m.start(), m.end(), m.group(1)) for m in re.finditer(r'(https?://[^)\s|]+)', ln)]
    for s, e, t in spans:
        if t.startswith('#'):
            fl = [f for f in files if f[1] <= s]
            if fl:
                cands, src = find_file(fl[-1][2])
                hit = [(lab, i) for lab, ls2 in cands if ls2 for i, x in enumerate(ls2, 1) if x.strip() == t.strip()]
                rows.append((k, n, 'heading stands in the file named' if hit else 'heading not found in the file named', fl[-1][2], '', ('%s line %s' % hit[0]) if hit else '', '' if src == 'plan copy' else src, t[:300]))
            continue
        if FILE_RX.match(t):
            continue
        if len(t.split()) < 3:
            continue
        # the nearest file named before the passage (inside 260 characters), else the nearest after (inside 120)
        prev = [f for f in files if f[1] <= s and s - f[1] <= 260]
        nxt = [f for f in files if f[0] >= e and f[0] - e <= 120]
        link_after = [l for l in links if l[0] >= e and l[0] - e <= 260]
        link_before = [l for l in links if l[1] <= s and s - l[1] <= 120]
        fref = prev[-1] if prev else (nxt[0] if nxt else None)
        # a link nearer than the file makes it a page's words
        is_page = False
        if link_after and (not fref or (fref[1] <= s and s - fref[1] > link_after[0][0] - e) or (fref[0] >= e and link_after[0][0] < fref[0])):
            is_page = True
        link_row = [l for l in links if l[1] <= s] if ln.startswith('|') else link_before
        if not fref and link_row and not link_after:
            is_page = True; link_before = link_row[-1:]
        ctx = ''
        if not fref and not is_page and re.search(r'film-sound skill', ln):
            fref = (-1, -1, '/home/user/.perplexity/skills/user/film-sound/SKILL.md'); ctx = 'his film-sound skill, read where it is kept on this machine'
        if not fref and not is_page:
            # a file named in the lines just above (a table under a lead line, or the words the same place)
            for back in range(1, 12):
                if n - 1 - back < 0:
                    break
                pl = lines[n - 1 - back]
                fb = [t2 for t2 in re.findall(r'`([^`]+)`', pl) if FILE_RX.match(t2) and os.path.basename(t2) not in OWN]
                if fb:
                    fref = (-1, -1, fb[-1]); ctx = 'file named %d lines above' % back
                    break
                if pl.startswith('#'):
                    break
        if not fref and not is_page and re.search(r'film-sound skill', ln):
            fref = (-1, -1, '/home/user/.perplexity/skills/user/film-sound/SKILL.md'); ctx = 'his film-sound skill, read where it is kept on this machine'
        said_lines = []
        if not is_page:
            if not fref or fref[0] < 0:
                between = ln[max(0, s - 90):s]
            else:
                between = ln[fref[1]:s] if fref[1] <= s else ln[fref[1]:fref[1] + 160]
            for m in re.finditer(r'\blines? (\d+)(?:(?:,? and | to |, )(\d+))?(?:(?:,? and | to |, )(\d+))?', between):
                nums = [int(x) for x in m.groups() if x]
                if ' to ' in m.group(0) and len(nums) == 2:
                    said_lines += list(range(nums[0], nums[1] + 1))
                else:
                    said_lines += nums
        verdict = ''; found = ''; note = ''
        if is_page:
            verdict = 'words of a page'; found = (link_after or link_before)[0][2]
        else:
            cands, src = find_file(fref[2]) if fref else ([], '')
            hit = None
            for label, ls in cands:
                if ls is None:
                    continue
                hl, how = where(ls, t)
                if hl:
                    hit = (label, hl, how); break
            if hit:
                label, hl, how = hit
                near = [x for x in hl if not said_lines or any(abs(x - y) <= 0 for y in said_lines)]
                if ctx:
                    note = ctx
                if hl == [0]:
                    verdict = 'stands in the file named'; note = how
                elif said_lines and near:
                    verdict = 'stands at the line named'
                elif said_lines:
                    verdict = 'stands in the file named, at another line'
                    note = (note + '; ' if note else '') + 'named %s; stands at %s' % (', '.join(str(x) for x in said_lines[:6]), ', '.join(str(x) for x in hl[:6]))
                else:
                    verdict = 'stands in the file named'
                    note = (note + '; ' if note else '') + 'no line named; stands at %s' % ', '.join(str(x) for x in hl[:6])
                if how != 'exact' and hl != [0]:
                    verdict += ', not letter for letter'; note = (note + '; ' if note else '') + how
                found = '%s line %s' % (label, hl[0])
                if src != 'plan copy':
                    note = (note + '; ' if note else '') + src
            else:
                # anywhere in the plan copy
                anywhere = []
                for rel, ls in plan.items():
                    hl, how = where(ls, t)
                    if hl:
                        anywhere.append((rel, hl[0], how))
                at_named = [(a, b, c) for a, b, c in anywhere if said_lines and any(x in said_lines for x in where(plan[a], t)[0])]
                if at_named and (not fref or ctx):
                    verdict = 'stands at the line named'; note = 'the line names no file by its name; file found by search'
                    found = '%s line %s' % at_named[0][:2]
                elif anywhere:
                    verdict = 'stands in the plan copy, in a file the line does not name' if fref else 'stands in the plan copy; the line names no file'
                    if in_list:
                        verdict = 'a row of the list: stands in the plan copy'
                    found = '; '.join('%s line %s' % (a, b) for a, b, c in anywhere[:3])
                    if fref:
                        note = 'the line names %s (%s)' % (fref[2], src)
                elif in_list:
                    verdict = 'a row of the list: not found in the plan copy'
                elif fref:
                    verdict = 'not found in the file named' if cands else 'the file named was not found'
                    note = 'the line names %s%s' % (fref[2], (' lines ' + ', '.join(str(x) for x in said_lines[:6])) if said_lines else '')
                    # words of one of the writer's own lists (a note of coverage.tsv, a cell of cues.tsv): no plan file holds them
                    for _own in ('coverage.tsv', 'cues.tsv', 'music.tsv', 'SETS.tsv', 'SECOND-CUT.tsv'):
                        _po = os.path.join(folder, _own)
                        if os.path.isfile(_po) and t in open(_po, encoding='utf-8').read():
                            verdict = 'words of a list of the build itself: stand in ' + _own
                            found = _own
                            break
                else:
                    verdict = 'no file and no page named beside it; not found in the plan copy'
                    # the line may give the words of a row of this file's own list (S027 already says ...): no plan file holds them
                    for _own in ('music.tsv', 'cues.tsv', 'coverage.tsv', 'SETS.tsv', 'SECOND-CUT.tsv'):
                        _po = os.path.join(folder, _own)
                        if os.path.isfile(_po):
                            _hit = [l.split('\t')[0] for l in open(_po, encoding='utf-8').read().split('\n') if t in l]
                            if _hit:
                                verdict = 'words of a list of the build itself: stand in ' + _own
                                found = _own
                                _near = re.findall(r'\b[A-Z]\d{3}\b', ln[max(0, s - 60):s])
                                note = 'no file named beside it; the row that holds the words: %s' % ', '.join(_hit[:4]) + (('; the sound named just before the words: %s' % _near[-1]) if _near else '')
                                break
        # ruling SND-26: the Music Plan as he got it is a file of the build (game-plan/sound/MUSIC-PLAN.md); its words are in no file of the plan as pushed
        if verdict in ('not found in the file named', 'the file named was not found', 'no file and no page named beside it; not found in the plan copy') and MPLAN:
            _at = [i for i, l in enumerate(MPLAN, 1) if t in l]
            if _at:
                verdict = 'words of the Music Plan as he got it: stand in MUSIC-PLAN.md of the build'
                found = 'MUSIC-PLAN.md line %s' % ', '.join(str(x) for x in _at[:4])
                note = 'a file of the build itself, read in my copy, letter for letter' + (('; the line also names %s' % fref[2]) if fref and 'MUSIC-PLAN' not in fref[2] else '')
        rows.append((k, n, verdict, fref[2] if fref and not is_page else '', ', '.join(str(x) for x in said_lines[:8]), found, note, t[:300]))
# the figures that the text gives from the list of Nov 27 (section 3 and 9.5): looked up in the file itself
N27 = '/tmp/dk_integrate/research/round2/sound_asset_list.md'
nl = read(N27)
if nl:
    def has(rx, a=1, b=None):
        b = b or len(nl)
        return [i for i in range(a, b + 1) if re.search(rx, nl[i - 1])]
    facts = [
        ('193 cue IDs', r'\b193 original cue IDs\b|\b193 cue IDs\b', None),
        ('49 paid candidates', r'\b49 paid candidates\b', None),
        ('67.0 seconds', r'\b67\.0 clip seconds\b|\b67\.0 seconds\b', None),
        ('144 free', r'\bother 144 are free-library cues or local recipes\b', None),
        ('3,216 credits with reserve at the set-length rate', r'\| Everything \|.*\b3216\b', (154, 158)),
        ('11,760 credits with reserve at 200 a call', r'\| Everything \|.*\b11760\b', (154, 158)),
        ('reserve of one fifth', r'Reserve one fifth of first-pass credits', None),
    ]
    for n, ln in enumerate(lines, 1):
        if 'sound_asset_list.md' not in ln:
            continue
        for name, rx, rng in facts:
            key = name.split(' ')[0]
            if key not in ln:
                continue
            hl = has(rx, *(rng or (1, None)))
            allh = has(rx)
            if hl:
                v = 'figure stands at the lines named' if rng else 'figure stands in the file named'
            elif allh:
                v = 'figure stands in the file named, at another line'
            else:
                v = 'figure not found in the file named'
            rows.append((sec_of(n), n, v, 'research/round2/sound_asset_list.md', '154 to 158' if rng else '', '%s line %s' % (N27, (hl or allh or [''])[0]), 'not in the plan copy; read at ' + N27, name))
os.makedirs(outdir, exist_ok=True)
cl = lambda s: str(s).replace('\t', ' ').replace('\n', ' ')
with open(os.path.join(outdir, 'plan_words.tsv'), 'w', encoding='utf-8') as fh:
    fh.write('section\tline\tverdict\tfile_named\tlines_named\tfound_at\tnote\tpassage_first_300\n')
    for r in rows:
        fh.write('\t'.join(cl(x) for x in r) + '\n')
vc = collections.Counter(r[2] for r in rows)
print('passages in code marks of three words or more: %d' % len(rows))
for kx, v in vc.most_common():
    print('  %-75s %d' % (kx, v))
GOOD = ('stands at the line named', 'stands in the file named', 'words of a page', 'a row of the list: stands in the plan copy', 'heading stands in the file named', 'figure stands at the lines named', 'figure stands in the file named')
for r in rows:
    if r[2] not in GOOD and not r[2].startswith('a row of the list'):
        print(('  section %s line %s | %s | %s %s | %s | %s | %s' % (r[0], r[1], r[2], r[3], r[4], r[5], r[6], r[7]))[:420])
