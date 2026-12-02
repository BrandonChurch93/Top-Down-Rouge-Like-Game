#!/usr/bin/env python3
"""Kit checker for Dusk Knight. Reads only. Usage:
  kc.py <kit_dir> [--only file ...]      kit_dir holds AGENTS.md, kit/, config/ as in the repo
Prints a report per check. Exit 0 always; the counts are in the report.
"""
import sys, os, re, json, subprocess, difflib, unicodedata

TPL = '/home/user/workspace/studio-workflow/kit-template'
HERE = os.path.dirname(os.path.abspath(__file__))
PLAN = open(os.path.join(HERE, '..', 'PLAN.md'), encoding='utf-8').read()
PLAN_LINES = PLAN.split('\n')
BRIEF = open('/home/user/workspace/dk_decisions/round7/lead/kit/KIT-BRIEF.md', encoding='utf-8').read()
TREE = set(l.rstrip('\n') for l in open('/tmp/dk_tree.txt', encoding='utf-8'))
TREE_DIRS = set()
for p in TREE:
    parts = p.split('/')
    for i in range(1, len(parts)):
        TREE_DIRS.add('/'.join(parts[:i]))
COMMIT = '5cf695e2'
KITFILES = ['AGENTS.md', 'kit/00-README.md', 'kit/01-BRIEF.md', 'kit/02-SUBJECT.md', 'kit/03-METHOD.md',
            'kit/04-LOOK.md', 'kit/05-ARCHITECTURE.md', 'kit/06-ASSETS.md', 'kit/07-QUALITY-BAR.md',
            'kit/08-BUILD-ORDER.md', 'kit/09-QA-GAUNTLET.md', 'kit/10-KICKOFF.md', 'kit/PROGRESS.md',
            'kit/CLOCK.json', 'kit/addenda/README.md', 'config/showcase.json']

def git_show(path):
    r = subprocess.run(['git', '-C', '/tmp/dk_integrate', 'show', f'{COMMIT}:{path}'], capture_output=True)
    return r.stdout.decode('utf-8', 'replace') if r.returncode == 0 else None

_cache = {}
def repo_text(path):
    if path not in _cache:
        _cache[path] = git_show(path)
    return _cache[path]

# ---------- template parsing ----------
def split_fill(line):
    """Return list of (kind, text): kind 'fix' or 'slot'."""
    out = []; i = 0; buf = ''
    while i < len(line):
        if line.startswith('<FILL', i):
            if buf: out.append(('fix', buf)); buf = ''
            depth = 0; j = i
            while j < len(line):
                c = line[j]
                if c == '<': depth += 1
                elif c == '>':
                    # '->' is not a closer
                    if j > 0 and line[j-1] == '-' and depth >= 1 and line[j-2:j] != '<-':
                        pass
                    else:
                        depth -= 1
                        if depth == 0: break
                j += 1
            out.append(('slot', line[i:j+1])); i = j + 1
        else:
            buf += line[i]; i += 1
    if buf: out.append(('fix', buf))
    return out

def alnum_len(s): return len(re.sub(r'[^A-Za-z0-9]', '', s))

def tpl_lines(rel):
    p = os.path.join(TPL, rel)
    if not os.path.exists(p): return None
    return open(p, encoding='utf-8').read().split('\n')

def norm(s): return s.strip()

# ---------- check 1 ----------
SLOT_PATTERNS = [r'<FILL', r'\bTODO\b', r'\bTBD\b', r'\bFIXME\b', r'\bXXX\b', r'[Ll]orem', r'\?\?\?', r'\{\{', r'\bPLACEHOLDER\b',
                 r'\bto be (decided|filled|written|added|confirmed)\b', r'\bfill (this )?in\b', r'\bTK\b']
ANGLE = re.compile(r'<[A-Za-z][^<>\n]{0,60}>')

