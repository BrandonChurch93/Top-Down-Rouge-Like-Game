#!/usr/bin/env python3
"""Checks both forms of rows LR487 and LR488 (P2C-132, row LR514) against the ruling file they were
written from (lead/g2/RULINGS-G2.md, whole, so that the later rulings named in the notes are read too).

1. A row of rows.md that ends "Whole in game-plan/rulings/LR<n>.md." is a summary row. Its file,
   rulings/LR<n>.md, is read back into one row (the title is the Point cell; the paragraphs under
   "## Ruling" and "## Why", joined with one space, are the two cells) and that row is checked as the
   row was: every check of the first pass.
2. The file's form: the first line, the one sentence, the two heads, no line break inside a paragraph,
   and, where parts/ is beside this script, letter for letter the row as its writer built it.
3. The summary row: four cells, the same Point cell as the file's title, a Ruling cell of at most
   1,500 characters that names every part (1) to (N) of the file in the file's order and ends with the
   pointer, a Why cell that opens as a Why cell does and ends with the same pointer; every name in
   backticks, every number, every row number and every ruling's name in it stands in the file.
4. A row that is not a summary is checked whole and may not be over 12,000 characters.
5. notes.json (the notes for old rows): the fields, the note's form, and that the words called old
   stand in the old row wherever that row can be read on this machine.
Python 3 standard library only. Exit 0 only if every check holds. Prints each miss with the row's number."""
import json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
R7 = os.path.dirname(os.path.dirname(HERE))     # .../dk_decisions/round7
LEAD = os.path.join(R7, 'lead')
PLAN = '/tmp/plan_stage1/v0'                    # read only
COMPOSE = '/home/user/workspace/dk_compose'
WANT = [487, 488]
GIVEN = ['g2/RULINGS-G2.md']
MAP = os.path.join(LEAD, 'integrate3', 'P2C-MAP.tsv')
LIMIT = 12000
BRANDON_NOV28 = "that way we can go ahead and have all those defined and our agent isn't just guessing"
plan_md = ''
for _pp in ('/tmp/plan_stage1/work/PLAN.md', '/tmp/plan_stage1/v0/PLAN.md'):   # read only
    if os.path.exists(_pp):
        plan_md = open(_pp, encoding='utf-8').read()
        break
SUMMARY_MAX = 1500
OPEN = 'STATED by Project Planner in the G2 rulings, Nov 30, 2026, '
UNKNOWN_LINE = 'Vampire Survivors and Survivor.io: UNKNOWN, not looked for.'
END = 'PROPOSAL of Project Planner.'
BANNED = re.compile(r'scrap(e|es|ed|ing|er)\b|crawl', re.I)
LINK = re.compile(r'\[([^\]]+)\]\((https?://[^\s]+?)\)(?=[\s.,;:)]|$)')

def norm(s):
    return re.sub(r'\s+', ' ', s)

corpus_raw = ''
for g in GIVEN:
    corpus_raw += open(os.path.join(LEAD, g), encoding='utf-8').read() + '\n'
corpus = norm(corpus_raw)
p2c_row = {}
for ln in open(MAP, encoding='utf-8').read().split('\n')[1:]:
    c = ln.split('\t')
    if len(c) >= 4:
        p2c_row[c[0]] = [c[2]] + c[3].split()

misses = []
def miss(n, what):
    misses.append('LR%s: %s' % (n, what))

