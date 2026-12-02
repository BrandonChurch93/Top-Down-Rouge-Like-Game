#!/usr/bin/env python3
"""Part 2 of the stand-ins list: the writers' own stand-ins and open points, collected.

Called by make_standins.py (--part2 build). It reads, for every screen, the file
dk_compose/out/<screen>/look/RULES.md (sections `## Stand-ins` and `## Open`), and for the
cross-check DIFF.md and OPEN.md beside it. It copies the writers' words; it decides nothing
and changes no file. Every sorting it does is a word test, said at the head of its section.
"""
import collections, glob, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '_tools'))

SEP = re.compile(r'^:?-+:?$')
CODE = re.compile(r'`([^`]+)`')
NUM = re.compile(r'(?<![\w.:-])((?:[123]\.\d{1,2})|(?:RI\.\d{1,2})|(?:T\d{1,2}[ab]?))(?![\w]|\.\d)')
FILEISH = re.compile(r'/|\.(md|json|py|webp|png|tsv|txt|sh)$|^(ORDER|ADDITIONS)$')
TESTS = [  # (group, how it is found); the first that fits places the line
    ('unknown', None), ('kit', None),
    ('art', re.compile(r'art owed|art order|art list|art is owed', re.I)),
    ('brandon', re.compile(r'Brandon')),
    ('tool', re.compile(r'tool change|\btool\b|\btool\'s\b|\blibrary|\bloader\b', re.I)),
    ('kit0', re.compile(r'\bkit\b|\bkit\'s\b|\bpieces?\b|\bpainted\b|\bpainting\b|\bordered\b|\blanded\b', re.I)),
    ('other', None)]
GROUPS = [
    ('kit', 'Ended by a kit piece that has a line in Part 1'),
    ('kit0', 'Ended by a kit piece or a painting, with no line in Part 1 found'),
    ('art', 'Ended by art owed, not kit (the writers\' words; the order\'s last list)'),
    ('brandon', 'Ended by Brandon\'s look'),
    ('tool', 'Ended by a tool change'),
    ('unknown', 'UNKNOWN, in the writer\'s own first word'),
    ('other', 'Other, as the writer words it')]
SHORT = {'kit': 'a Part 1 line', 'kit0': 'kit words', 'art': 'art owed', 'brandon': 'Brandon', 'tool': 'tool words', 'unknown': 'UNKNOWN', 'other': ''}


def esc(t): return re.sub(r'\s+', ' ', str(t)).replace('|', '\\|').strip()


def cells(line): return [c.strip().replace('\\|', '|') for c in re.split(r'(?<!\\)\|', line.strip().strip('|'))]


def sections(text):
    """[(heading, first line number, [(line number, line)])] for every `## ` section."""
    out = []; cur = None
    for i, l in enumerate(text.split('\n'), 1):
        if l.startswith('## '):
            cur = (l[3:].strip(), i, []); out.append(cur)
        elif cur is not None: cur[2].append((i, l))
    return out


def tables(lines):
    """[(header cells, [(line number, cells)])] and the lines outside tables."""
    tabs = []; prose = []; cur = None
    for i, l in lines:
        if l.startswith('|'):
            c = cells(l)
            if cur is None: cur = (c, []); tabs.append(cur); continue
            if all(SEP.match(x) for x in c): continue
            cur[1].append((i, c))
        else:
            cur = None
            if l.strip(): prose.append((i, l))
    return tabs, prose


def points(lines):
    """The points of an Open section: a numbered or dashed line with the lines that hang under it; else a paragraph."""
    out = []; cur = None
    for i, l in lines:
        if not l.strip(): cur = None; continue
        if l.startswith('|'):
            c = cells(l)
            if all(SEP.match(x) for x in c): continue
            out.append([i, 'table line', ' | '.join(c)]); cur = None; continue
        m = re.match(r'^(\d+[a-z]?[.)]|[-*]|\*\*\d+[.)]?\*\*) +', l)
        if m: cur = [i, 'point ' + m.group(1).strip('*').rstrip('.)') if m.group(1)[0] not in '-*' or m.group(1).startswith('**') else 'dash', l[m.end():].strip()]; out.append(cur); continue
        if cur is not None and (l[:1] in ' \t' or cur[1] == 'words'): cur[2] += ' ' + l.strip(); continue
        cur = [i, 'words', l.strip()]; out.append(cur)
    return out