def check1(rel, lines):
    out = []
    for n, l in enumerate(lines, 1):
        for pat in SLOT_PATTERNS:
            if re.search(pat, l):
                out.append((n, 'SLOT', pat, l.strip()[:200]))
        for m in re.finditer(r'\b[A-Z][A-Z0-9]*_[A-Z0-9_]+\b', l):
            if m.group(0) != 'KIT_COMMIT':
                out.append((n, 'TOKEN', m.group(0), l.strip()[:160]))
            elif rel != 'kit/PROGRESS.md':
                out.append((n, 'KIT_COMMIT outside kit/PROGRESS.md', m.group(0), l.strip()[:160]))
        for m in ANGLE.finditer(l):
            out.append((n, 'ANGLE', m.group(0), ''))
    return out

# ---------- check 2 ----------
def check2(rel, lines):
    tl = tpl_lines(rel)
    res = {'missing_fixed': [], 'slot_changed': [], 'headings_gone': [], 'added': [], 'slot_split': []}
    if tl is None:
        res['note'] = 'no template file'
        return res
    fset = {}
    for n, l in enumerate(lines, 1):
        fset.setdefault(norm(l), []).append(n)
    fnorm = [norm(l) for l in lines]
    whole = '\n'.join(fnorm)
    matched_filled = set()
    slot_regexes = []
    for tn, t in enumerate(tl, 1):
        s = norm(t)
        if not s or s == '```' or s.startswith('```'): continue
        if '<FILL' not in s:
            if s in fset:
                for n in fset[s]: matched_filled.add(n)
            else:
                best = difflib.get_close_matches(s, [x for x in fnorm if x], n=1, cutoff=0.55)
                res['missing_fixed'].append((tn, s, best[0] if best else None, fnorm.index(best[0]) + 1 if best else None))
                if s.startswith('#'): res['headings_gone'].append((tn, s))
        else:
            segs = split_fill(s)
            fixed = [x for k, x in segs if k == 'fix']
            meaningful = [x for x in fixed if alnum_len(x) >= 4]
            rx = ''
            for k, x in segs:
                rx += re.escape(x) if k == 'fix' else '(.*?)'
            rx = re.compile('^' + rx + '$')
            hit = [n for n, l in enumerate(fnorm, 1) if l and rx.match(l)]
            if not meaningful:
                continue  # pure slot line: what fills it shows as added
            if hit:
                slot_regexes.append(rx)
                for n in hit: matched_filled.add(n)
                continue
            # segments in order anywhere?
            pos = 0; lost = []
            for x in meaningful:
                k = whole.find(x.strip(), pos)
                if k < 0:
                    k2 = whole.find(x.strip())
                    if k2 < 0: lost.append(x.strip())
                else: pos = k + len(x.strip())
            if lost:
                res['slot_changed'].append((tn, s, lost))
                if s.startswith('#'): res['headings_gone'].append((tn, s))
            else:
                res['slot_split'].append((tn, s))
    for n, l in enumerate(fnorm, 1):
        if not l or l.startswith('```'): continue
        if n in matched_filled: continue
        res['added'].append((n, l))
    return res

# ---------- check 3 ----------
PLAN_SECTIONS = []  # (start_line, heading)
for i, l in enumerate(PLAN_LINES, 1):
    if l.startswith('## '): PLAN_SECTIONS.append((i, l[3:]))
def plan_section(lineno):
    h = '(top)'
    for s, t in PLAN_SECTIONS:
        if s <= lineno: h = t
        else: break
    return h
PLAN_OFFS = []
o = 0
for l in PLAN_LINES:
    PLAN_OFFS.append(o); o += len(l) + 1
def plan_line_of(off):
    import bisect
    return bisect.bisect_right(PLAN_OFFS, off)
# his quoted spans in PLAN (per line)
PLAN_QSPANS = {}
for i, l in enumerate(PLAN_LINES, 1):
    PLAN_QSPANS[i] = [m.group(1) for m in re.finditer(r'"([^"]*)"', l)]