def check_whole(n, line, form):
    """Every check of a row written whole. form is 'row' or 'file'."""
    if not line.endswith(' |'):
        miss(n, 'line does not end " |"')
    parts = line.split('|')
    if len(parts) != 6 or parts[0] != '' or parts[5] != '':
        miss(n, 'splitting on | gives %d cells, not 4' % (len(parts) - 2)); return
    no, point, ruling, why = [c.strip() for c in parts[1:5]]
    for name, cell in (('Point', point), ('Ruling', ruling), ('Why', why)):
        if not cell:
            miss(n, name + ' cell is empty')
    if not why.endswith(END):
        miss(n, 'Why does not end "%s"' % END)
    links = LINK.findall(why) + LINK.findall(ruling) + LINK.findall(point)
    names_game = re.search(r'Vampire Survivors|Survivor\.io', why)
    if not (LINK.search(why) or UNKNOWN_LINE in why or names_game):
        miss(n, 'Why has no link, no UNKNOWN line and names neither game')
    if '\u2014' in line or '\u2013' in line:
        miss(n, 'an em dash or en dash')
    b = BANNED.search(line)
    if b:
        miss(n, 'banned word: ' + b.group(0))
    # links: address letter for letter in the ruling files; words are a name
    for text, url in links:
        if url not in corpus_raw:
            miss(n, 'link address not in the ruling files: ' + url)
        if text.strip().lower() in ('source', 'link', 'here') or text.startswith('http'):
            miss(n, 'link words are not a name: ' + text)
    bare = re.sub(r'\]\(https?://[^\s]+?\)(?=[\s.,;:)]|$)', ']', line)
    for u in re.findall(r'https?://\S+', bare):
        miss(n, 'bare address: ' + u)
    # numbers with a unit, and bare decimals, in the Ruling cell (the Why cell is read too, as a note)
    def numbers(cell):
        out = set()
        for mm in re.finditer(r'(?<![\w.#-])(\d[\d,]*(?:\.\d+)?)\s?(L\*|L|s|px|pt|%|degrees?)(?![\w])', cell):
            out.add((mm.group(1), mm.group(2)))
        for mm in re.finditer(r'(?<![\w.#/-])(\d+\.\d+)(?![\w]|\.\d)', cell):
            out.add((mm.group(1), ''))
        return out
    def stands(num, unit):
        if unit == '':
            return re.search(r'(?<![\d.])' + re.escape(num) + r'(?![\d])', corpus) is not None
        u = re.escape(unit)
        if unit.startswith('degree'):
            u = r'degrees?'
        if re.search(r'(?<![\d.])' + re.escape(num) + r'\s?' + u + r'(?![A-Za-z])', corpus):
            return True
        # a unit shared by a range or a list: "0.36 to 0.43", "17 to 18 L*", "640 x 340"
        return re.search(r'(?<![\d.])' + re.escape(num) + r'(?:,| to| and| or| x| by|/)[^.;]{0,40}?\d\s?' + u + r'(?![A-Za-z])', corpus) is not None
    for num, unit in sorted(numbers(ruling)):
        if not stands(num, unit):
            miss(n, 'Ruling cell: number not in the ruling files: %s %s' % (num, unit))
    for num, unit in sorted(numbers(why)):
        if not stands(num, unit):
            miss(n, 'Why cell: number not in the ruling files: %s %s' % (num, unit))
    # times: only times read in the files
    for t in sorted(set(re.findall(r'\d{1,2}:\d\d [AP]M', line))):
        if t not in corpus:
            miss(n, 'time not in the ruling files: ' + t)
    # words inside double quotation marks stand letter for letter in the ruling files
    for q in re.findall(r'"([^"]+)"', line):
        if q == BRANDON_NOV28 and q in plan_md:
            continue        # P2C-174 (l): his words whole, as PLAN.md has them, not the ruling file's elided form
        if norm(q) not in corpus:
            miss(n, 'quoted words not in the ruling files: "%s"' % q[:70])
    # names in backticks without a slash (settings, text keys, words on screen) stand in the ruling files
    for bt in re.findall(r'`([^`]+)`', line):
        if '/' in bt and re.search(r'\.(md|py|json|jpg|png|tsv|csv|js)$|/$', bt):
            path = bt
            if path.startswith('research/round7/lead/'):
                local = os.path.join(LEAD, path[len('research/round7/lead/'):])
                ok = os.path.exists(local)
            elif path.startswith('research/round7/reports/'):
                local = os.path.join(R7, path[len('research/round7/reports/'):])
                ok = os.path.exists(local)
            elif path.startswith('research/round7/compose/look/'):
                rest = path[len('research/round7/compose/look/'):]
                screen, _, name = rest.partition('/')
                ok = os.path.exists(os.path.join(COMPOSE, 'out', screen, 'look', name))
            elif path.startswith('research/round7/compose/'):
                local = os.path.join(COMPOSE, path[len('research/round7/compose/'):])
                ok = os.path.exists(local)
            elif re.match(r'(game-plan|references|prompts|research)/', path):
                ok = os.path.exists(os.path.join(PLAN, path.rstrip('/')))
            else:
                ok = None   # a short file name, given as the ruling gives it
                if norm(bt) not in corpus:
                    miss(n, 'file name in backticks not in the ruling files: ' + bt)
            if ok is False:
                notes.append('LR%s: cited file not found on this machine: %s' % (n, path))
        else:
            if norm(bt) not in corpus:
                miss(n, 'name in backticks not in the ruling files: ' + bt)
    # the machine's own paths never stand in a row
    if '/home/user' in line or '/tmp/' in line:
        miss(n, 'a path on this machine')
    # the Why cell's opening, as ROWS-TASK-2.md gives it
    if not why.startswith(OPEN):
        miss(n, 'Why does not open "%s"' % OPEN)
    if '`research/round7/lead/g2/RULINGS-G2.md`' not in why[:400]:
        miss(n, 'Why does not name the ruling file in its opening')
    # the lead's voice: no I, my, me, we, our outside quotation marks
    outside = re.sub(r'"[^"]*"', '""', line).replace('Section I,', 'Section 9,')
    for mm in re.finditer(r"\b(I|my|My|me|mine|we|We|our|Our|ours|Ours)\b", outside):
        miss(n, 'first person outside a quotation: ...%s...' % outside[max(0, mm.start()-30):mm.end()+20])
    # the Ruling cell ends with its "(Changed by ...)" note or notes
    depth, start = 0, None
    for k in range(len(ruling) - 1, -1, -1):
        if ruling[k] == ')':
            depth += 1
        elif ruling[k] == '(':
            depth -= 1
            if depth == 0:
                start = k
                break
    if not ruling.endswith(')') or start is None or not ruling[start:].startswith('(Changed by '):
        miss(n, 'Ruling cell does not end with a "(Changed by ...)" note')
    # every "LR<n> (P2C-<k> ...)" pair stands in the lead's map
    for mm in re.finditer(r'(LR\d+) \(((?:P2C-\d+[^()]*(?:\([a-z0-9]+\))?[^()]*)+)\)', line):
        row = mm.group(1)
        for k in re.findall(r'P2C-\d+', mm.group(2)):
            if k not in p2c_row:
                miss(n, 'not in the map: ' + k)
            elif row not in p2c_row[k]:
                miss(n, 'the map gives %s to %s, the row says %s' % (k, p2c_row[k], row))
    # Brandon's two sentences, as the ruling file quotes them (LR487)
    if n == '487':
        for q in ('Brandon, Nov 27, 2026: "we have to get reference photos on the visuals before we approve them and that means the UI, the landscapes, the enemies, the cosmetics, the mounts, the weapons."',
                  ):
            if q not in line or q not in corpus:
                miss(n, 'Brandon\'s words are not as the ruling file has them: ' + q[:50])
        # the lead's mend of 3:50 PM MT, Dec 1 (P2C-174 (l)): no words left out inside his marks,
        # letter for letter as PLAN.md has them, the stop outside the marks
        q = 'Brandon, Nov 28, 2026: "%s".' % BRANDON_NOV28
        if q not in line:
            miss(n, 'Brandon\'s words of Nov 28 are not whole, with the stop outside the marks')
        if BRANDON_NOV28 not in plan_md:
            miss(n, 'Brandon\'s words of Nov 28 are not in PLAN.md as the row has them (or PLAN.md is not on this machine)')
        if '\u2026' in line or 'that way... ' in line:
            miss(n, 'an elided quotation still stands')