class Joiner:
    def __init__(self, rows, match):
        self.state = {r[0]: r[2] for r in rows}; self.name = {r[0]: r[1] for r in rows}
        self.ids = list(self.state)
        self.byname = {}
        for e, n in self.name.items():
            if re.match(r'^[a-z0-9_.]+$', n): self.byname.setdefault(n, e)
        self.bypart = {}
        for e, ms in (match or {}).items():
            for c, _ in ms: self.bypart.setdefault(c, e)

    def join(self, text):
        """[(entry, how)] for the entries a text names by number or by a code-marked name."""
        got = collections.OrderedDict()
        for m in NUM.finditer(text):
            t = m.group(1)
            if t in self.state: got.setdefault(t, 'by number')
            else:
                for e in self.ids:
                    if e.startswith(t) and e[len(t):len(t) + 1].isalpha(): got.setdefault(e, f'by number {t}')
        for c in CODE.findall(text):
            c = c.strip()
            if c in self.byname: got.setdefault(self.byname[c], f'by name `{c}`'); continue
            if c in self.bypart: got.setdefault(self.bypart[c], f'by the part `{c}` in the pictures'); continue
            best = None
            for n, e in self.byname.items():
                if c.startswith(n + '.') and (best is None or len(n) > len(best[0])): best = (n, e)
            if best: got.setdefault(best[1], f'`{c}` begins with the name `{best[0]}`')
        return list(got.items())

    def cell(self, js):
        return '; '.join(f"{e} {'`' + self.name[e] + '`' if re.match(r'^[a-z0-9_.]+$', self.name[e]) else self.name[e]}: {self.state[e]} ({how})" for e, how in js) or '-'


def names_of(text):
    return {c.strip() for c in CODE.findall(text) if not FILEISH.search(c.strip()) and re.search(r'[a-z]', c)}


def place(end, js):
    passed = []
    for g, rx in TESTS:
        if g == 'unknown': ok = end.lstrip('*_ ').startswith('UNKNOWN')
        elif g == 'kit': ok = bool(js)
        elif g == 'other': ok = not passed
        else: ok = bool(rx.search(end))
        if ok: passed.append(g)
    if 'UNKNOWN' in end and 'unknown' not in passed: passed.append('unknown')
    return passed[0], passed[1:]


STOP = set("""painted composed with that from this have none stand stands stood piece pieces shapes shape upright phone phones sideways ipad computer gold dark plain their there which where when until each every both under over into only same about than then them they these those what whose kit's kits owed part parts today line lines screen picture pictures paintings painting code drawn draws draw shows show laid lays library tool rule ruling writer round sheet four three stand-in mine does more made such also still been will here other left right wide high size sizes named name names""".split())


def words_of(text):
    return {w for w in re.findall(r"[a-z][a-z'-]{3,}", re.sub(r'`[^`]*`', ' ', text).lower()) if w not in STOP}


def idtok(i): return re.compile(r'(?<![\w.-])' + re.escape(i) + r'(?![\w-])')


def names_in_layouts(round_dir):
    """name -> {module}: every string value of every layout file of the round, read whole."""
    import json
    got = collections.defaultdict(set); n = 0
    def walk(v, m):
        if isinstance(v, str):
            if len(v) < 60 and re.match(r'^[a-z0-9_.]+$', v): got[v].add(m)
        elif isinstance(v, dict):
            for x in v.values(): walk(x, m)
        elif isinstance(v, list):
            for x in v: walk(x, m)
    for f in glob.glob(os.path.join(round_dir, 'layouts', 't*', '*', '*.json')):
        try: d = json.load(open(f, encoding='utf-8'))
        except (OSError, ValueError): continue
        n += 1; walk(d, f.split('/')[-2])
    return got, n