DATE_RX = re.compile(r'\b(Nov|Dec)\.? (\d{1,2})\b')
TIME_RX = re.compile(r'\b(\d{1,2}:\d\d) ?(AM|PM)\b')
SEC_DATE = {'Name': ('Nov 28', ['4:05 PM', '4:08 PM']), 'What is built': ('Nov 27', []),
            'Where it runs and what Brandon receives': ('Nov 27', [])}

def heading_when(h):
    d = DATE_RX.findall(h); t = TIME_RX.findall(h)
    if h in SEC_DATE: return SEC_DATE[h]
    if h.startswith("Brandon's"):
        return (f'{d[0][0]} {d[0][1]}' if d else None, [f'{a} {b}' for a, b in t])
    return (None, [])

def find_all(hay, needle):
    out = []; k = hay.find(needle)
    while k >= 0:
        out.append(k); k = hay.find(needle, k + 1)
    return out

def tpl_fixed_text(rel):
    tl = tpl_lines(rel)
    if tl is None: return ''
    out = []
    for t in tl:
        out.append(''.join(x for k, x in split_fill(t) if k == 'fix'))
    return '\n'.join(out)

def check3(rel, lines):
    out = []
    if rel.endswith('.json'): return out
    tfix = tpl_fixed_text(rel)
    in_code = False
    for n, l in enumerate(lines, 1):
        if l.strip().startswith('```'):
            in_code = not in_code
        cnt = l.count('"')
        if cnt % 2:
            out.append((n, 'ODD', 'odd number of double quotation marks', l.strip()[:200], None))
        for m in re.finditer(r'"([^"]*)"|\u201c([^\u201d]*)\u201d', l):
            q = m.group(1) if m.group(1) is not None else m.group(2)
            curly = m.group(1) is None
            hits = find_all(PLAN, q)
            # context after quote: bracket reading
            after = l[m.end():m.end() + 200]
            br = re.match(r'\s*\[([^\]]*)\]', after)
            dates = [f'{a} {b}' for a, b in DATE_RX.findall(l)]
            times = [f'{a} {b}' for a, b in TIME_RX.findall(l)]
            if hits and not curly:
                plines = sorted(set(plan_line_of(h) for h in hits))
                inq = [pl for pl in plines if any(q in s for s in PLAN_QSPANS[pl])]
                secs = []
                for pl in plines:
                    h = plan_section(pl); secs.append((pl, h))
                own = [(pl, h) for pl, h in secs if heading_when(h)[0]]
                notes = []
                if not inq: notes.append('IN PLAN BUT NOT INSIDE QUOTATION MARKS THERE (not his words?)')
                if own:
                    okd = any(heading_when(h)[0] in dates for pl, h in own)
                    wants_t = [t for pl, h in own for t in heading_when(h)[1]]
                    okt = (not times) or any(t in wants_t for t in times) or not wants_t
                    if not dates: notes.append('NO DATE ON THE LINE')
                    elif not okd: notes.append(f'DATE DIFFERS: line has {dates}, PLAN section {[h for pl,h in own]}')
                    if times and not okt: notes.append(f'TIME DIFFERS: line has {times}, PLAN section {[h for pl,h in own]}')
                else:
                    notes.append('only in a section with no date of its own: read by hand ' + str([(pl, h) for pl, h in secs][:3]))
                if br:
                    r = br.group(1)
                    okb = ('[' + r + ']') in PLAN or all(part.strip() in PLAN for part in re.split(r';', r))
                    if ('[' + r + ']') not in PLAN:
                        notes.append(f'READING [{r}] not word for word in PLAN brackets' + (' (parts found)' if okb else ' (NOT FOUND)'))
                out.append((n, 'HIS' if not notes else 'HIS?', '; '.join(notes), q, [(pl, h) for pl, h in secs][:4]))
            else:
                # template-inherited?
                if q in tfix or ('"' + q + '"') in tfix:
                    out.append((n, 'TEMPLATE', 'quotation marks kept from the template', q, None))
                else:
                    # nearest
                    hint = ''
                    sm = difflib.SequenceMatcher(None, PLAN, q, autojunk=False) if len(q) < 400 and len(q) > 12 else None
                    if sm:
                        mb = sm.find_longest_match(0, len(PLAN), 0, len(q))
                        if mb.size >= max(12, len(q) // 3):
                            pl = plan_line_of(mb.a)
                            hint = f'nearest PLAN line {pl}: ...{PLAN[max(0, mb.a - 30):mb.a + mb.size + 30]}...'
                    out.append((n, 'NOT-HIS', ('curly marks; ' if curly else '') + ('in code block; ' if in_code else '') + hint, q, None))
    return out

# ---------- check 4 ----------
NUMW = r'(?:\d+(?:[.,]\d+)?|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|twenty|thirty|forty|fifty|sixty|ninety|a|an|half|quarter|once|twice)'
UNIT = r'(?:hours?|hrs?|minutes?|mins?|seconds?|secs?|days?|weeks?|months?|ms|fps|MB|MiB|GB|GiB|KB|kB|px|frames?|rounds?|passes|pass|tries|try|takes?|agents?|files?|attempts?|retries|retry|times|percent|%|looks|sources|credits?|shots?|pictures|images|stills?|clips?|reviewers?|processes|chunks?|steps?)'
LIM_RX = re.compile(r'\b' + NUMW + r'[ -]' + UNIT + r'\b', re.I)
WORD_RX = re.compile(r'\b(cap|caps|capped|at most|no more than|not more than|limit|limits|limited|maximum|max|deadline|within|at least|no longer than|no closer than|no fewer than|up to|budget|quota|ceiling|threshold|minimum|must not exceed|or fewer|or less|timeout|time box|hour box|by the end of|before \d|until \d)\b', re.I)
WV = 'working value, PROPOSAL of Project Planner, the Builder may change it and logs why'
RULE_RX = re.compile(r'(HOUSE-RULES[^\n]{0,40}?\b(rules? )?\d|house rules? \d|quality-bar[^\n]{0,30}rules? \d|rules? \d+[a-d]?( (to|and) \d+[a-d]?)?\b|\[rule \d)', re.I)

def check4(rel, lines):
    out = []
    tl = tpl_lines(rel)
    tset = set(norm(t) for t in tl) if tl else set()
    for n, l in enumerate(lines, 1):
        s = l.strip()
        if not s: continue
        hits = [m.group(0) for m in LIM_RX.finditer(s)] + [m.group(0) for m in WORD_RX.finditer(s)]
        if not hits: continue
        if s in tset: cls = 'T'       # template line kept as it stands
        elif WV in s: cls = 'C'       # working value with the required words
        elif re.search(r'\b36\b', s) and re.search(r'hours?|quality', s) and not re.search(r'\b(?!36\b)\d+ (hours?|minutes?)', s): cls = 'A'
        elif 'none stated' in s.lower() or 'no cap' in s.lower() or 'no hour cap' in s.lower() or 'no limit' in s.lower(): cls = 'N'
        elif RULE_RX.search(s): cls = 'B?'
        else: cls = '??'
        out.append((n, cls, hits, s[:400]))
    return out

# ---------- check 7 ----------
LAID = ('AGENTS.md', 'kit/', 'kit', 'config/', 'config', 'references/approved', 'game-plan/SOUND.md')
BUILT = ('src/', 'src', 'bots/', 'bots', 'pipeline/', 'pipeline', 'assets-src/', 'assets-src', 'public/', 'public', 'audio/', 'audio', 'cut/', 'cut',
         'tools/', 'tools', 'deliver/', 'deliver', 'out/', 'out', 'review/', 'review', 'parts/', 'references/cache', 'references/working', 'references/items',
         'ASSETS.md', 'package.json', 'vercel.json', '.vercelignore', 'dist/', 'dist', 'node_modules')
PATH_EXT = re.compile(r'\.(md|json|tsv|py|txt|jpg|jpeg|png|sha256|ts|js|html|csv|webp|mp4|wav|mp3|ogg)$')

def path_status(p):
    p0 = p
    p = p.strip().rstrip('.,;:')
    p = re.sub(r'^\./', '', p)
    if p.startswith('/home/') or p.startswith('/tmp/'): return 'ABSOLUTE LOCAL PATH (not in the repo)'
    if p.startswith('http'): return 'url'
    q = p.rstrip('/')
    if q in TREE or q in TREE_DIRS: return 'ok'
    for a in LAID:
        if q == a.rstrip('/') or p.startswith(a if a.endswith('/') else a + '/') or q == a: return 'laid'
    for a in BUILT:
        if q == a.rstrip('/') or p.startswith(a if a.endswith('/') else a + '/'): return 'built'
    if '<' in p or '*' in p or 'NNN' in p:
        pre = re.split(r'[<*]|NNN', p)[0].rstrip('/')
        if '/' not in pre:  # bare file pattern
            return 'pattern'
        d = pre if pre in TREE_DIRS else pre.rsplit('/', 1)[0]
        if d in TREE_DIRS: return 'ok-pattern'
        for a in LAID + BUILT:
            if pre.startswith(a.rstrip('/')): return 'pattern-laid-or-built'
        return 'PATTERN, PREFIX NOT FOUND: ' + pre
    # bare file name: is there exactly such a file somewhere?
    if '/' not in q:
        c = [t for t in TREE if t.endswith('/' + q) or t == q]
        if c: return f'bare name, found {len(c)}x e.g. {c[0]}'
        return 'BARE NAME NOT FOUND'
    # relative to a likely base
    c = [t for t in TREE if t.endswith('/' + q)] or [t for t in TREE_DIRS if t.endswith('/' + q)]
    if c: return f'relative, found {len(c)}x e.g. {c[0]}'
    return 'NOT FOUND'

LR_TXT = None
def lr_ok(n):
    global LR_TXT
    if LR_TXT is None: LR_TXT = repo_text('game-plan/LEAD-RULINGS.md') or ''
    return re.search(r'\bLR%d\b' % n, LR_TXT) is not None

_grep_cache = {}
def plan_grep(tok):
    if tok not in _grep_cache:
        r = subprocess.run(['git', '-C', '/tmp/dk_integrate', 'grep', '-l', '-F', '-e', tok, COMMIT, '--', 'game-plan', 'PLAN.md', 'research/round7/compose/SCHEMA.md', 'research/round7/compose/README.md', 'references/SHEETS-PLAN.md', 'references/kit/KIT-PARTS.md'], capture_output=True)
        _grep_cache[tok] = [x.split(':', 1)[1] for x in r.stdout.decode().split('\n') if x]
    return _grep_cache[tok]

def check7(rel, lines, cfgkeys):
    out = []
    in_code = False
    for n, l in enumerate(lines, 1):
        if l.strip().startswith('```'): in_code = not in_code
        toks = re.findall(r'`([^`\n]+)`', l)
        if in_code:
            toks += re.findall(r'(?<![\w/.-])([\w.-]+(?:/[\w.<>-]+)+/?)', l)
        for t in toks:
            t2 = t.strip()
            if re.match(r'^npm run ', t2) or t2.startswith('git ') or t2.startswith('rg '): continue
            if t2.startswith('?mode') or t2.startswith('--'): continue
            if t2.startswith('## '):
                # heading reference: which file? try PLAN and game-plan/README and others named on the line
                files = ['PLAN.md'] + [x for x in re.findall(r'`([^`\n]+\.md)`', l) if path_status(x) == 'ok']
                ok = any((repo_text(f) or '') and re.search(r'^' + re.escape(t2) + r'\s*$', repo_text(f), re.M) for f in files)
                out.append((n, 'HEADING', t2, 'ok' if ok else 'HEADING NOT FOUND in ' + ','.join(files)))
                continue
            if '/' in t2 and ' ' not in t2 or PATH_EXT.search(t2) and ' ' not in t2:
                st = path_status(t2)
                out.append((n, 'PATH', t2, st))
                continue
            if re.fullmatch(r'[a-z][a-z0-9]*(?:_[a-z0-9]+)+(?:\.[a-z0-9_]+)*', t2):
                g = plan_grep(t2)
                out.append((n, 'SETTING', t2, 'ok ' + g[0] if g else 'SETTING NOT FOUND in the plan'))
                continue
            if re.fullmatch(r'[a-z][A-Za-z0-9]*(?:\.[A-Za-z0-9_<>-]+)+', t2) or (cfgkeys is not None and t2 in cfgkeys.get('_top', ())):
                if cfgkeys is None: out.append((n, 'KEY', t2, 'config not present yet'))
                else:
                    k = re.sub(r'\.<[^>]+>', '.*', t2)
                    ok = k in cfgkeys['all'] or any(re.fullmatch(re.escape(k).replace(r'\*', r'[^.]+'), x) for x in cfgkeys['all'])
                    out.append((n, 'KEY', t2, 'ok' if ok else 'KEY NOT IN config/showcase.json'))
                continue
        for m in re.finditer(r'\bLR(\d+)\b', l):
            k = int(m.group(1))
            if not (1 <= k <= 517) or not lr_ok(k):
                out.append((n, 'LR', m.group(0), 'RULING NOT FOUND'))
        # section references: `file`, section N  /  `file` section N  / sections N and M
        for m in re.finditer(r'`([^`\n]+\.md)`,? (?:its )?sections? (\d+)(?: (?:and|to) (\d+))?', l):
            f = m.group(1); st = path_status(f)
            txt = repo_text(f) if st == 'ok' else None
            if txt is None:
                c = [t for t in TREE if t.endswith('/' + f)]
                txt = repo_text(c[0]) if len(c) == 1 else None
            for g in (m.group(2), m.group(3)):
                if not g: continue
                if txt is None: out.append((n, 'SECTION', f'{f} section {g}', 'file not readable at the commit: by hand'))
                else:
                    ok = re.search(r'^#+ (?:Section )?%s[.: ]' % g, txt, re.M) is not None
                    out.append((n, 'SECTION', f'{f} section {g}', 'ok' if ok else 'SECTION NOT FOUND'))
        for m in re.finditer(r'\bP2C-(\d+)\b', l):
            if not plan_grep(m.group(0)): out.append((n, 'P2C', m.group(0), 'NOT FOUND in the plan'))
    return out

# ---------- check 8 ----------
def check8(rel, lines):
    out = []
    tl = tpl_lines(rel)
    tset = set(norm(t) for t in tl) if tl else set()
    tfix = tpl_fixed_text(rel)
    allowed = set(c for c in tfix if ord(c) > 127)
    for n, l in enumerate(lines, 1):
        s = l.strip()
        if not s: continue
        kept = s in tset
        # strip his quotes
        noq = re.sub(r'"[^"]*"', lambda m: '""' if m.group(0)[1:-1] in PLAN else m.group(0), s)
        for c in sorted(set(noq)):
            if ord(c) > 127:
                name = unicodedata.name(c, '?')
                if c in '\u2013\u2014\u2012\u2015':
                    if not kept: out.append((n, 'DASH', f'{name}' + (' (the template has it in this file, but this line is not the template line)' if c in allowed else ''), s[:200]))
                elif c not in allowed:
                    out.append((n, 'NONASCII', f'U+{ord(c):04X} {name}', s[:200]))
                elif not kept:
                    out.append((n, 'nonascii-as-template', f'U+{ord(c):04X} {name}', s[:120]))
        if '!' in noq and not kept:
            # ignore != and markdown image and shell
            if re.search(r'!(?!=|\[)', noq): out.append((n, 'EXCLAMATION', '', s[:200]))
        if ' -- ' in noq and not kept and not rel.endswith('.json'):
            if not re.search(r'`[^`]* -- [^`]*`', noq): out.append((n, 'DOUBLE-HYPHEN', 'reads as a dash', s[:200]))
        if not kept:
            for m in TIME_RX.finditer(noq):
                tail = noq[m.end():m.end() + 30]
                if not re.match(r'( and \d{1,2}:\d\d ?(AM|PM))? ?(MT|Mountain)', tail) and not re.match(r' (to|and) ', tail):
                    out.append((n, 'TIME-NO-MT', m.group(0), s[:200]))
            for m in re.finditer(r'\b(UTC|GMT|PST|PDT|EST|EDT|CST|CDT|MST|MDT|Pacific|Eastern)\b', noq):
                out.append((n, 'TIMEZONE', m.group(0), s[:200]))
            for m in re.finditer(r'\b\d{1,2}:\d\d\b(?! ?(AM|PM))', noq):
                if not re.search(r'\d:\d\d:\d\d', noq): out.append((n, 'TIME-24H?', m.group(0), s[:200]))
            # long sentences
            body = re.sub(r'`[^`]*`', 'X', noq)
            for sent in re.split(r'(?<=[.?:;])\s+', body):
                w = len(sent.split())
                if w > 45 and not s.startswith('|'):
                    out.append((n, 'LONG', f'{w} words', sent[:160]))
    return out

# ---------- config ----------
def cfg_keys(kit):
    p = os.path.join(kit, 'config/showcase.json')
    if not os.path.exists(p): return None
    try: j = json.load(open(p, encoding='utf-8'))
    except Exception as e: return {'error': str(e), 'all': set(), '_top': set()}
    allk = set()
    def walk(o, pre):
        if isinstance(o, dict):
            for k, v in o.items():
                kk = f'{pre}.{k}' if pre else k
                allk.add(kk); walk(v, kk)
        elif isinstance(o, list):
            for i, v in enumerate(o):
                if isinstance(v, dict) and 'id' in v:
                    allk.add(f'{pre}.{v["id"]}'); walk(v, f'{pre}.{v["id"]}')
                walk(v, pre)  # also flat
    walk(j, '')
    return {'all': allk, '_top': set(j.keys()), 'json': j}

def main():
    kit = sys.argv[1]
    only = sys.argv[3:] if len(sys.argv) > 3 and sys.argv[2] == '--only' else None
    files = [f for f in KITFILES if os.path.exists(os.path.join(kit, f))]
    extra = []
    for root, ds, fs in os.walk(kit):
        for f in fs:
            r = os.path.relpath(os.path.join(root, f), kit)
            if r not in KITFILES: extra.append(r)
    if only: files = [f for f in files if f in only]
    ck = cfg_keys(kit)
    print(f'# kc.py on {kit}')
    print('files present:', ', '.join(files))
    print('kit files absent:', ', '.join(f for f in KITFILES if f not in files) or 'none')
    if extra: print('files outside the kit list:', ', '.join(sorted(extra)))
    if ck and ck.get('error'): print('CONFIG JSON INVALID:', ck['error'])
    tot = {}
    for rel in files:
        raw = open(os.path.join(kit, rel), encoding='utf-8').read()
        lines = raw.split('\n')
        print(f'\n\n################ {rel} ({len(lines)} lines) ################')
        if rel.endswith('.json'):
            try: json.loads(raw); print('json: valid')
            except Exception as e: print('JSON INVALID:', e)
        if '\t' in raw and rel.endswith('.md'): print('note: tab characters present')
        if '\r' in raw: print('FAULT: carriage returns present')
        c1 = check1(rel, lines)
        hard = [x for x in c1 if x[1] != 'ANGLE']
        print(f'\n== 1. slots: {len(hard)} hits; angle tokens to read: {len(c1) - len(hard)}')
        for x in hard: print(f'  L{x[0]} {x[1]} {x[2]} :: {x[3]}')
        ang = {}
        for x in c1:
            if x[1] == 'ANGLE': ang.setdefault(x[2], []).append(x[0])
        for k, v in ang.items(): print(f'  angle {k} at L{v[:8]}')
        c2 = check2(rel, lines)
        print(f"\n== 2. template: fixed lines gone or changed {len(c2['missing_fixed'])}; slot lines whose fixed words changed {len(c2['slot_changed'])}; slot lines spread over lines {len(c2['slot_split'])}; headings gone {len(c2['headings_gone'])}; lines added {len(c2['added'])}")
        if c2.get('note'): print('  ', c2['note'])
        for tn, s, best, bn in c2['missing_fixed']:
            print(f'  T{tn} GONE: {s[:300]}')
            if best: print(f'       nearest L{bn}: {best[:300]}')
        for tn, s, lost in c2['slot_changed']:
            print(f'  T{tn} SLOT LINE CHANGED: {s[:260]}')
            for x in lost: print(f'       fixed words not found: {x[:200]}')
        for tn, s in c2['slot_split']: print(f'  T{tn} slot line spread (fixed words all found): {s[:160]}')
        for tn, s in c2['headings_gone']: print(f'  T{tn} HEADING GONE: {s}')
        print('  -- added lines:')
        for n, l in c2['added']: print(f'  +L{n}: {l[:500]}')
        c3 = check3(rel, lines)
        cnt = {}
        for x in c3: cnt[x[1]] = cnt.get(x[1], 0) + 1
        print(f'\n== 3. quotation marks: {cnt}')
        for n, k, note, q, secs in c3:
            if k == 'HIS': print(f'  L{n} HIS ok: "{q[:90]}" <- PLAN {secs[0][0]} [{secs[0][1][:60]}]')
            else:
                print(f'  L{n} {k}: "{q[:300]}" :: {note}')
                if secs: print(f'       PLAN: {secs}')
        c4 = check4(rel, lines)
        cnt = {}
        for x in c4: cnt[x[1]] = cnt.get(x[1], 0) + 1
        print(f'\n== 4. numbers and limits: {cnt}  (T template line kept, A the 36 hours, B? cites a rule, C working value words, N says none, ?? read)')
        for n, cls, hits, s in c4:
            if cls != 'T': print(f'  L{n} [{cls}] {hits} :: {s}')
        c7 = check7(rel, lines, ck)
        bad = [x for x in c7 if not (x[3].startswith('ok') or x[3] in ('laid', 'built', 'url', 'pattern-laid-or-built'))]
        print(f'\n== 7. pointers: {len(c7)} checked, {len(bad)} to read')
        seen = set()
        for n, k, t, st in bad:
            if (k, t, st) in seen: continue
            seen.add((k, t, st)); print(f'  L{n} {k} {t} :: {st}')
        okset = sorted(set((k, t) for n, k, t, st in c7 if (k, t, st) not in seen))
        print('  ok:', '; '.join(f'{t}' for k, t in okset)[:3000])
        c8 = check8(rel, lines)
        cnt = {}
        for x in c8: cnt[x[1]] = cnt.get(x[1], 0) + 1
        print(f'\n== 8. words: {cnt}')
        for n, k, note, s in c8:
            if k != 'nonascii-as-template': print(f'  L{n} {k} {note} :: {s}')
        tot[rel] = dict(slots=len(hard), gone=len(c2['missing_fixed']), slotchg=len(c2['slot_changed']), headings=len(c2['headings_gone']), added=len(c2['added']),
                        nothis=sum(1 for x in c3 if x[1] == 'NOT-HIS'), hisq=sum(1 for x in c3 if x[1] == 'HIS?'), his=sum(1 for x in c3 if x[1] == 'HIS'), odd=sum(1 for x in c3 if x[1] == 'ODD'),
                        lim_read=sum(1 for x in c4 if x[1] in ('??', 'B?')), ptr=len(bad),
                        words=sum(1 for x in c8 if x[1] not in ('nonascii-as-template', 'LONG')), long=sum(1 for x in c8 if x[1] == 'LONG'))
    print('\n\n################ totals ################')
    for rel, d in tot.items(): print(rel, d)

if __name__ == '__main__':
    main()