got, notes = [], []

def digits(s):
    """Number tokens of a text: 12, 0.72, 9,999."""
    return set(re.findall(r'(?<![\w.])\d[\d,]*(?:\.\d+)?(?![\w])', s))

def read_file_form(n):
    """rulings/LR<n>.md back into (title, ruling paragraphs, why paragraphs), with the form checked."""
    path = os.path.join(HERE, 'rulings', 'LR%s.md' % n)
    if not os.path.exists(path):
        miss(n, 'the summary row points at rulings/LR%s.md and the file is not there' % n)
        return None
    text = open(path, encoding='utf-8').read()
    if '|' in text:
        miss(n, 'file: a | stands in it; the row it is written from could hold none')
    L = text.split('\n')
    first = L[0]
    m = re.match(r'# LR%s\. (.+)$' % n, first)
    if not m:
        miss(n, 'file: the first line is not "# LR%s. <the row\'s title>"' % n)
        return None
    title = m.group(1).strip()
    paras, cur = [], []
    for l in L[1:]:
        if l.strip() == '':
            if cur:
                paras.append(cur); cur = []
        else:
            cur.append(l)
    if cur:
        paras.append(cur)
    for p in paras:
        if len(p) != 1:
            miss(n, 'file: a paragraph on %d lines (a point is one line, a blank line between two): %s' % (len(p), p[0][:50]))
    paras = [' '.join(p) for p in paras]
    if len(paras) < 5:
        miss(n, 'file: fewer than five paragraphs'); return None
    sentence = paras[0]
    if not (('LR%s' % n) in sentence and 'on its own lines' in sentence and 'nothing in it is reworded' in sentence
            and sentence.count('.') - sentence.count('.md') == 1):
        miss(n, 'file: the line under the title is not the one sentence (this row, on its own lines, nothing reworded)')
    heads = [(i, p) for i, p in enumerate(paras) if p.startswith('#')]
    if [p for i, p in heads] != ['## Ruling', '## Why'] or heads[0][0] != 1:
        miss(n, 'file: wanted "## Ruling" straight after the sentence, then "## Why", and no other head; found %s' % [p for i, p in heads])
        return None
    ruling = paras[2:heads[1][0]]
    why = paras[heads[1][0] + 1:]
    if not ruling or not why:
        miss(n, 'file: an empty part'); return None
    for p in ruling + why:
        if p != p.strip() or '  ' in p:
            miss(n, 'file: spare spaces in a paragraph: ' + p[:50])
    return title, ruling, why