def build(compose, rows, match, now, used=None, lead_file=None, round_dir=None, round_as=''):
    import parse as dparse
    J = Joiner(rows, match)
    out = os.path.join(compose, 'out')
    rules = sorted(glob.glob(os.path.join(out, '*', 'look', 'RULES.md')))
    S = collections.OrderedDict()  # screen -> data
    for f in rules:
        s = f.split('/')[-3]; t = open(f, encoding='utf-8').read()
        d = dict(si=[], ended=[], prose=[], opens=[], has_si=False, has_open=False, lines=t.count('\n'), mtime=os.path.getmtime(f))
        for head, n, lines in sections(t):
            h = head.lower()
            if h.startswith('stand-ins'):
                d['has_si'] = True
                tabs, prose = tables(lines); d['prose'] += prose
                for hdr, trs in tabs:
                    if 'Ends with' in hdr and 'What stands in' in hdr:
                        for i, c in trs: d['si'].append((i, dict(zip(hdr, c + [''] * (len(hdr) - len(c)))), hdr))
                    else:
                        for i, c in trs: d['ended'].append((i, hdr, c))
            elif h == 'open' or h.startswith('open '):
                d['has_open'] = True; d['opens'] += [(head, p) for p in points(lines)]
        S[s] = d

    # ---- the stand-ins, placed ----
    placed = collections.defaultdict(list); nsi = 0
    for s, d in S.items():
        for i, c, hdr in d['si']:
            end = c.get('Ends with', '')
            js = J.join(end); g, also = place(end, js)
            extra = '; '.join(f"{k}: {esc(v)}" for k, v in c.items() if k not in ('What', 'Where', 'What stands in', 'Ends with', 'Ruling') and v)
            placed[g].append((s, i, c, js, also, extra)); nsi += 1
    L = ['## Part 2. The writers\' stand-ins', '',
         f"Collected at {now} (clock read) from the section `## Stand-ins` and the section `## Open` of `research/round7/compose/look/<screen>/RULES.md`, {len(S)} files. A source is written `<screen> <line>`: the line of that screen's `RULES.md`. Every cell of a writer is copied whole and is STATED by the writer's file; the columns `Part 1's line` and `Its words also pass` are this script's (MEASURED by the word tests below).", '',
         '### How a line is sorted', '',
         'A writer\'s cell `Ends with` is free words, so the sorting is a word test and no judgement. The tests run in this order and the first that fits places the line; the others it passes stand in the last column, and a line that passes two is counted once.', '',
         '1. UNKNOWN: the cell begins with the word UNKNOWN.',
         '2. A kit piece with a line in Part 1: the cell names an entry of Part 1 by its number (1.1 to 3.35, T1 to T13), or in code marks by its name, by a part the pictures list under it, or by a name that begins with the entry\'s name and a full stop. How it was found stands in the cell. A name that only begins with an entry\'s name may be another piece (for example an off state): the writer\'s cell governs.',
         '3. Art owed, not kit: the cell has the words `art owed`, `art order` or `art list`.',
         '4. Brandon\'s look: the cell has the name Brandon.',
         '5. A tool change: the cell has the words `tool change`, `tool`, `library` or `loader`.',
         '6. A kit piece or a painting with no line in Part 1: the cell has one of the words `kit`, `piece`, `painted`, `painting`, `ordered`, `landed`.',
         '7. Other: none of these.', '']
    nfile = [s for s, d in S.items() if not d['has_si']]; notab = [s for s, d in S.items() if d['has_si'] and not d['si']]
    noopen = [s for s, d in S.items() if not d['has_open']]
    L += ['### Counts (MEASURED by this script)', '',
          f"- Screens with a `RULES.md`: {len(S)}. With a section `## Stand-ins`: {len(S) - len(nfile)}" + (f" (without: {', '.join(nfile)})" if nfile else '') + f". With a section `## Open`: {len(S) - len(noopen)}" + (f" (without: {', '.join(noopen)})" if noopen else '') + '.',
          f"- Stand-in lines (lines of a table with the columns `What stands in` and `Ends with`): {nsi}, on {len(S) - len(nfile) - len(notab)} screens. " + '; '.join(f"{t.split(' (')[0].lower()} {len(placed[g])}" for g, t in GROUPS) + '.',
          f"- Screens whose section holds no such table: {len(notab)}" + (f" ({', '.join(notab)}); their section's words stand under `Screens with no stand-in table` below." if notab else '.'),
          f"- Lines of other tables in the same sections (the writers' lists of what the kit switch ended, and the like): {sum(len(d['ended']) for d in S.values())} on {sum(1 for d in S.values() if d['ended'])} screens. They are not stand-ins today by the writers' own headings and are not copied; the cross-check reads them.",
          f"- Lines placed by one test that pass another as well: {sum(1 for g in placed for x in placed[g] if x[4])}.", '']
    for g, title in GROUPS:
        xs = placed[g]
        if g == 'kit': xs = sorted(xs, key=lambda x: (J.ids.index(x[3][0][0]), x[0], x[1]))
        else: xs = sorted(xs, key=lambda x: (x[0], x[1]))
        L += [f"### {title}", '', f"{len(xs)} lines" + (', sorted by the first entry named.' if g == 'kit' else '.'), '']
        if not xs: continue
        L += ['| Source | What | Where | What stands in | Ends with | Ruling | Other cells of the line | Part 1\'s line | Its words also pass |', '|---|---|---|---|---|---|---|---|---|']
        for s, i, c, js, also, extra in xs:
            L.append(f"| {s} {i} | {esc(c.get('What', '') or '-')} | {esc(c.get('Where', '') or '-')} | {esc(c.get('What stands in', ''))} | {esc(c.get('Ends with', ''))} | {esc(c.get('Ruling', '') or '-')} | {extra or '-'} | {J.cell(js)} | {', '.join(SHORT[a] for a in also) or '-'} |")
        L.append('')
    # ---- what the lead holds, beside the writers' files ----
    lead_n = 0; shared_n = 0
    if lead_file and os.path.exists(lead_file):
        lt = open(lead_file, encoding='utf-8').read().strip().split('\n')
        items = [l[2:].strip() for l in lt if l.startswith('- ')]; headw = ' '.join(l.strip() for l in lt if l.strip() and not l.startswith('- '))
        lead_n = len(items)
        L += ['### Held by the lead, in no writer\'s file', '', headw + ' Each is a PROPOSAL or a statement of Project Planner and no ruling of Brandon. The three columns after his words are this script\'s (MEASURED by word test): the entries of Part 1 his line names; for each part he names in code marks, the screens whose pictures list it; and of those, the screens whose `RULES.md` names that part in a stand-in line.', '',
              '| The lead\'s line | Part 1\'s line | Screens whose pictures list the part | Of them, with a stand-in line that names the part |', '|---|---|---|---|']
        if round_dir and os.path.isdir(os.path.join(round_dir, 'layouts')):
            used, nlay = names_in_layouts(round_dir)
            L[-3] = L[-3].replace('the screens whose pictures list it;', f"the modules of the round whose layout files hold the name as a value ({nlay} layout files of `{round_as}/layouts`, read whole);")
            L[-2] = L[-2].replace('Screens whose pictures list the part', 'Modules whose layouts hold the name')
            nowhere_w = ' (in no layout file)'
        else: nowhere_w = ' (in no picture\'s list)'
        named = collections.defaultdict(set)
        for s, d in S.items():
            for i, c, hdr in d['si']:
                for nm in names_of(' | '.join(c.values())): named[nm].add(s)
        for it in items:
            ns = sorted(names_of(it)); a = []; b = []
            for nm in ns:
                scr = sorted((used or {}).get(nm, ())) if used is not None else None
                a.append(f"`{nm}`: " + ('UNKNOWN (no list of parts was handed to this script)' if scr is None else f"{len(scr)}" + (': ' + ', '.join(scr) if scr else nowhere_w)))
                hit = sorted(set(scr or ()) & named.get(nm, set()))
                b.append(f"`{nm}`: {len(hit)}" + (': ' + ', '.join(hit) if hit else ''))
            L.append(f"| {esc(it)} | {J.cell(J.join(it))} | {'; '.join(a) or '-'} | {'; '.join(b) or '-'} |")
        L.append('')
        # ---- lines the list itself carries on the lead's word, so that no writer need list them ----
        sh_file = os.path.join(os.path.dirname(os.path.abspath(lead_file)), 'STANDINS-shared-lines.md')
        if os.path.exists(sh_file):
            st = open(sh_file, encoding='utf-8').read().strip().split('\n')
            sitems = [l[2:].strip() for l in st if l.startswith('- ')]; shead = ' '.join(l.strip() for l in st if l.strip() and not l.startswith('- '))
            shared_n = len(sitems)
            L += ['### Shared lines, carried by this list', '', shead + ' The column `Where` is this script\'s (MEASURED: the modules of the round whose layout files hold the name as a value' + (f', `{round_as}/layouts`' if round_as else '') + '); the column `Part 1\'s line` is the join by name, as above. Such a line stands for every screen it names; the cross-check below does not read it.', '',
                  '| What | Where | What stands in | Ends with | Ruling | Part 1\'s line |', '|---|---|---|---|---|---|']
            for it in sitems:
                c = [x.strip() for x in it.split(' | ')] + [''] * 4; ns = sorted(names_of(c[0])); wh = []
                for nm in ns:
                    scr = sorted((used or {}).get(nm, ())) if used is not None else None
                    wh.append(f"`{nm}`: " + ('UNKNOWN (no list of parts was handed to this script)' if scr is None else f"{len(scr)}" + (': ' + ', '.join(scr) if scr else nowhere_w)))
                L.append(f"| {esc(c[0])} | {'; '.join(wh) or 'UNKNOWN'} | {esc(c[1])} | {esc(c[2])} | {esc(c[3])} | {J.cell(J.join(c[0]))} |")
            L.append('')
    mm = []
    for g in placed:
        for s, i, c, js, also, extra in placed[g]:
            end = c.get('Ends with', '')
            w = re.search(r'not landed|not loaded|has not landed|not yet landed', end)
            lj = [(e, how) for e, how in js if J.state[e].startswith('landed')]
            if w and lj: mm.append((s, i, end, lj, w.group(0)))
    L += ['### Lines that say not landed of a piece Part 1 has as landed', '',
          f"{len(mm)} lines (MEASURED by word test: the cell `Ends with` holds `not landed` or `not loaded`, and an entry of Part 1 that it names has a state that begins `landed`). The writer's words may be older than the record, may speak of another piece than the one the name was joined to, or may mean that the composing tool has not loaded the piece; which, is UNKNOWN to this script. Neither is changed.", '']
    if mm:
        L += ['| Source | Ends with, in the writer\'s words | Part 1\'s line |', '|---|---|---|']
        for s, i, end, lj, w in sorted(mm): L.append(f"| {s} {i} | {esc(end)} | {J.cell(lj)} |")
        L.append('')
    if notab:
        L += ['### Screens with no stand-in table', '', 'The words of the section, whole.', '']
        for s in notab:
            d = S[s]; L.append(f"- {s} {d['prose'][0][0] if d['prose'] else '-'}: " + esc(' '.join(l for _, l in d['prose'])))
        L.append('')

    # ---- the open points ----
    nop = sum(len(d['opens']) for d in S.values())
    L += ['### Open, by screen', '',
          f"{nop} points of {len(S) - len(noopen)} sections `## Open`, whole and in the file's order. They are not sorted by what ends them: an open point has no cell that says it, and to sort it I would have to read a meaning into its prose. The last column is a word test alone: the entries of Part 1 that the point names by number or in code marks, and whether the name Brandon stands in it (a point may name him to say that it is not his).", '',
          '| Source | Kind | The point, in the writer\'s words | Names (MEASURED by word test) |', '|---|---|---|---|']
    nb = 0; nk = 0
    for s, d in S.items():
        for head, (i, kind, text) in d['opens']:
            js = J.join(text); b = 'Brandon' in text; nb += b; nk += bool(js)
            nm = '; '.join(([', '.join(e for e, _ in js)] if js else []) + (['Brandon'] if b else [])) or '-'
            L.append(f"| {s} {i} | {kind} | {esc(text)} | {nm} |")
    L += ['', f"MEASURED: {nk} points name an entry of Part 1; {nb} hold the name Brandon.", '']

    # ---- the cross-check ----
    K = []
    for s, d in S.items():
        f = os.path.join(out, s, 'look', 'DIFF.md')
        if os.path.exists(f):
            recs = dparse.parse(f); idc = collections.Counter(r['id'] for r in recs if r['id'])
            lineno = collections.defaultdict(list)
            for n, l in enumerate(open(f, encoding='utf-8').read().split('\n'), 1):
                m = re.match(r'^(?:- |\| *)?\*{0,2}((?:[A-Z]{1,2}-)?[A-Za-z]{0,2}\d+[a-z]?)\*{0,2}[.:]?[ |]', l)
                if m: lineno[m.group(1)].append((n, re.sub(r'\s+', ' ', l)))
            def line_of(r):  # the line that begins with the id and holds the row's first words; else UNKNOWN (0)
                probe = re.sub(r'\s+', ' ', r['text']).split(' | ')[0][:40]
                for n, l in lineno.get(r['id'], []):
                    if probe in l: return n
                return 0
            for r in recs:
                if r['id'] and 'K' in r['let']:
                    K.append(dict(s=s, file='DIFF.md', id=r['id'], let=r['let'], text=re.sub(r'\s+', ' ', r['text']), head=r['head'], line=line_of(r), same=idc[r['id']], closed=''))
        f = os.path.join(out, s, 'look', 'OPEN.md')
        if os.path.exists(f):
            t = open(f, encoding='utf-8').read(); cl = ''
            for l in t.split('\n'):
                if re.match(r'^\**(Closed|All closed|Every line above)', l): cl = l.strip(); break
            for n, l in enumerate(t.split('\n'), 1):
                if l.startswith('#') or not re.search(r"(?<![A-Za-z0-9`'-])K(?![A-Za-z0-9'`-])", l): continue
                m = re.match(r'^(?:\| *)?(\d+[a-z]?)[.) |]', l)
                if not m: continue
                K.append(dict(s=s, file='OPEN.md', id=m.group(1), let='K', text=re.sub(r'\s+', ' ', l.strip().strip('|')), head='', line=n, same=1, closed=cl))
    cov = []; ended = []; nc = []; shut = []
    for k in K:
        k['struck'] = '~~' in k['text']
        if k['struck'] or k['closed']: shut.append(k); continue
        d = S[k['s']]; kn = names_of(k['text']); kj = {e for e, _ in J.join(k['text'])}
        fword = 'DIFF' if k['file'] == 'DIFF.md' else 'OPEN'
        def hit(text):
            why = []
            if fword in text and idtok(k['id']).search(text) and k['file'] == 'DIFF.md': why.append(f"names `{k['file']}` {k['id']}")
            sh = kn & names_of(text)
            if sh: why.append('the same name in code marks: ' + ', '.join(f'`{x}`' for x in sorted(sh)[:4]))
            se = kj & {e for e, _ in J.join(text)}
            if se: why.append('the same entry of Part 1: ' + ', '.join(sorted(se)))
            return why
        got = None
        for i, c, hdr in d['si']:
            w = hit(' | '.join(c.values()))
            if w: got = ('cov', i, w); break
        if not got:
            for i, hdr, c in d['ended']:
                w = hit(' | '.join(c))
                if w: got = ('ended', i, w); break
        if not got:
            for i, l in d['prose']:
                w = hit(l)
                if w: got = ('ended', i, w); break
        k['near'] = None
        if not got:
            kw = words_of(k['text']); best = None
            for i, c, hdr in d['si']:
                sh = kw & words_of(' | '.join(c.values()))
                if len(sh) >= 2 and (best is None or len(sh) > len(best[1])): best = (i, sh)
            k['near'] = best
        if got and got[0] == 'cov': cov.append((k, got))
        elif got: ended.append((k, got))
        else: nc.append(k)
    nd = sum(1 for s in S if os.path.exists(os.path.join(out, s, 'look', 'DIFF.md'))); no = sum(1 for s in S if os.path.exists(os.path.join(out, s, 'look', 'OPEN.md')))
    kd = sum(1 for k in K if k['file'] == 'DIFF.md'); ko = len(K) - kd
    nstr = sum(1 for k in shut if k['struck']); ncl = len(shut) - nstr
    near = [k for k in nc if k['near']]
    L += ['### Not covered', '',
          f"The cross-check, MEASURED by word tests alone. Read: {nd} files `DIFF.md` and {no} files `OPEN.md` beside the `RULES.md` files. A K row is a line with its own id whose letters hold K (the kit lacks the piece), as the file writes the letter on the line: {kd} in the `DIFF.md` files, {ko} in the `OPEN.md` files, {len(K)} together.", '',
          'Still open: the files have no one word for it. Two marks of the writers are read as an ending and such a row is tested no further: the row is struck through (`~~`) on its line, or its `OPEN.md` holds a closing line (a line that begins `Closed`, `All closed` or `Every line above`). Every other K row is taken as open, also one that a later section of its file may have ended in words (UNKNOWN to this script; the number of lines with the same id in the file is given).', '',
          'Covered: a stand-in line of the same screen names the row (the word `DIFF` and the row\'s id), or holds a name in code marks that the row holds (names of files left out), or names the same entry of Part 1. The same tests on the rest of the screen\'s section `## Stand-ins` (its other tables and its prose) give `named elsewhere in the section`. A row that none of these reaches is listed here for its writer to settle. The test is narrow: a row that names no part in code marks can be covered in plain words and still stand here, so the list shows for each row the stand-in line of its screen that shares the most words with it (two or more words of four letters or more, common words left out). That line is a pointer for the writer and no finding.', '',
          f"- Ended by the writer\'s own mark: {len(shut)} ({nstr} struck through, {ncl} in an `OPEN.md` with a closing line).",
          f"- Covered by a stand-in line: {len(cov)}.", f"- Named elsewhere in the section `## Stand-ins` (the writers\' lists of what ended, or its prose): {len(ended)}.",
          f"- Not covered: {len(nc)}. Of them {len(near)} have a stand-in line on their screen that shares words, {len(nc) - len(near)} have none; {sum(1 for k in nc if k['same'] > 1)} have more lines of the same id in their file.", '']
    byscr = collections.Counter(k['s'] for k in nc)
    L += ['By screen: ' + ', '.join(f"{s} {n}" for s, n in sorted(byscr.items())) + '.', '',
          '| Screen | File, id, line | Letters | The row, in the writer\'s words | Lines with this id in the file | The stand-in line that shares the most words (a pointer) |', '|---|---|---|---|---|---|']
    for k in sorted(nc, key=lambda k: (k['s'], k['file'], k['line'])):
        nr = f"line {k['near'][0]}: {', '.join(sorted(k['near'][1])[:6])}" if k['near'] else 'none'
        L.append(f"| {k['s']} | `{k['file']}` {k['id']}, line {k['line'] or 'UNKNOWN'} | {k['let']} | {esc(k['text'])} | {k['same']} | {nr} |")
    L += ['', '### K rows ended by the writer\'s own mark', '',
          '; '.join(f"{s}: " + ', '.join(f"`{k['file']}` {k['id']}" + (' (struck)' if k['struck'] else ' (closing line)') for k in shut if k['s'] == s) for s in sorted({k['s'] for k in shut})) + '.' if shut else 'None.', '']
    for s in sorted({k['s'] for k in shut if k['closed']}):
        L.append(f"- {s}, the closing line of its `OPEN.md`: " + esc(next(k['closed'] for k in shut if k['s'] == s and k['closed'])))
    L += ['', '### K rows that a line reaches', '', 'For the check of the list above. The stand-in line is the line of the screen\'s `RULES.md`.', '',
          '| Screen | File, id | Reached by | How |', '|---|---|---|---|']
    for k, (kind, i, w) in sorted(cov + ended, key=lambda x: (x[0]['s'], x[0]['file'], x[0]['line'])):
        L.append(f"| {k['s']} | `{k['file']}` {k['id']} | {'stand-in line' if kind == 'cov' else 'elsewhere in the section, line'} {i} | {esc('; '.join(w))} |")
    L.append('')
    stats = dict(screens=len(S), lead_lines=lead_n, shared_lines=shared_n, says_not_landed_part1_landed=len(mm), K_line_unknown=sum(1 for k in K if not k['line']), standins=nsi, groups={g: len(placed[g]) for g, _ in GROUPS}, no_table=notab, open_points=nop, K=len(K), K_diff=kd, K_open=ko, covered=len(cov), elsewhere=len(ended), not_covered=len(nc), nc_with_pointer=len(near), ended_by_mark=len(shut), nc_by_screen=dict(byscr))
    return L, stats