def source_cells(n):
    """The row as its writer built it, from parts/ (None where parts/ is not beside the script)."""
    p = os.path.join(HERE, 'parts', 'LR%s.md' % n)
    if not os.path.exists(p):
        return None
    lines = [l.strip() for l in open(p, encoding='utf-8').read().split('\n') if l.strip()]
    whole = ' '.join(lines)
    c = whole.split('|')
    if len(c) != 6:
        return None
    return [x.strip() for x in c[2:5]]

def check_summary(n, line, title, f_ruling, f_why):
    c = line.split('|')
    if len(c) != 6 or c[0] != '' or c[5] != '' or not line.endswith(' |'):
        miss(n, 'summary row: not four cells'); return
    point, ruling, why = [x.strip() for x in c[2:5]]
    pointer = 'Whole in game-plan/rulings/LR%s.md.' % n
    file_text = ' '.join([title] + f_ruling + f_why)
    if point != title:
        miss(n, 'summary row: the Point cell is not the file\'s title')
    if len(ruling) > SUMMARY_MAX:
        miss(n, 'summary row: the Ruling cell is %d characters, over %d' % (len(ruling), SUMMARY_MAX))
    if not ruling.endswith(pointer):
        miss(n, 'summary row: the Ruling cell does not end "%s"' % pointer)
    if not why.endswith(pointer):
        miss(n, 'summary row: the Why cell does not end "%s"' % pointer)
    if not why.startswith(OPEN):
        miss(n, 'summary row: the Why cell does not open "%s"' % OPEN)
    if END not in why:
        miss(n, 'summary row: the Why cell does not say "%s"' % END)
    # whose ruling, the files it stands in, its times: the opening is the file's own opening
    k = why.find('). ')
    if k < 0 or not f_why[0].startswith(why[:k + 1]):
        miss(n, 'summary row: the Why cell\'s opening (to the close of its bracket) is not the opening of the file\'s Why')
    # every part of the file, in the file's order
    f_parts = [int(m.group(1)) for p in f_ruling for m in [re.match(r'\((\d+)\) ', p)] if m]
    if f_parts != list(range(1, len(f_parts) + 1)) or not f_parts:
        miss(n, 'file: the parts are not numbered (1) to (N) in order: %s' % f_parts)
    pos, last = [], -1
    for k2 in f_parts:
        j = ruling.find('(%d) ' % k2)
        if j < 0:
            miss(n, 'summary row: part (%d) of the file is not named' % k2)
        elif j < last:
            miss(n, 'summary row: part (%d) is named out of the file\'s order' % k2)
        last = max(last, j)
    for mm in re.finditer(r'\((\d+)\) [A-Z]', ruling):
        if int(mm.group(1)) not in f_parts:
            miss(n, 'summary row: names a part (%s) the file does not have' % mm.group(1))
    # the head words of each part, as the file has them, where the summary gives a head
    for p in f_ruling:
        m = re.match(r'\((\d+)\) (Section [A-J], [^.(]+?)\.', p)
        if m and ('(%s) %s' % (m.group(1), m.group(2))) not in ruling:
            miss(n, 'summary row: part (%s) is not named by its head "%s"' % (m.group(1), m.group(2)))
    # names, numbers, row numbers, rulings' names
    for cell_name, cell in (('Ruling', ruling), ('Why', why)):
        bare = cell.replace(pointer, '')
        for bt in re.findall(r'`([^`]+)`', bare):
            if ('`%s`' % bt) not in file_text:
                miss(n, 'summary row, %s cell: name not in the file: `%s`' % (cell_name, bt))
        for d in sorted(digits(bare) - digits(file_text)):
            miss(n, 'summary row, %s cell: number not in the file: %s' % (cell_name, d))
        for mm in re.finditer(r'(\d[\d,]*(?:\.\d+)?)\s?(pt|px|%)(?![\w])', bare):
            if not re.search(r'(?<![\d.])' + re.escape(mm.group(1)) + r'\s?' + re.escape(mm.group(2)) + r'(?![A-Za-z])', file_text):
                miss(n, 'summary row, %s cell: number with its unit not in the file: %s %s' % (cell_name, mm.group(1), mm.group(2)))
        for name in sorted(set(re.findall(r'\bLR-?K?\d+\b|\bP2C-\d+\b|\bG2R-\d+[a-z]?\b|\bP2-\d+\b', bare))):
            if not re.search(r'(?<![\w-])' + re.escape(name) + r'(?![\w])', file_text):
                miss(n, 'summary row, %s cell: row or ruling not named in the file: %s' % (cell_name, name))
        for t in sorted(set(re.findall(r'\d{1,2}:\d\d [AP]M', bare))):
            if t not in file_text:
                miss(n, 'summary row, %s cell: time not in the file: %s' % (cell_name, t))
        for w in re.findall(r'\b(?:one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty) [a-z]+', bare):
            if w not in file_text:
                miss(n, 'summary row, %s cell: a count in words not in the file: %s' % (cell_name, w))
    if '\u2014' in line or '\u2013' in line:
        miss(n, 'summary row: an em dash or en dash')
    if BANNED.search(line):
        miss(n, 'summary row: banned word')
    if '/home/user' in line or '/tmp/' in line:
        miss(n, 'summary row: a path on this machine')
    outside = re.sub(r'"[^"]*"', '""', line).replace('Section I,', 'Section 9,')
    if re.search(r"\b(I|my|My|me|mine|we|We|our|Our)\b", outside):
        miss(n, 'summary row: first person')

lines = open(os.path.join(HERE, 'rows.md'), encoding='utf-8').read().split('\n')
if lines and lines[-1] == '':
    lines = lines[:-1]
forms = []
for line in lines:
    m = re.match(r'\| LR(\d+) \|', line)
    n = m.group(1) if m else '?'
    if not m:
        miss(n, 'line does not start "| LR<n> |": ' + line[:60]); continue
    got.append(int(n))
    c = line.split('|')
    is_summary = len(c) == 6 and c[3].strip().endswith('Whole in game-plan/rulings/LR%s.md.' % n)
    if is_summary:
        f = read_file_form(n)
        if f is None:
            continue
        title, f_ruling, f_why = f
        whole = '| LR%s | %s | %s | %s |' % (n, title, ' '.join(f_ruling), ' '.join(f_why))
        if len(whole) <= LIMIT:
            miss(n, 'the row is %d characters whole, not over %d: it is a row, not a file' % (len(whole), LIMIT))
        check_whole(n, whole, 'file')
        check_summary(n, line, title, f_ruling, f_why)
        src = source_cells(n)
        if src is None:
            notes.append('LR%s: parts/ is not beside the script; the file is not compared with the writer\'s source' % n)
        elif src != [title, ' '.join(f_ruling), ' '.join(f_why)]:
            for name, a, b in zip(('Point', 'Ruling', 'Why'), src, [title, ' '.join(f_ruling), ' '.join(f_why)]):
                if a != b:
                    k = next((i for i in range(min(len(a), len(b))) if a[i] != b[i]), min(len(a), len(b)))
                    miss(n, 'file: its %s differs from the row as built, at letter %d: ...%s...' % (name, k, b[max(0, k - 30):k + 30]))
        forms.append('LR%s: file, %d characters whole in %d paragraphs; table row %d characters, summary %d'
                     % (n, len(whole), len(f_ruling) + len(f_why), len(line), len(c[3].strip())))
    else:
        if len(line) > LIMIT:
            miss(n, 'the row is %d characters, over %d, and is not written as a file with a summary' % (len(line), LIMIT))
        if os.path.exists(os.path.join(HERE, 'rulings', 'LR%s.md' % n)):
            miss(n, 'a file rulings/LR%s.md stands beside a row that is written whole' % n)
        check_whole(n, line, 'row')
        src = source_cells(n)
        if src is not None and ('| LR%s | %s |' % (n, ' | '.join(src))) != line:
            miss(n, 'row: differs from the row as built in parts/')
        forms.append('LR%s: row, %d characters' % (n, len(line)))

if got != WANT:
    miss('-', 'row numbers are %s, wanted %s' % (got, WANT))
for f in sorted(os.listdir(os.path.join(HERE, 'rulings'))) if os.path.isdir(os.path.join(HERE, 'rulings')) else []:
    m = re.match(r'LR(\d+)\.md$', f)
    if not m or int(m.group(1)) not in got:
        miss('-', 'a file in rulings/ that no row points at: ' + f)

# the lines the rows name in the ruling files still hold what the rows say
def line_of(rel, k):
    L = open(os.path.join(LEAD, rel), encoding='utf-8').read().split('\n')
    return L[k - 1] if 0 < k <= len(L) else ''
for rel, k, start in (('g2/RULINGS-G2.md', 161, '## G2R-13, Part 1.'), ('g2/RULINGS-G2.md', 289, '### G2R-13 Part 1, corrections ('),
                      ('g2/RULINGS-G2.md', 305, '### G2R-13 Part 1, corrections, second list'), ('g2/RULINGS-G2.md', 329, '## G2R-13a.'),
                      ('g2/RULINGS-G2.md', 366, '### G2R-13 Part 1, corrections, third list'), ('g2/RULINGS-G2.md', 398, '### G2R-13 Part 1, corrections, fourth list'),
                      ('g2/RULINGS-G2.md', 440, '## G2R-13, Part 2'), ('g2/RULINGS-G2.md', 1736, 'P2C-134 ('),
                      ('g2/RULINGS-G2.md', 1741, '- (e) '), ('g2/RULINGS-G2.md', 1778, '- (c) LR487 takes'), ('g2/part2/PART2-CORRECTIONS-2.md', 865, '- (c) LR487 takes'), ('g2/RULINGS-G2.md', 185, '| role |'), ('g2/RULINGS-G2.md', 1896, 'P2C-144 ('), ('g2/RULINGS-G2.md', 1912, '- (p) '), ('g2/RULINGS-G2.md', 2048, 'P2C-168 ('), ('g2/RULINGS-G2.md', 2054, '- (f) '), ('g2/part2/PART2-CORRECTIONS-2.md', 983, 'P2C-144 ('), ('g2/part2/PART2-CORRECTIONS-2.md', 999, '- (p) '), ('g2/part2/PART2-CORRECTIONS-2.md', 1135, 'P2C-168 ('), ('g2/part2/PART2-CORRECTIONS-2.md', 1141, '- (f) '), ('g2/RULINGS-G2.md', 200, '| `number_l` |'), ('g2/part2/PART2-CORRECTIONS-2.md', 823, 'P2C-134 ('),
                      ('g2/part2/PART2-CORRECTIONS-2.md', 828, '- (e) ')):
    if not line_of(rel, k).startswith(start):
        miss('-', 'line %d of %s no longer starts "%s"' % (k, rel, start))

# table 7 whole (P2C-139 (c)): every row of the type table, lines 187 to 200 of the ruling file,
# stands in point 7 of rulings/LR487.md with its role, what it is and its four cells in the table's order
_f487 = os.path.join(HERE, 'rulings', 'LR487.md')
if os.path.exists(_f487):
    _p7 = [l for l in open(_f487, encoding='utf-8').read().split('\n') if l.startswith('Point 7. ')]
    if len(_p7) != 1:
        miss(487, 'file: point 7 is not one paragraph')
    else:
        _at, _roles = 0, 0
        for k in range(187, 201):
            cc = [x.strip() for x in line_of('g2/RULINGS-G2.md', k).strip().strip('|').split('|')]
            if len(cc) != 6:
                miss(487, 'table 7: line %d of the ruling file is not a row of six cells' % k)
                continue
            _roles += 1
            what = cc[1].replace(' (price, count, time)', ': price, count, time')
            want = '%s (%s) %s' % (cc[0], what, ', '.join(cc[2:]))
            j = _p7[0].find(want, _at)
            if j < 0:
                miss(487, 'table 7: not whole or out of order in point 7: ' + want)
            else:
                _at = j + len(want)
        if _roles != 14:
            miss(487, 'table 7: %d roles read from the ruling file, not fourteen' % _roles)
        print('table 7 in point 7 of the file: %d roles read against lines 187 to 200' % _roles)

# the rulings laid in after the rows closed (ROWS-LATE-TASK.md): every ruling after P2C-139 that the
# map gives to a row of this writer, under row or under also, is named in that row with its first row,
# its whole text is read from integrate3/rulings_out/, and the words below stand in both.
# A later ruling is one more entry of LATE. REFUSED holds every sentence a later ruling replaced.
LATE = {
    144: (487, ['the focus glow and the ring are drawn on a locked tile as on any tile',
                'add steps to the order of what gives way',
                'on the iPad at 100% and on the computer at 100% and 125%, and nowhere else']),
    168: (487, ['in a square whose side is half the plate\'s height',
                'never drawn larger at 125% or 150% than the same head is laid at 100% on that shape',
                'never above the role\'s size',
                'The tick badge stands on the iron face'.lower(),
                'the square that was asked',
                'stands close under the word']),
    173: (487, ['a floor, not a cap']),
}
# a late ruling that is laid in as a bracket the lead worded, inside the note of its first row:
# the row need not name it "<first row> (P2C-n"; the bracket must stand in a note that opens with that row
BRACKET = {173: ('(a floor, not a cap: P2C-173)', '(Changed by LR500 (P2C-111 (g)):')}
REFUSED = {487: [], 488: []}      # no sentence of either row was replaced by P2C-140 to P2C-173
_rows_text = {}
for _n in WANT:
    _s = source_cells(str(_n))
    _rows_text[_n] = ' '.join(_s) if _s else ''
_map = os.path.join(LEAD, 'integrate3', 'P2C-MAP.tsv')
_late_seen = 0
for _l in open(_map, encoding='utf-8').read().split('\n'):
    _c = _l.split('\t')
    _m = re.match(r'P2C-(\d+)$', _c[0]) if _c else None
    if not _m or int(_m.group(1)) < 140 or len(_c) < 4:
        continue
    _k = int(_m.group(1))
    _mine = [n for n in WANT if ('LR%d' % n) in (_c[2].split() + _c[3].split())]
    for n in _mine:
        _late_seen += 1
        _first = _c[2].split()[0]
        if _k in BRACKET:
            _b, _o = BRACKET[_k]
            _i = _rows_text[n].find(_o)
            _j = _rows_text[n].find(_b)
            if _rows_text[n].count(_b) != 1 or _i < 0 or not (_i < _j < _rows_text[n].find('.)', _i)):
                miss(n, 'P2C-%d: the bracket %s does not stand once, inside the note that opens %s' % (_k, _b, _o))
            if not _o.startswith('(Changed by ' + _first + ' '):
                miss(n, 'P2C-%d: the note the bracket stands in is not the first row\'s, %s' % (_k, _first))
        elif not re.search(re.escape(_first) + r' \(P2C-%d\b' % _k, _rows_text[n]):
            miss(n, 'the map gives P2C-%d to this row; the row does not name it as %s (P2C-%d' % (_k, _first, _k))
        if _k not in LATE or LATE[_k][0] != n:
            miss(n, 'P2C-%d is not an entry of LATE in rows_check.py' % _k)
            continue
        _src = os.path.join(LEAD, 'integrate3', 'rulings_out', 'P2C-%d.md' % _k)
        if not os.path.exists(_src):
            miss(n, 'no integrate3/rulings_out/P2C-%d.md' % _k)
            continue
        _st = norm(open(_src, encoding='utf-8').read()).lower()
        for _w in LATE[_k][1]:
            if norm(_w).lower() not in _st:
                miss(n, 'P2C-%d: words not in the ruling: %s' % (_k, _w))
            if norm(_w).lower() not in norm(_rows_text[n]).lower():
                miss(n, 'P2C-%d: words of the ruling not in the row: %s' % (_k, _w))
for _k, (_n, _w) in LATE.items():
    if not any(l.startswith('P2C-%d\t' % _k) and ('LR%d' % _n) in l for l in open(_map, encoding='utf-8').read().split('\n')):
        miss(_n, 'LATE names P2C-%d, which the map does not give to this row' % _k)
for _n, _olds in REFUSED.items():
    for _o in _olds:
        if _o in _rows_text.get(_n, ''):
            miss(_n, 'a replaced sentence still stands: ' + _o[:70])
print('late rulings laid in (after P2C-139): %d, of the map\'s lines for these rows' % _late_seen)

# notes.json, the notes for old rows
NOTES = os.path.join(HERE, 'notes.json')
n_notes = 0
if os.path.exists(NOTES):
    all_whole = ''
    for nn in WANT:
        s = source_cells(str(nn))
        if s:
            all_whole += ' '.join(s) + ' '
    old_rows = {}
    for path in (os.path.join(PLAN, 'game-plan', 'LEAD-RULINGS.md'),) + tuple(
            os.path.join(R7, w, 'rows.md') for w in ('run_rows_writer', 'menu_rows_writer', 'board_rows_writer', 'marks_kit_rows_writer', 'part8_rows_writer')):
        if os.path.exists(path):
            for l in open(path, encoding='utf-8').read().split('\n'):
                mm = re.match(r'\| (LR\d+) \|', l)
                if mm and len(l.split('|')) == 6:
                    old_rows.setdefault(mm.group(1), l)
    data = json.load(open(NOTES, encoding='utf-8'))
    seen = set()
    for e in data:
        n_notes += 1
        r = e.get('row', '?')
        tag = 'note for ' + r
        for k in ('row', 'by', 'where', 'note', 'old', 'from'):
            if k not in e:
                miss('-', '%s: no field "%s"' % (tag, k))
        note = e.get('note', '')
        mr = re.match(r'LR(\d+)$', r)
        if not mr or not (95 <= int(mr.group(1)) <= 477):
            miss('-', '%s: the row is not one of LR95 to LR477' % tag)
        if e.get('where') not in ('head', 'end'):
            miss('-', '%s: where is neither head nor end' % tag)
        if not re.match(r'LR48[78]\b', e.get('by', '')):
            miss('-', '%s: by is not LR487 or LR488' % tag)
        if not (note.startswith('(Read with %s of Nov 30, 2026: ' % e.get('by', '~')) and note.endswith('.)')):
            miss('-', '%s: the note does not open "(Read with <by> of Nov 30, 2026: " and close ".)"' % tag)
        if '|' in note or '\n' in note or '\u2014' in note or '\u2013' in note or BANNED.search(note):
            miss('-', '%s: a |, a line break, a dash or a banned word in the note' % tag)
        if note in seen:
            miss('-', '%s: the same note twice' % tag)
        seen.add(note)
        body = note[note.find(': ') + 2:] if ': ' in note else note
        for d in sorted(digits(body) - digits(all_whole)):
            miss('-', '%s: number not in rows LR487 and LR488: %s' % (tag, d))
        for mm in re.finditer(r'(\d[\d,]*(?:\.\d+)?)\s?(pt|px|%)(?![\w])', body):
            if not re.search(r'(?<![\d.])' + re.escape(mm.group(1)) + r'\s?' + re.escape(mm.group(2)) + r'(?![A-Za-z])', all_whole):
                miss('-', '%s: number with its unit not in rows LR487 and LR488: %s %s' % (tag, mm.group(1), mm.group(2)))
        for bt in re.findall(r'`([^`]+)`', note):
            if bt not in all_whole:
                miss('-', '%s: name not in rows LR487 and LR488: `%s`' % (tag, bt))
        for name in sorted(set(re.findall(r'\bLR\d+\b', note))):
            if name not in all_whole and name != r:
                miss('-', '%s: row not named in rows LR487 and LR488: %s' % (tag, name))
        if r in old_rows:
            for o in e.get('old', []):
                if o not in old_rows[r]:
                    miss('-', '%s: words called old do not stand in the row: %s' % (tag, o[:60]))
        else:
            notes.append('%s: the old row cannot be read on this machine; its old words are not tested' % tag)
        if not e.get('old'):
            miss('-', '%s: no old words named' % tag)

print('rows read: %d (%s)' % (len(got), ', '.join('LR%d' % g for g in got)))
for x in forms:
    print(x)
print('ruling files read: %d' % len(GIVEN))
print('notes for old rows read: %d' % n_notes)
for x in notes:
    print('NOTE ' + x)
if misses:
    print('MISSES: %d' % len(misses))
    for x in misses:
        print('MISS ' + x)
    sys.exit(1)
print('MISSES: 0')
print('ALL CHECKS HOLD')
