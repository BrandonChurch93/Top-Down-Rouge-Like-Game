#!/usr/bin/env python3
"""Check rows LR511 and LR512 in both their forms (P2C-132) against ROWS-COMMON.md,
ROWS-TASK-2.md and the ruling files.

Run from anywhere:  python3 rows_check.py
Standard library only. Exit 0 only if every check holds. Each miss is printed
with the row's number. The output is kept as rows_check.txt.

What is read:
  rulings/LR<n>.md  the row written whole on its own lines. Its lines are joined
                    into the one-line row it was, and that row is checked as the
                    row was (everything below, forward and backward). The file
                    must also be, letter for letter, what build_rows.py makes of src/.
  rows.md           the table rows: four cells, the Ruling cell a summary of at most
                    1,500 characters that names every part in the order of the file
                    and ends with the pointer; its names, numbers and row numbers
                    are looked for in the file.
  notes.json        the notes for old rows (READING.md (d)): each old word must
                    stand in its old row.

Two directions:
  forward  - nothing in a row that the ruling files do not hold (numbers, times,
             names in code marks, links, cited files and their line numbers,
             the row number written beside a P2C ruling);
  backward - nothing of a ruling dropped (its short name, each lettered point,
             its names in code marks, its links, its numbers), unless the thing
             is named in LEFT_OUT with the reason, which READING.md (b) repeats.
"""
import re
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROUND7 = HERE.parent.parent
LEAD = ROUND7 / 'lead'
COMPOSE = Path('/home/user/workspace/dk_compose')
V0 = Path('/tmp/plan_stage1/v0')            # the plan the rows' line numbers are of (read only)
REPO = Path('/home/user/workspace/tdr_r6')  # read only; asked for origin/main if v0 is gone
INTEGRATE = Path('/tmp/dk_integrate')       # the lead's tree for the final push (read only): P2C-194 names files laid there

# Cited repo paths that P2C-194 itself says are not there, each with the ruling's own reason.
# The check takes no other missing path.
NOT_THERE = {
    'research/round7/compose/list/k_measure/':
        'P2C-194 (g) (2): the old folder is deleted on the lead\'s word (2:05 AM MT)',
    'research/round7/look_diff_collator/':
        'P2C-194 (g) (1): the ruling corrects this name; it was the lead\'s workspace\'s name, not a repo path',
    'research/round7/compose/k-measure/K-FIELDS-mail29.md':
        'P2C-194 (g) (1): it lands beside the table with the second K record; on this machine the list is round7/look_diff_collator/K-FIELDS-mail29.md',
    'research/round7/lead/farm/r4/KNOWN-ITEMS.md':
        'P2C-194 (ac): the close step takes it when the lead names it as final; on this machine the list is /tmp/dk_integrate/research/round7/compose/KNOWN-ITEMS.md',
}
NOT_THERE_PROOF = {
    'research/round7/compose/k-measure/K-FIELDS-mail29.md': HERE.parent.parent / 'look_diff_collator' / 'K-FIELDS-mail29.md',
    'research/round7/lead/farm/r4/KNOWN-ITEMS.md': INTEGRATE / 'research' / 'round7' / 'compose' / 'KNOWN-ITEMS.md',
}
C1 = LEAD / 'g2' / 'part2' / 'PART2-CORRECTIONS-1.md'
C2 = LEAD / 'g2' / 'part2' / 'PART2-CORRECTIONS-2.md'
MAP = LEAD / 'integrate3' / 'P2C-MAP.tsv'
FIRST, LAST = 511, 512

# Which rulings each row writes, in the order of its numbered points.
# A tuple (number, letters) means only those lettered points are this row's.
ROWS = {
    'LR511': [42, 47, 55, 67, 93, (96, 'f'), 99, 103, 108, (122, 'abcdef'), 124, 128, 137, 147, 186, 188, 193, 194],
    'LR512': [24, 43, 61, 88, 94, 114, 117, 167, 187],
}
# The number of a ruling's point where it is not its place in the list above: LR512's (9) is
# P2-54 and P2-60 (HOME), so P2C-187 is (10).
POINT_NO = {('LR512', 187): 10}
HOME_POINT = {'LR512': 9}


def numbered(row):
    """(the point's number, the item) for each ruling of a row."""
    out = []
    for k, item in enumerate(ROWS.get(row, []), 1):
        n = item if isinstance(item, int) else item[0]
        out.append((POINT_NO.get((row, n), k), item))
    return out
# The late task (integrate3/ROWS-LATE-TASK.md): rulings after the close of 11:13 AM MT.
# Each is whole in integrate3/rulings_out/P2C-<n>.md, and that copy must say what the second
# list says. 'row': written whole in the row. 'also': one sentence in a closing note that
# names the first row. 'named': named where it changes a sentence that stands in the row.
RULINGS_OUT = LEAD / 'integrate3' / 'rulings_out'
LATE = {
    'LR511': {'row': [147, 186, 188, 193, 194], 'also': [143, 161, 170, 172, 178, 181, 190, 192],
              'named': [145, 153, 168, 175, 191]},
    'LR512': {'row': [167, 187], 'also': [143, 166, 179, 189, 190, 191, 192, 193, 194], 'named': [170]},
}
# The last pass (the lead's mail of 9:40 AM MT, Dec 2, late/LEAD-WORD-5.md): LR512 takes P2C-194 by its
# point (e), one sentence for each rule of (e) the row speaks of. Each is a closing note of its own with
# the head "(Changed by LR511 (P2C-194 (e)): ", and this table gives how many there are.
ALSO_MANY = {('LR512', 194): 7}
# The second late pass (the lead's mail of 11:47 PM MT, late/LEAD-WORD-2.md): a ruling under 'row' is
# written whole. late/whole.json names each one, and each line of its file must stand in the row letter
# for letter with its list mark dropped, but for the changes of form the table gives ('form'), the words
# that stay as the ruling has them though a row's form refuses them ('kept'), and the points a later
# ruling changed where they stand ('changed'), which must name each such ruling with its row, or as
# (k)(x) where the later ruling is whole in this row as point (k).
WHOLE = HERE / 'late' / 'whole.json'


def wholes(row=None):
    import json
    ws = json.loads(WHOLE.read_text(encoding='utf-8'))['wholes'] if WHOLE.exists() else []
    return [w for w in ws if row is None or w['row'] == row]


def whole_lines(w):
    """(letter or None, the line as the ruling has it, the line as the row has it), one per line of the file."""
    out = []
    text = (RULINGS_OUT / f'P2C-{w["ruling"]}.md').read_text(encoding='utf-8')
    for i, s in enumerate(x.strip() for x in text.split('\n') if x.strip()):
        m = re.match(r'- \(([a-z]{1,2})\) ', s)
        raw, let = (s[2:], m.group(1)) if m else (s, None)
        rw = raw
        for old, new, _ in w.get('form', []):
            rw = rw.replace(old, new)
        out.append((let, raw, rw))
    return out


# The lead's mail of 10:18 AM MT, Dec 2 (late/LEAD-WORD-8.md, points 2 and 3): sentences of the row's own
# at the head of a ruling written whole, after its name and time and before the ruling's own letters.
# The first names the table of the planning machine's names; the second is the standing rule that the
# later ruling governs. Each must stand in the row at that head, there only, and in the lead's words.
HEAD_TABLE = ('Where this point names a file, a folder or a command of the planning machine, the name stands as the '
              'ruling has it, and `research/round7/lead/machine/README.md` says for each where it stands in the repo '
              'or that it was not kept.')
HEAD_LATER = 'Where an earlier point of this row says otherwise and is not named here, this point governs, as the later ruling.'
HEADS = {('LR511', 17): [HEAD_TABLE], ('LR511', 18): [HEAD_TABLE, HEAD_LATER]}
HEADS_WORD = HERE / 'late' / 'LEAD-WORD-8.md'
HEAD_NAME = re.compile(r'P2C-\d+ \([^)]*\)\. ')


def row_form(w, let, rw):
    """A line of a ruling written whole as the row has it: a lettered point as it is, the head after `(k) `
    and with the row's own sentences (HEADS) between the ruling's name and time and its other letters."""
    s = norm(rw).strip()
    if let:
        return s
    own = HEADS.get((w['row'], w['point']), [])
    m = HEAD_NAME.match(s)
    if own and m:
        s = m.group(0) + ' '.join(own) + ' ' + s[m.end():]
    return f'({w["point"]}) ' + s


def kept_words(row):
    return sorted({k for w in wholes(row) for k in w.get('kept', [])}, key=len, reverse=True)


def kept_quotes(row):
    """Brandon's own words in a ruling written whole: they stay in quotation marks (late/LEAD-WORD-5.md)."""
    return sorted({q for w in wholes(row) for q in w.get('quotes', [])}, key=len, reverse=True)
# Rulings of Part 2 itself of which a row is the home (the lead's mail of 3:43 PM MT, late/LEAD-WORD.md):
# written whole as one numbered point after the corrections, each line of the file letter for letter with
# its list mark dropped. HOME_CHANGED: a line a later ruling changed where it stands (file line -> P2C).
HOME_FILE = LEAD / 'g2' / 'part2' / 'PART2-RULING.md'
HOME = {'LR512': [('P2-54', 217, 224), ('P2-60', 242, 247)]}
HOME_CHANGED = {221: 143}


def home_lines(row):
    src = HOME_FILE.read_text(encoding='utf-8').split('\n')
    out = []
    for name, a, z in HOME.get(row, []):
        for i in range(a, z + 1):
            s = src[i - 1]
            out.append((name, i, i == a, s[2:] if s.startswith('- ') else s))
    return out


def home_quotes(row):
    """The quoted strings a home ruling holds: left as Part 2 wrote them; the assembler's pass turns them."""
    return sorted({q for _, _, _, s in home_lines(row) for q in re.findall(r'"[^"]*"', s)}, key=len, reverse=True)


REFUSED = HERE / 'late' / 'refused.json'    # old sentences that no longer hold (late/lay_in.py writes it)
# Rulings with no line in the map. None since 10:55 AM MT: the map runs to P2C-137.
NOT_ON_MAP = {}
LIMIT = 1500        # P2C-132 (b): the most a summary's Ruling cell may hold
LONG = 12000        # P2C-132 (a): a row's line over this is written as a file

# Other files a row may take a word or a number from (each is named in the row).
ALSO = [
    LEAD / 'g2' / 'part2' / 'PART2-RULING.md',
    LEAD / 'g2' / 'RULINGS-G2.md',
    LEAD / 'integrate2' / 'NEW-SMALL-RULINGS.md',
    LEAD / 'integrate3' / 'ENDGAME.md',
    LEAD / 'integrate3' / 'KIT-SWITCH-TASK.md',
    COMPOSE / 'README.md',
    # the late task: what is live since the switch
    COMPOSE / 'dk' / 'README.md',
    LEAD / 'integrate3' / 'PART-B2-START.md',
    ROUND7 / 'layout_library_builder' / 'SWITCH-STEPS-library.md',
    HERE / 'late' / 'LIVE-MEASURED.md',
    HERE / 'late' / 'LEAD-WORD.md',
    # the second late pass
    HERE / 'late' / 'LEAD-WORD-2.md',
    HERE / 'late' / 'LEAD-WORD-3.md',     # the lead's mail of 12:51 AM MT, Dec 2: (15)(b) and (17)(aa) both stand
    HERE / 'late' / 'LEAD-WORD-4.md',     # the lead's mail of 12:56 AM MT, Dec 2: the sentence beside (17)(x)
    # the last pass (P2C-194)
    HERE / 'late' / 'LEAD-WORD-5.md',
    HERE / 'late' / 'LEAD-WORD-6.md',     # 9:46 AM MT, Dec 2: one figure of (a) (17) is mended; the report waits
    HERE / 'late' / 'LEAD-WORD-7.md',     # 9:56 AM MT, Dec 2: the last md5; the two recommendations stand
    HERE / 'late' / 'LEAD-WORD-8.md',     # 10:18 AM MT, Dec 2: the row's own sentences at the head of (17) and (18)
    ROUND7 / 'layout_library_builder' / 'STAMP-23B.md',
    ROUND7 / 'layout_library_builder' / 'STAMP-24.md',
    ROUND7 / 'layout_library_builder' / 'WHOLE-23.md',
]
MD5 = re.compile(r'(?<![0-9a-f])[0-9a-f]{32}(?![0-9a-f])')
_FOUND = {}     # a search of the ruling files, kept: the files do not change while the check runs


def found(pattern, corpus):
    key = (pattern, len(corpus))
    if key not in _FOUND:
        _FOUND[key] = re.search(pattern, corpus) is not None
    return _FOUND[key]


def refused():
    import json
    return json.loads(REFUSED.read_text(encoding='utf-8')) if REFUSED.exists() else []


def same_words(a, b):
    return norm(a).strip() == norm(b).strip()

CLOSE = 'PROPOSAL of Project Planner.'
NOTLOOKED = 'Vampire Survivors and Survivor.io: UNKNOWN, not looked for.'
BANNED = ['scrape', 'scraping', 'crawl']
LINK = re.compile(r'\[([^\]]+)\]\((https?://[^)\s]+)\)')
URL = re.compile(r'https?://[^)\s,;]+')
UNIT = re.compile(r'(?<![\w.#-])(\d[\d,]*(?:\.\d+)?)\s?(px|pt|%|dE)(?![A-Za-z])')
DEC = re.compile(r'(?<![\w.#-])(\d+\.\d+)(?![\w]|\.\d)')
BIG = re.compile(r'(?<![\w.#:/-])(\d{2,}|\d{1,3}(?:,\d{3})+)(?![\w:]|[.,]\d|/\d)')
TIME = re.compile(r'\b(\d{1,2}:\d{2}(?::\d{2})?)(?= ?(?:AM|PM)\b| to \d{1,2}:\d{2}| and \d{1,2}:\d{2})')
SPAN = re.compile(r'`([^`]+)`')
PATHLIKE = re.compile(r'^(research/round7|game-plan|references)/')

# Things of the rulings that the rows leave in the ruling file or say in other
# words, each with its reason. READING.md (b) and (c) say the same.
LEFT_OUT = {
    # (ruling number, thing): reason
    (43, 'Giant Boar \u2014 Beat Castellan Vane'):
        'the painted line has a long dash, which a row may not hold; the row gives the two names and says a long dash stands between',
    (122, 'mail/TO-REF-CHAT-0937-mail8-answers.md'): "the head's half on the plinth is P2C-122 (g), which is LR491's",
    (122, '0.16'): "the head's half on the plinth is P2C-122 (g), which is LR491's",
    (122, '8:15'): "the head's half on the plinth is P2C-122 (g), which is LR491's",
    (122, '9:37'): "the head's half on the plinth is P2C-122 (g), which is LR491's",
    (122, 'line 0'): "the head's half on the plinth is P2C-122 (g), which is LR491's",
    (194, '- KNOWN | <picture> | <place on it> | <what is wrong> | <the cure in words> | <the ruling that names it, or none>'):
        'the format line has upright bars, which a cell may not hold; the row names its six fields, each in code marks, and says an upright bar stands between each two (late/whole.json)',
    (194, '- KNOWN | <picture> | <place> | <what is wrong> | <cure in words> | <ruling or none>'):
        'the format line has upright bars, which a cell may not hold; the row names its six fields, each in code marks, and says an upright bar stands between each two (late/whole.json)',
    (194, '|'): 'an upright bar in code marks, which a cell may not hold; the row says upright bar (late/whole.json)',
    (193, 'fit-all 0 | 5 | 14'): 'the line of the text tools has two upright bars, which a cell may not hold; the row writes '
                                 '`fit-all`, 0, 5 and 14 with an upright bar between them (late/whole.json)',
}


def norm(t):
    return re.sub(r'\s+', ' ', t)


def unquote(t):
    return t.replace('"', '')


COVER = 0.40    # a ruling's line held by less than this share of its runs of three words reads as dropped


def grams(t):
    w = re.findall(r"[a-z0-9']+", t.lower())
    return {tuple(w[i:i + 3]) for i in range(len(w) - 2)}


def blocks(path):
    """P2C number -> (first line number, text) for one corrections file."""
    out, cur, buf, start = {}, None, [], 0
    for i, line in enumerate(path.read_text(encoding='utf-8').split('\n'), 1):
        m = re.match(r'P2C-(\d+)\b', line)
        if m or line.startswith('#'):
            if cur is not None:
                out[cur] = (start, '\n'.join(buf))
            cur, buf, start = (int(m.group(1)) if m else None), [], i
        if cur is not None:
            buf.append(line)
    if cur is not None:
        out[cur] = (start, '\n'.join(buf))
    return out


def part(text, letters):
    """The head line and the lettered points asked for, of one ruling."""
    if letters is None:
        return text
    lines = text.split('\n')
    keep = [] if len(letters) == 1 else [lines[0]]
    for line in lines[1:]:
        m = re.match(r'\s*- \(([a-z]{1,2})\)', line)
        if m and m.group(1) in letters:
            keep.append(line)
    return '\n'.join(keep)


def letters_of(text):
    return [m for m in re.findall(r'(?m)^\s*- \(([a-z]{1,2})\)', text)]


def read_map():
    rows = {}
    for line in MAP.read_text(encoding='utf-8').split('\n'):
        c = line.split('\t')
        m = re.match(r'P2C-(\d+)$', c[0]) if c else None
        if m and len(c) >= 4:
            rows[int(m.group(1))] = set(re.findall(r'LR\d+', c[2] + ' ' + c[3]))
    return rows


def local(path):
    """Where a repo path cited in a row lies on this machine, or None."""
    p = path.rstrip('/')
    if p.startswith('research/round7/lead/'):
        return LEAD / p[len('research/round7/lead/'):]
    if p == 'research/round7/compose':
        return COMPOSE
    if p.startswith('research/round7/compose/'):
        rest = p[len('research/round7/compose/'):]
        if rest == 'STAND-INS.md':          # ENDGAME.md's name for the one list; made at the close
            return COMPOSE / 'list' / 'STAND-INS.md'
        return COMPOSE / rest
    if p.startswith('research/round7/reports/'):
        return ROUND7 / p[len('research/round7/reports/'):]
    if p.startswith('game-plan/') or p.startswith('references/'):
        return V0 / p
    return None


def on_main(path):
    r = subprocess.run(['git', '-C', str(REPO), 'cat-file', '-e', 'origin/main:' + path.rstrip('/')],
                       capture_output=True)
    return r.returncode == 0


def check(text, name, say=True):
    b = {}
    b.update(blocks(C1))
    b.update(blocks(C2))
    whole = C1.read_text(encoding='utf-8') + '\n' + C2.read_text(encoding='utf-8')
    extra = '\n'.join(p.read_text(encoding='utf-8') for p in ALSO)
    corpus = norm(whole + '\n' + extra)
    corpus_u = unquote(corpus)
    themap = read_map()
    miss, notes = [], []

    def bad(row, what):
        miss.append(f'{row}: {what}')

    late_seen = []
    for row_, d in LATE.items():
        for n in d['row'] + d['also'] + d['named']:
            f = RULINGS_OUT / f'P2C-{n}.md'
            if not f.exists():
                bad(row_, f'P2C-{n} is not in integrate3/rulings_out/')
            elif n not in b:
                bad(row_, f'P2C-{n} is not in the second list of corrections')
            elif not same_words(re.sub(r'\n\s*\n', '\n', f.read_text(encoding='utf-8')), re.sub(r'\n\s*\n', '\n', b[n][1])):
                bad(row_, f'integrate3/rulings_out/P2C-{n}.md and the second list do not say the same')
            else:
                late_seen.append(n)
            if row_ not in themap.get(n, set()) and n not in d['named']:
                bad(row_, f'P2C-{n}: the map does not give {row_}')

    lines = text.split('\n')
    if lines and lines[-1] == '':
        lines = lines[:-1]
    want = [f'LR{n}' for n in range(FIRST, LAST + 1)]
    got = []
    stats = []
    wstats = []
    nheads = []
    for i, line in enumerate(lines, 1):
        m = re.match(r'\| (LR\d+) \| ', line)
        row = m.group(1) if m else f'line {i}'
        got.append(row)
        if not line.startswith('| LR'):
            bad(row, 'the line does not start with "| LR"')
        if not line.endswith(' |'):
            bad(row, 'the line does not end with " |"')
        parts = line.split('|')
        cells = [c.strip() for c in parts[1:-1]]
        if len(cells) != 4 or parts[0] != '' or parts[-1] != '':
            bad(row, f'{len(cells)} cells, not four')
            continue
        no, point, rul, why = cells
        if no != row:
            bad(row, 'the first cell is not the row number alone')
        for cname, cell in (('Point', point), ('Ruling', rul), ('Why', why)):
            if not cell:
                bad(row, f'{cname} cell is empty')
            if cell.count('`') % 2:
                bad(row, f'{cname} cell has an odd number of code marks')
        if not why.endswith(CLOSE):
            bad(row, f'the Why cell does not end "{CLOSE}"')
        if not why.startswith('STATED by Project Planner in '):
            bad(row, 'the Why cell does not open "STATED by Project Planner in"')
        first = why.split('. ')[0] if '. ' in why else why
        opening = why[:why.find('), ') + 2] if '), ' in why else why[:600]
        if 'Dec 1, 2026' not in why[:400]:
            bad(row, 'the Why cell does not open with the date of the ruling')
        if not re.search(r'\d{1,2}:\d{2} AM MT', why[:400]):
            bad(row, 'the Why cell does not open with the time the file gives')
        if '`research/round7/lead/g2/part2/PART2-CORRECTIONS-' not in why[:900]:
            bad(row, 'the Why cell does not open with the file of rulings by its repo path')
        links = LINK.findall(line)
        if not (NOTLOOKED in why or (LINK.search(why) and 'Survivor.io: UNKNOWN, not looked for.' in why
                                     and 'Vampire Survivors' in why)):
            bad(row, 'the Why cell has no competitor line: neither the "UNKNOWN, not looked for" sentence '
                     'nor a link with a line for each of the two games')
        # style
        styled = line
        for q in home_quotes(row) + kept_quotes(row):
            styled = styled.replace(q, ' ')
        for ch, nm in (('\u2014', 'an em dash'), ('\u2013', 'an en dash'), ('"', 'a quotation mark'),
                       ('\u201c', 'a curly quotation mark'), ('\u201d', 'a curly quotation mark'),
                       ('!', 'an exclamation mark'), ('\t', 'a tab')):
            if ch in styled:
                bad(row, f'{nm} in the row')
        low = line.lower()
        for w in BANNED:
            if w in low:
                bad(row, f'banned word "{w}"')
        if re.search(r'\bUTC\b', line):
            bad(row, 'a time in UTC')
        unkept = line
        for kw in kept_words(row):
            unkept = unkept.replace(kw, ' ')
        if re.search(r'(/home/|/tmp/|dk_decisions|dk_compose\b)', unkept):
            bad(row, 'a path on this machine')
        # links: the address letter for letter in the ruling files; the words are a name
        for words, url in links:
            if url not in whole:
                bad(row, f'link address not in the ruling files: {url}')
            if words.strip().lower() in ('source', 'link', 'here') or words.startswith('http'):
                bad(row, f'link words are not a name: [{words}]')
        if re.search(r'(?<!\()https?://', line):
            bad(row, 'a bare address')
        # forward: numbers with a unit, decimals, larger whole numbers, times
        body = rul + ' ' + why
        nunit = ndec = nbig = ntime = 0
        for num, unit in sorted(set(UNIT.findall(body))):
            nunit += 1
            pat = r'(?<![\w.])' + re.escape(num) + r'\s?' + re.escape(unit) + r'(?![A-Za-z])'
            if not found(pat, corpus):
                pat2 = r'(?<![\w.])' + re.escape(num) + r'(?![\w]|\.\d)'
                if not found(pat2, corpus):
                    bad(row, f'number not in the ruling files: {num} {unit}')
                # a number whose unit follows a second number ("130.8 and 197.6 pt") is in order
        for num in sorted(set(DEC.findall(body))):
            ndec += 1
            if not found(r'(?<![\w.])' + re.escape(num) + r'(?![\w]|\.\d)', corpus):
                bad(row, f'decimal not in the ruling files: {num}')
        nospan_paths = re.sub(r'`(?:research/round7|game-plan|references)/[^`]*`', ' ', body)
        nospan_paths = re.sub(r'\bLR\d+\b|\bP2C-\d+\b|\bP2-\d+\b|\bN\d+\b|\bG2R-\d+a?\b', ' ', nospan_paths)
        for num in sorted(set(BIG.findall(nospan_paths))):
            nbig += 1
            if not found(r'(?<![\w.])' + re.escape(num) + r'(?![\w]|\.\d)', corpus):
                bad(row, f'whole number not in the ruling files: {num}')
        for t in sorted(set(TIME.findall(body))):
            ntime += 1
            if not found(r'(?<![\d:])' + re.escape(t) + r'(?![\d:])', corpus):
                bad(row, f'a time that no ruling file gives: {t}')
        # the late task: an md5 is one of the files', letter for letter
        for h in sorted(set(MD5.findall(line))):
            if h not in corpus:
                bad(row, f'an md5 that no file read gives: {h}')
        # the late task: no old sentence that a later ruling changed stands in the row
        for r in refused():
            if r.get('row') == row and norm(r['old']) in norm(line):
                bad(row, f'an old sentence that no longer holds stands in the row ({r.get("step")}): {r["old"][:70]}')
        # the home rulings of Part 2 itself: one numbered point after the corrections, every line whole
        hl = home_lines(row)
        if hl:
            names = [nm for nm, _, _ in HOME[row]]
            k9 = HOME_POINT[row]
            if not re.search(r'\(' + str(k9) + r'\) ' + re.escape(' and '.join(names)) + r'\b', rul):
                bad(row, f'point ({k9}) does not open with {" and ".join(names)}')
            nline = norm(line)
            for nm, i, first, s in hl:
                if first and not s.startswith(nm + '. '):
                    bad(row, f'{HOME_FILE.name} line {i} does not open {nm}: the file moved')
                if first and not re.search(re.escape(nm) + r'\b', point):
                    bad(row, f'the Point cell does not name {nm}')
                if i in HOME_CHANGED:
                    n2 = HOME_CHANGED[i]
                    g = grams(s)
                    if g and len(g & grams(line)) / len(g) < COVER:
                        bad(row, f'{nm}: line {i} of {HOME_FILE.name}, changed where it stands, is not in the row')
                    for sp in SPAN.findall(s):
                        if f'`{sp}`' not in line:
                            bad(row, f'{nm}: line {i}: words in code marks that the row does not hold: `{sp}`')
                    if norm(s) in nline:
                        bad(row, f'{nm}: line {i} stands as Part 2 wrote it, though P2C-{n2} changed it')
                    if not re.search(r'P2C-' + str(n2) + r'(?: \([a-z]{1,2}\))? \(LR\d+', line):
                        bad(row, f'{nm}: line {i} is changed and P2C-{n2} is not named with its row')
                elif norm(s) not in nline:
                    bad(row, f'{nm}: line {i} of {HOME_FILE.name} is not in the row letter for letter: "{s[:60]}"')
        # the late task: each 'also' ruling has its one closing note, which names a row of the map;
        # each 'named' ruling is named with a row of the map
        for n in LATE.get(row, {}).get('also', []):
            many = ALSO_MANY.get((row, n), 1)
            letter = r'(?: \([a-z]{1,2}\))' if many > 1 else ''
            ms = re.findall(r'\(Changed by (LR\d+) \(P2C-' + str(n) + letter + r'\): ([^|]*?)\.\)(?= \(Changed by|$)', rul)
            if len(ms) != many:
                bad(row, f'P2C-{n}: {len(ms)} closing notes "(Changed by LR<n> (P2C-{n}): ...", not {many}')
            for m_ in ms:
                if re.search(r'[.?] [A-Z(]', m_[1]):
                    bad(row, f'P2C-{n}: a closing note of it is more than one sentence: {m_[1][:50]}')
        for n in LATE.get(row, {}).get('named', []):
            if not re.search(r'P2C-' + str(n) + r'(?: \([a-z]{1,2}\))?(?: and \([a-z]{1,2}\))?(?:,| \()\s?LR\d+', line):
                bad(row, f'P2C-{n} is not named with its row where it changes a sentence of this row')
        # forward: every word in code marks is the ruling files' or a file that is there
        nspan = 0
        for s in sorted(set(SPAN.findall(line))):
            nspan += 1
            if PATHLIKE.match(s):
                continue
            if s in corpus or s in corpus_u or unquote(s) in corpus_u or norm(s) in corpus:
                continue
            bad(row, f'words in code marks that the ruling files do not hold: `{s}`')
        # forward: cited files are there, and a cited line number is inside the file
        for path in sorted(set(re.findall(r'`((?:research/round7|game-plan|references)/[^`\s]+)`', line))):
            if path.startswith('game-plan/rulings/'):
                # made at the close (P2C-132): the assembler places it; here it is rulings/<name>
                if not (HERE / 'rulings' / path.split('/')[-1]).exists():
                    bad(row, f'cited file of the close is not in rulings/: {path}')
                else:
                    notes.append(f'{row}: {path} is made at the close (P2C-132); here it is rulings/{path.split("/")[-1]}')
                continue
            if '<' in path:
                notes.append(f'{row}: {path} is a pattern with a placeholder and names no one file')
                continue
            if path in NOT_THERE:
                proof = NOT_THERE_PROOF.get(path)
                if 'P2C-194' not in line:
                    bad(row, f'{path} is taken as not there by P2C-194 alone, and the row does not hold P2C-194')
                elif proof is not None and not proof.exists():
                    bad(row, f'{path}: the file the check names in its place is not there: {proof}')
                else:
                    notes.append(f'{row}: {path} is not on this machine, as the ruling says: {NOT_THERE[path]}')
                continue
            where = local(path)
            if where is None:
                bad(row, f'cited path has no known place on this machine: {path}')
                continue
            if not where.exists() and (INTEGRATE / path.rstrip('/')).exists():
                notes.append(f'{row}: {path} is not in the work folders; found in the lead\'s tree for the final push, {INTEGRATE}')
                continue
            if not where.exists():
                if (path.startswith('game-plan/') or path.startswith('references/')) and on_main(path):
                    notes.append(f'{row}: {path} is not in v0 on this machine; found on origin/main')
                    continue
                bad(row, f'cited file not found on this machine: {path}')
                continue
            if path == 'research/round7/compose/STAND-INS.md':
                notes.append(f'{row}: {path} is the name ENDGAME.md gives; on this machine it is list/STAND-INS.md')
            if where.is_file() and where.suffix in ('.md', '.py', '.json', '.tsv', '.txt'):
                n = len(where.read_text(encoding='utf-8', errors='replace').split('\n'))
                for mm in re.finditer(re.escape('`' + path + '`') + r' lines? (\d+)(?:(?: to | and |, )(\d+))?(?: and (\d+))?', line):
                    for g in mm.groups():
                        if g and int(g) > n:
                            bad(row, f'cited line {g} is past the end of {path} ({n} lines)')
        # forward: the row number written beside a P2C ruling is the map's
        for mm in re.finditer(r'P2C-(\d+)(?: \([a-z]{1,2}\))?(?:(?:,| and| to) \([a-z]{1,2}\))*(?:,| \()\s?(LR\d+)', line):
            n, lr = int(mm.group(1)), mm.group(2)
            if n in themap:
                if lr not in themap[n]:
                    bad(row, f'P2C-{n} is written beside {lr}; the map gives {sorted(themap[n])}')
            elif NOT_ON_MAP.get(n) != lr:
                bad(row, f'P2C-{n} has no line in the map and is written beside {lr}')
        for mm in re.finditer(r'\(Changed by (LR\d+) \(P2C-(\d+)', rul):
            lr, n = mm.group(1), int(mm.group(2))
            if lr not in themap.get(n, set()):
                bad(row, f'"Changed by {lr} (P2C-{n}": the map gives {sorted(themap.get(n, []))}')
        nchg = len(re.findall(r'\(Changed by LR\d+ \(', rul))
        if nchg and not rul.rstrip().endswith('.)'):
            bad(row, 'the Ruling cell has a "(Changed by" note but does not end with one')

        # backward: nothing of this row's rulings dropped
        npoints = 0
        row_u = unquote(line)
        row_grams = grams(line)
        shares = []
        for k, item in numbered(row):
            n, letters = (item, None) if isinstance(item, int) else item
            if n not in b:
                bad(row, f'P2C-{n} is not in the corrections files')
                continue
            src = part(b[n][1], letters)
            # the short name opens numbered point k
            mk = re.search(r'\(' + str(k) + r'\) P2C-' + str(n) + r'\b', rul)
            if not mk:
                bad(row, f'point ({k}) does not open with the short name P2C-{n}')
                continue
            npoints += 1
            nxt = re.search(r'\(' + str(k + 1) + r'\) P2C?-\d+', rul[mk.end():])
            chg = rul.find('(Changed by LR', mk.end())
            end = mk.end() + nxt.start() if nxt else (chg if chg != -1 else len(rul))
            seg = rul[mk.start():end]
            for let in (letters_of(src) if letters is None else list(letters)):
                if len(letters or '') == 1:
                    continue        # a single lettered point is written as the numbered point itself
                if not re.search(r'(?<=\s)\(' + let + r'\) ', seg):
                    bad(row, f'P2C-{n} ({let}) does not open a lettered point of ({k})')
            if not re.search(r'P2C-' + str(n) + r'\b', point):
                bad(row, f'the Point cell does not name P2C-{n}')
            # every line of the ruling (its head, each point, lettered or not) is in the row:
            # the share of its runs of three words that the row holds, in any order of lines
            for j, sline in enumerate([x for x in src.split('\n') if x.strip()]):
                g = grams(sline)
                if len(g) < 6:
                    continue
                share = len(g & row_grams) / len(g)
                shares.append((share, n, j))
                if share < COVER and (n, f'line {j}') not in LEFT_OUT:
                    bad(row, f'P2C-{n}: line {j} of the ruling ("{sline.strip()[:60]}") is in the row only by '
                             f'{share:.0%} of its runs of three words; under {COVER:.0%} reads as dropped')
            # names in code marks
            for s in sorted(set(SPAN.findall(src))):
                if (n, s) in LEFT_OUT:
                    continue
                su = unquote(s)
                if s in line or su in row_u:
                    continue
                if su.startswith('dk_compose/') and su.replace('dk_compose/', 'research/round7/compose/', 1) in line:
                    continue
                if su == 'dk_compose' and '`research/round7/compose`' in line:
                    continue        # the folder by its repo path (late/whole.json, a change of form)
                base = su.split('/')[-1]
                if ('/' in su or re.search(r'\.(md|py|json|tsv|txt|webp|jpg)$', su)) and base and base in line:
                    continue        # a file the row cites by its repo path
                bad(row, f'P2C-{n}: words in code marks that the row does not hold: `{s}`')
            # links
            for url in sorted(set(URL.findall(src))):
                if f']({url})' not in line:
                    bad(row, f'P2C-{n}: a link of the ruling is not in the row: {url}')
            # numbers
            for num, unit in sorted(set(UNIT.findall(src))):
                if (n, f'{num} {unit}') in LEFT_OUT:
                    continue
                if not re.search(r'(?<![\w.])' + re.escape(num) + r'(?![\w]|\.\d)', line):
                    bad(row, f'P2C-{n}: a number of the ruling is not in the row: {num} {unit}')
            src_np = re.sub(r'\bLR\d+\b|\bP2C-\d+\b|\bP2-\d+\b|\bN\d+\b|\bG2R-\d+a?\b', ' ', src)
            # the late task: the number of a row, of a ruling or of an item of the writers' asks is a
            # name and does not stand for a count of the same figure (P2C-131 for 131 uses, item 87
            # for 87 names), unless the ruling itself names that item
            line_np = re.sub(r'\bLR\d+\b|\bP2C-\d+\b|\bP2-\d+\b|\bN\d+\b|\bG2R-\d+a?\b', ' ', line)
            line_ni = re.sub(r'\bitems? \d+(?:(?:, | and | to )\d+)*', ' ', line_np)
            for num in sorted(set(DEC.findall(src)) | set(BIG.findall(src_np))):
                if (n, num) in LEFT_OUT:
                    continue
                where = line_np if re.search(r'\bitems? (?:\d+(?:, | and | to ))*' + re.escape(num) + r'\b', src) else line_ni
                if not re.search(r'(?<![\w.])' + re.escape(num) + r'(?![\w]|\.\d)', where):
                    bad(row, f'P2C-{n}: a number of the ruling is not in the row: {num}')
            for t in sorted(set(TIME.findall(src))):
                if (n, t) in LEFT_OUT:
                    continue
                if not re.search(r'(?<![\d:])' + re.escape(t) + r'(?![\d:])', line):
                    bad(row, f'P2C-{n}: a time of the ruling is not in the row: {t}')
            # labels: a ruling that says MEASURED, STATED or UNKNOWN keeps the word
            for lab in ('MEASURED', 'STATED', 'UNKNOWN', 'STAND-IN'):
                if lab in src and lab not in line:
                    bad(row, f'P2C-{n}: the label {lab} is in the ruling and not in the row')
        # the second late pass: a ruling written whole stands in the row line for line, letter for letter
        nline = norm(line)
        for w in wholes(row):
            n, k = w['ruling'], w['point']
            if (k, n) not in [(kk, it if isinstance(it, int) else it[0]) for kk, it in numbered(row)]:
                bad(row, f'late/whole.json: P2C-{n} as point ({k}) is not what ROWS gives')
            ls = whole_lines(w)
            for old, new, _ in w.get('form', []):
                if not any(old in raw for _, raw, _ in ls):
                    bad(row, f'P2C-{n}: a change of form in late/whole.json finds nothing in the ruling: {old[:50]}')
                if re.search(r'(/home/|/tmp/|dk_decisions|dk_compose\b|\||(?<![(])https?://)', new):
                    bad(row, f'P2C-{n}: a change of form in late/whole.json writes what a row may not hold: {new[:50]}')
            for kw in w.get('kept', []):
                if not any(kw in raw for _, raw, _ in ls):
                    bad(row, f'P2C-{n}: words kept by late/whole.json are not in the ruling: {kw[:50]}')
            mine = {w2['ruling']: w2['point'] for w2 in wholes(row)}
            own = HEADS.get((row, k), [])
            if own and not HEAD_NAME.match(norm(ls[0][2]).strip()):
                bad(row, f'P2C-{n}: its head does not open with its name and time, so the row\'s own sentences have no place')
            lead_word = norm(HEADS_WORD.read_text(encoding='utf-8')).replace('`', '') if HEADS_WORD.exists() else ''
            for hs in own:
                if hs.replace('`', '') not in lead_word:      # the path stands in code marks in the row
                    bad(row, f'({k}): a sentence of the row\'s own at its head is not in the lead\'s words ({HEADS_WORD.name}): {hs[:50]}')
            nheads.append((row, k, len(own)))
            at, pos = nline.find(f'({k}) P2C-{n}'), []
            for i, (let, raw, rw) in enumerate(ls):
                s = row_form(w, let, rw)
                at = nline.find(s[:30], at if at != -1 else 0) if at != -1 else -1
                pos.append(at)
            nwhole = nchanged = 0
            ncompleted = []
            for i, (let, raw, rw) in enumerate(ls):
                s = row_form(w, let, rw)
                tag = f'P2C-{n} ({let})' if let else f'P2C-{n}, its head'
                by = w.get('changed', {}).get(let or 'head')
                if not by:
                    if s not in nline:
                        j = next((j for j in range(len(s), 0, -1) if s[:j] in nline), 0)
                        bad(row, f'{tag} is not in the row letter for letter: they part at "{s[max(0, j - 30):j + 30]}"')
                    else:
                        nwhole += 1
                    # a point a later ruling of this row completes or amends without taking a word of it:
                    # it stands letter for letter, and a sentence after it names the later ruling's point
                    for n2 in w.get('completed', {}).get(let or 'head', []):
                        z = next((q for q in pos[i + 1:] if q > pos[i]), len(nline)) if pos[i] != -1 else -1
                        if z == -1 or not re.search(r'\(' + str(mine.get(n2, 0)) + r'\)\([a-z]{1,2}\)', nline[pos[i]:z]):
                            bad(row, f'{tag} is completed by P2C-{n2}, whole in this row, and no sentence after it names a point ({mine.get(n2)})(x)')
                        else:
                            ncompleted.append((n, let))
                    continue
                nchanged += 1
                if s not in nline:
                    g = grams(s)
                    if g and len(g & row_grams) / len(g) < COVER:
                        bad(row, f'{tag}, changed where it stands, is in the row by under {COVER:.0%} of its runs of three words')
                    for sp in SPAN.findall(s):
                        if f'`{sp}`' not in line:
                            bad(row, f'{tag}, changed where it stands: words in code marks that the row does not hold: `{sp}`')
                if pos[i] == -1:
                    bad(row, f'{tag}: the words that open it are not in the row in their place')
                    continue
                z = next((q for q in pos[i + 1:] if q > pos[i]), len(nline))
                seg2 = nline[pos[i]:z]
                for n2 in by:
                    if n2 in mine:
                        if not re.search(r'\(' + str(mine[n2]) + r'\)\([a-z]{1,2}\)', seg2):
                            bad(row, f'{tag} is changed by P2C-{n2}, whole in this row, and names no point ({mine[n2]})(x) of it')
                    elif not re.search(r'P2C-' + str(n2) + r'(?: \([a-z]{1,2}\))?(?: and \([a-z]{1,2}\))?(?:,| \()\s?LR\d+', seg2):
                        bad(row, f'{tag} is changed by P2C-{n2}, which is not named there with its row')
            wstats.append((row, n, k, len(ls), nwhole, nchanged, len(w.get('form', [])), len(w.get('kept', [])), len(ncompleted)))
        for hs in (HEAD_TABLE, HEAD_LATER):
            want_n = sum(1 for (r_, _), ss in HEADS.items() if r_ == row and hs in ss)
            if norm(rul).count(hs) != want_n:
                bad(row, f'a sentence of the row\'s own at a head stands {norm(rul).count(hs)} times in the Ruling, not {want_n}: {hs[:50]}')
        stats.append((row, len(line), len(rul), len(why), len(links), nunit, ndec, nbig, ntime, nspan, npoints, nchg,
                      min(shares) if shares else None, len(shares)))
    if got != want:
        bad('rows', f'numbers are {got}, wanted {want}')

    if not say:
        return miss
    print(f'rows_check.py on {name}: {len(lines)} lines, rows {got[0] if got else "-"} to {got[-1] if got else "-"}')
    print(f'  ruling files read: {C1.name} ({len(C1.read_text(encoding="utf-8").splitlines())} lines), '
          f'{C2.name} ({len(C2.read_text(encoding="utf-8").splitlines())} lines, last ruling P2C-{max(b)})')
    print(f'  the late task: {len(set(late_seen))} rulings after the close, each whole in integrate3/rulings_out/ and the '
          f'same there as in the second list: ' + ', '.join(f'P2C-{n}' for n in sorted(set(late_seen))))
    for row_, d in LATE.items():
        print(f'    {row_}: whole ' + ', '.join(f'P2C-{n}' for n in d['row']) + '; one sentence each '
              + ', '.join(f'P2C-{n}' for n in d['also']) + '; named where they change a sentence '
              + ', '.join(f'P2C-{n}' for n in d['named']))
    for row_, hs in HOME.items():
        print(f'    {row_}: the home of ' + ', '.join(f'{nm} ({HOME_FILE.name} lines {a} to {z})' for nm, a, z in hs)
              + f': {sum(z - a + 1 for _, a, z in hs)} lines, each letter for letter in the row with its list mark dropped, '
              + f'but {len(HOME_CHANGED)} changed where it stands (' + ', '.join(f'line {i} by P2C-{n}' for i, n in HOME_CHANGED.items())
              + f'); quoted strings left for the assembler\'s pass: ' + ', '.join(home_quotes(row_)))
    for (row_, n, k, nl_, nw_, nc_, nf_, nk_, ncp_) in wstats:
        print(f'    {row_} ({k}): P2C-{n} written whole: {nl_} lines of its file, {nw_} in the row letter for letter with the '
              f'list mark dropped' + (f' ({ncp_} of them with a sentence after them that names the later ruling\'s point)' if ncp_ else '') + f', {nc_} changed where they stand and naming what changed them; {nf_} changes of form, '
              f'{nk_} words kept as the ruling has them (late/whole.json)')
    for (row_, k_, nh_) in nheads:
        if nh_:
            print(f'    {row_} ({k_}): {nh_} of the row\'s own sentences at its head, after the ruling\'s name and time, '
                  f'in the lead\'s words ({HEADS_WORD.name}); the head of the ruling stands letter for letter around them')
    print(f'    {len(refused())} old sentences that no longer hold are refused in the rows (late/refused.json)')
    for (row, ln, lr, lw, nl, nu, nd, nb, nt, ns, npnt, nchg, low, nlines) in stats:
        print(f'  {row}: {ln} characters; Ruling {lr}, Why {lw}; {npnt} of {len(ROWS.get(row, []))} rulings open a '
              f'numbered point; {nchg} "Changed by" notes; {nl} links; looked for in the ruling files: {nu} numbers '
              f'with a unit, {nd} decimals, {nb} larger whole numbers, {nt} times, {ns} words in code marks')
        if low:
            print(f'    {nlines} lines of its rulings looked for in the row by their runs of three words; the least held: '
                  f'{low[0]:.0%} (P2C-{low[1]}, line {low[2]})')
    print(f'  left in the ruling file or said in other words, by name: {len(LEFT_OUT)} things (READING.md (b))')
    for (n, s), why_ in sorted(LEFT_OUT.items(), key=lambda kv: (kv[0][0], kv[0][1])):
        print(f'    P2C-{n}: {s}: {why_}'.replace('\u2014', '(a long dash)'))
    for nt_ in sorted(set(notes)):
        print('  note: ' + nt_)
    return miss


# Proof that the check can fail (LR229 (1)): each planted fault must be refused.
PLANTS = [
    ('a line break inside a row', lambda t: t.replace(' (2) P2C-47 ', '\n(2) P2C-47 ', 1)),
    ('a fifth cell', lambda t: t.replace('(1) P2C-24 ', '(1) P2C-24 a | b ', 1)),
    ('a row missing', lambda t: '\n'.join(l for l in t.split('\n') if not l.startswith('| LR512 '))),
    ('rows out of order', lambda t: '\n'.join(sorted(t.strip().split('\n'), reverse=True)) + '\n'),
    ('the closing words missing', lambda t: t.replace('PROPOSAL of Project Planner. |', 'PROPOSAL. |', 1)),
    ('no competitor line', lambda t: t.replace(' Vampire Survivors and Survivor.io: UNKNOWN, not looked for.', '', 1)),
    ('an em dash', lambda t: t.replace('(1) P2C-24 ', '(1) P2C-24 \u2014 ', 1)),
    ('a banned word', lambda t: t.replace('(1) P2C-24 ', '(1) P2C-24 scraped ', 1)),
    ('a quotation mark', lambda t: t.replace('`Reward:`', '"Reward:"', 1)),
    ('a link address changed by one letter', lambda t: t.replace('survivors.wiki/w/Main_menu', 'survivors.wiki/w/Main_men', 1)),
    ('a bare address', lambda t: t.replace('[the Vampire Survivors wiki, Main menu](https://vampire.survivors.wiki/w/Main_menu)', 'https://vampire.survivors.wiki/w/Main_menu', 1)),
    ('a link of a ruling dropped', lambda t: re.sub(r' \(\[Synopsys[^)]*\)\)', '', t, count=1)),
    ('a number with a unit changed', lambda t: t.replace('223.9 pt in 220', '224.9 pt in 220', 1)),
    ('a decimal changed', lambda t: t.replace('0.52 and 0.66', '0.53 and 0.66', 1)),
    ('a whole number changed', lambda t: t.replace('87 names', '88 names')),
    ('a time changed', lambda t: t.replace('P2C-88 (6:08 AM)', 'P2C-88 (6:09 AM)', 1)),
    ('a text key of a ruling dropped', lambda t: t.replace('`menu.codex.lesson_la1`', 'the new key')),
    ('a text key that no ruling holds', lambda t: t.replace('`menu.codex.entry_name`', '`menu.codex.entry_title`', 1)),
    ('a number of a ruling dropped', lambda t: t.replace('131 uses', 'its uses')),
    ('a word of a home ruling of Part 2 changed', lambda t: t.replace('No third line is kept for that foot.', 'No fourth line is kept for that foot.', 1)),
    ('a quotation mark that no home ruling holds', lambda t: t.replace('"A base weapon a relic evolves"', '"A base weapon that a relic evolves"', 1)),
    # the late task
    ('an old sentence that a later ruling changed, put back',
     lambda t: t.replace('Seen by the lead on the computer at 125%. ',
                         'Seen by the lead on the computer at 125%. `REVIVE` keeps the tool\'s lettered disc until its icon lands. ', 1)),
    ('an md5 changed by one letter', lambda t: t.replace('ead5bdc7d9b0b8d8fde36d93cf5a6ba9', 'ead5bdc7d9b0b8d8fde36d93cf5a6ba8', 1)),
    ('the one sentence of a late ruling dropped', lambda t: re.sub(r' \(Changed by LR515 \(P2C-172\): [^|]*?\.\)', '', t, count=1)),
    ('a late ruling that changes a sentence, named without its row',
     lambda t: t.replace('P2C-175 (LR505, 3:32 PM)', 'P2C-175 (3:32 PM)').replace('P2C-175 (LR505)', 'P2C-175')),
    ('a lettered point dropped', lambda t: t.replace(' (g) `menu.common.confirm` stays', ' `menu.common.confirm` stays', 1)),
    ('a short name dropped', lambda t: t.replace('(6) P2C-114 (8:46 AM)', '(6) The glue (8:46 AM)', 1)),
    ('a wrong row beside a ruling', lambda t: t.replace('P2C-23 (a), LR492', 'P2C-23 (a), LR493', 1)),
    ('a wrong row in a Changed by note', lambda t: t.replace('(Changed by LR509 (P2C-110)', '(Changed by LR508 (P2C-110)', 1)),
    ('a path on this machine', lambda t: t.replace('`research/round7/compose/list/button_case.md`', '`/home/user/workspace/dk_compose/list/button_case.md`', 1)),
    ('a plan path that is not there', lambda t: t.replace('`game-plan/BALANCE.md`', '`game-plan/BALANCES.md`')),
    ('a cited file that is not there', lambda t: t.replace('`research/round7/compose/list/tx6_rooms.md`', '`research/round7/compose/list/tx7_rooms.md`')),
    ('a line number past the end of its file', lambda t: t.replace('`game-plan/BALANCE.md` line 162', '`game-plan/BALANCE.md` line 99162')),
    ('a label dropped', lambda t: t.replace('STAND-IN', 'stand in')),
    # the second late pass: rulings written whole
    ('a word of a ruling written whole changed', lambda t: t.replace('Why not the focus alone: touch gives none', 'Why not the focus only: touch gives none', 1)),
    ('a sentence of a ruling written whole dropped', lambda t: t.replace(" A tab's NEW and Main's entry clear when nothing under them is new.", '', 1)),
    ('a point changed where it stands that no longer names what changed it',
     lambda t: t.replace('By P2C-192 (b) (LR517, 6:26 PM) this holds at 100% too', 'This holds at 100% too', 1)),
    ('an old sentence of the second pass put back',
     lambda t: t.replace('That a scan of the four edge lines', "A scan of the four edge lines of each of the folder's 161 pictures finds no other. That a scan of the four edge lines", 1)),
    ('a second path of this machine beside the two the ruling has', lambda t: t.replace('`/tmp/dk_slots/hold`', '`/tmp/dk_slots/hold` and `/tmp/dk_slots/free`', 1)),
    ('a point with no letter dropped', lambda t: re.sub(r"Changed: a hint in an empty text box is not cream\..*?until the lead rules\. ", '', t, count=1)),
    # the last pass (P2C-194)
    ('a figure of the ruling written whole as (18) changed back', lambda t: t.replace('69 tars, 57 of pictures and 12 of layouts', '68 tars', 1)),
    ('one of the seven notes of P2C-194 (e) dropped from LR512',
     lambda t: re.sub(r" \(Changed by LR511 \(P2C-194 \(e\)\): by its part \(20\).*?changed where it stands\.\)", '', t, count=1)),
    ('the old half at a window\'s foot put back as a sentence of its own',
     lambda t: t.replace("or at least half of its capitals' height: to that rule round 4 was drawn", "or at least half of its capitals' height. To that rule round 4 was drawn", 1)),
    ('a point of (17) that (18) changes and that names no point of (18)',
     lambda t: t.replace('Since (18)(b) (5) (P2C-194, 9:36 AM MT, Dec 2, 2026; ruled at 2:57 AM MT) a brought place', 'Since 2:57 AM MT, Dec 2, 2026, a brought place', 1)
                .replace('for the build the foot rule of (18)(b) (17) holds at every place the game brings a list to', 'for the build the foot rule holds at every place the game brings a list to', 1)),
    ('a point of (17) that (18) completes left without its sentence',
     lambda t: t.replace(" (18)(g) (P2C-194, 9:36 AM MT, Dec 2, 2026) completes this point with the K record's second form.", '', 1)),
    ('the seven little words put back in LR512',
     lambda t: t.replace('the rule that no line ends on a little word went into round 4, with the thirteen little words of P2C-194 (e) (LR511) in the place of the seven named then',
                         'the rule that no line ends on `or`, `and`, `the`, `a`, `of`, `to` or `at` goes into round 4', 1)),
    # the lead's mail of 10:18 AM MT, Dec 2: the row's own sentences at the head of (17) and (18)
    ('the sentence on the planning machine\'s names dropped from the head of (17)',
     lambda t: t.replace('(17) P2C-193 (11:44 PM). ' + HEAD_TABLE + ' ', '(17) P2C-193 (11:44 PM). ', 1)),
    ('the sentence on the planning machine\'s names dropped from the head of (18)',
     lambda t: t.replace('(18) P2C-194 (9:36 AM). ' + HEAD_TABLE + ' ', '(18) P2C-194 (9:36 AM). ', 1)),
    ('the sentence that (18) governs dropped from its head',
     lambda t: t.replace(' ' + HEAD_LATER + ' Pass 2 answered, third lot', ' Pass 2 answered, third lot', 1)),
    ('the table of the planning machine\'s names by another path at the head of (18)',
     lambda t: t.replace('(18) P2C-194 (9:36 AM). ' + HEAD_TABLE, '(18) P2C-194 (9:36 AM). ' + HEAD_TABLE.replace('machine/README.md', 'machine/TABLE.md'), 1)),
    ('the sentence that (18) governs set at the head of (17) too',
     lambda t: t.replace(HEAD_TABLE + ' Pass 2 answered, second lot', HEAD_TABLE + ' ' + HEAD_LATER + ' Pass 2 answered, second lot', 1)),
]


# ---------------------------------------------------------------- the two forms (P2C-132)

WORDS = {'One': 1, 'Two': 2, 'Three': 3, 'Four': 4, 'Five': 5, 'Six': 6, 'Seven': 7, 'Eight': 8, 'Nine': 9,
         'Ten': 10, 'Eleven': 11, 'Twelve': 12, 'Thirteen': 13, 'Fourteen': 14, 'Fifteen': 15, 'Sixteen': 16,
         'Seventeen': 17, 'Eighteen': 18, 'Nineteen': 19, 'Twenty': 20}
V0_ROWS = V0 / 'game-plan' / 'LEAD-RULINGS.md'


def pointer(n):
    return f'Whole in game-plan/rulings/LR{n}.md.'


def join_file(n, text, bad):
    """rulings/LR<n>.md -> the row on one line. Says what is wrong with the file's form."""
    row = f'LR{n}'
    lines = text.split('\n')
    head = f'# LR{n}. '
    if not lines or not lines[0].startswith(head):
        bad(row, f'rulings/LR{n}.md does not open "{head}<the row\'s title>"')
        return None
    marks = [(i, l) for i, l in enumerate(lines) if l.startswith('#')]
    if [l for _, l in marks[1:]] != ['## Ruling', '## Why']:
        bad(row, f'rulings/LR{n}.md: its headings after the first line are {[l for _, l in marks[1:]]}, '
                 'not "## Ruling" then "## Why"')
        return None
    r0, w0 = marks[1][0], marks[2][0]
    between = [l for l in lines[1:r0] if l.strip()]
    if len(between) != 1 or 'written on its own lines' not in between[0] or 'nothing in it is reworded' not in between[0]:
        bad(row, f'rulings/LR{n}.md: between the title and "## Ruling" there is not the one sentence that says '
                 'the row is written on its own lines and nothing in it is reworded')
    for l in lines:
        if l != l.strip():
            bad(row, f'rulings/LR{n}.md: a line begins or ends with a space ("{l.strip()[:40]}")')
            break
    title = lines[0][len(head):]
    rul = ' '.join(l for l in lines[r0 + 1:w0] if l.strip())
    why = ' '.join(l for l in lines[w0 + 1:] if l.strip())
    return f'| LR{n} | {title} | {rul} | {why} |'


def joined_rows(files, bad):
    out = []
    for n in range(FIRST, LAST + 1):
        if n not in files:
            bad(f'LR{n}', f'rulings/LR{n}.md is not there')
            continue
        r = join_file(n, files[n], bad)
        if r:
            out.append(r)
    return '\n'.join(out) + '\n'


def check_forms(rows_text, files, src_rows, say=True):
    """The file against src, and the table rows (the summaries) against the file."""
    miss = []

    def bad(row, what):
        miss.append(f'{row}: {what}')

    themap = read_map()
    lines = rows_text.split('\n')
    if lines and lines[-1] == '':
        lines = lines[:-1]
    got = []
    stats = []
    for i, line in enumerate(lines, 1):
        m = re.match(r'\| LR(\d+) \| ', line)
        row = f'LR{m.group(1)}' if m else f'line {i} of rows.md'
        got.append(row)
        if not m:
            bad(row, 'the line does not start with "| LR<n> | "')
            continue
        n = int(m.group(1))
        if not line.endswith(' |'):
            bad(row, 'the table row does not end with " |"')
        parts = line.split('|')
        cells = [c.strip() for c in parts[1:-1]]
        if len(cells) != 4 or parts[0] != '' or parts[-1] != '':
            bad(row, f'the table row has {len(cells)} cells, not four')
            continue
        no, point, rul, why = cells
        if len(line) > LONG:
            bad(row, f'the table row is {len(line)} characters, over {LONG}')
        if len(rul) > LIMIT:
            bad(row, f'the summary in the Ruling cell is {len(rul)} characters, over {LIMIT}')
        for cname, cell in (('Point', point), ('Ruling', rul), ('Why', why)):
            if not cell:
                bad(row, f'table row: {cname} cell is empty')
            if cell.count('`') % 2:
                bad(row, f'table row: {cname} cell has an odd number of code marks')
            if cname != 'Point' and not cell.endswith(pointer(n)):
                bad(row, f'table row: the {cname} cell does not end "{pointer(n)}"')
        for ch, nm in (('\u2014', 'an em dash'), ('\u2013', 'an en dash'), ('"', 'a quotation mark'),
                       ('\u201c', 'a curly quotation mark'), ('\u201d', 'a curly quotation mark'),
                       ('!', 'an exclamation mark'), ('\t', 'a tab')):
            if ch in line:
                bad(row, f'table row: {nm}')
        for w in BANNED:
            if w in line.lower():
                bad(row, f'table row: banned word "{w}"')
        if re.search(r'\bUTC\b', line) or re.search(r'(/home/|/tmp/|dk_decisions|dk_compose\b)', line):
            bad(row, 'table row: a time in UTC or a path on this machine')
        if 'https://' in line or 'http://' in line:
            bad(row, 'table row: an address (links stay in the file)')
        if not why.startswith('STATED by Project Planner in '):
            bad(row, 'table row: the Why cell does not open "STATED by Project Planner in"')
        if 'Dec 1, 2026' not in why or not re.search(r'\d{1,2}:\d{2} AM MT', why):
            bad(row, 'table row: the Why cell does not give the date and the times of the rulings')
        if CLOSE not in why:
            bad(row, f'table row: the Why cell does not say "{CLOSE}"')
        if n not in files:
            bad(row, f'rulings/LR{n}.md is not there')
            continue
        ftext = files[n]
        whole_row = join_file(n, ftext, bad)
        if whole_row is None:
            continue
        # the file is what src builds, letter for letter
        if src_rows is not None and whole_row != src_rows.get(n):
            a, b = whole_row, src_rows.get(n) or ''
            k = next((j for j in range(min(len(a), len(b))) if a[j] != b[j]), min(len(a), len(b)))
            bad(row, f'rulings/LR{n}.md is not what build_rows.py makes of src/: they part at character {k} '
                     f'("{a[max(0, k - 30):k + 30]}")')
        fcells = [c.strip() for c in whole_row.split('|')[1:-1]]
        if len(fcells) != 4:
            continue
        frul, fwhy = fcells[2], fcells[3]
        if point != fcells[1]:
            bad(row, 'the title in the table is not the title of the file')
        for path in sorted(set(re.findall(r'`(research/round7/lead/g2/[^`\s]+)`', fwhy[:1200]))):
            if f'`{path}`' not in why:
                bad(row, f'table row: the Why cell does not name the ruling file {path}')
        # every part named, in the order of the file
        at = -1
        for k, item in numbered(row):
            num, letters = (item, None) if isinstance(item, int) else item
            name = f'({k}) P2C-{num}'
            if letters:
                name += f' ({letters})' if len(letters) == 1 else f' ({letters[0]}) to ({letters[-1]})'
            j = rul.find(name + ',')
            if j == -1:
                bad(row, f'the summary does not name part "{name}"')
            elif j < at:
                bad(row, f'the summary names part "{name}" out of the order of the file')
            else:
                at = j
        mk = re.match(r'(\w+) corrections', rul)
        if not mk or WORDS.get(mk.group(1)) != len(ROWS.get(row, [])):
            bad(row, f'the summary does not open with the count of its parts ({len(ROWS.get(row, []))})')
        # every closing note of the file is named
        heads = re.findall(r'\(Changed by ((?:LR\d+ \(P2C-\d+(?: \([a-z]{1,2}\))?\)(?: and )?)+):', frul)
        pairs = [pr for h in heads for pr in re.findall(r'(LR\d+) \(P2C-(\d+)', h)]
        for lr, num in pairs:
            if f'{lr} (P2C-{num}' not in rul:
                bad(row, f'the summary does not name the closing note "Changed by {lr} (P2C-{num})"')
        mk = re.search(r'(\w+) notes close the cell', rul)
        if not mk or WORDS.get(mk.group(1)) != len(heads):
            bad(row, f'the summary does not give the count of the closing notes ({len(heads)})')
        # names, numbers and row numbers of the summary against the file
        both = rul + ' ' + why
        nname = nnum = nrow = 0
        for sp in sorted(set(SPAN.findall(both))):
            nname += 1
            if f'`{sp}`' not in whole_row:
                bad(row, f'the summary has words in code marks that the file does not hold: `{sp}`')
        for ref in sorted(set(re.findall(r'\bLR\d+\b|\bP2C-\d+(?: \([a-z]{1,2}\))?|\bG2R-\d+a?\b', both))):
            nrow += 1
            if not re.search(re.escape(ref) + r'(?!\d)', whole_row):
                bad(row, f'the summary names {ref}, which the file does not')
        for mm in re.finditer(r'(LR\d+) \(P2C-(\d+)', both):
            if mm.group(1) not in themap.get(int(mm.group(2)), set()):
                bad(row, f'the summary writes P2C-{mm.group(2)} beside {mm.group(1)}; the map gives '
                         f'{sorted(themap.get(int(mm.group(2)), []))}')
        stripped = re.sub(r'\bLR\d+\b|\bP2C-\d+\b|\bG2R-\d+a?\b|game-plan/rulings/LR\d+\.md|`[^`]*`', ' ', both)
        nums = set(DEC.findall(stripped)) | set(BIG.findall(stripped)) | {a for a, _ in UNIT.findall(stripped)}
        for num in sorted(nums):
            nnum += 1
            if not re.search(r'(?<![\w.])' + re.escape(num) + r'(?![\w]|\.\d)', whole_row):
                bad(row, f'the summary has a number that the file does not hold: {num}')
        for t in sorted(set(TIME.findall(both))):
            nnum += 1
            if not re.search(r'(?<![\d:])' + re.escape(t) + r'(?![\d:])', whole_row):
                bad(row, f'the summary has a time that the file does not hold: {t}')
        stats.append((row, len(line), len(rul), len(why), len(ftext), ftext.count('\n'), len(whole_row),
                      nname, nnum, nrow, len(pairs)))
    want = [f'LR{n}' for n in range(FIRST, LAST + 1)]
    if got != want:
        bad('rows.md', f'row numbers are {got}, wanted {want}')
    if say:
        print('  the two forms (P2C-132):')
        for (row, ln, lr, lw, fl, fn, wl, nname, nnum, nrow, npair) in stats:
            print(f'    {row}: file rulings/{row}.md {fl} characters on {fn} lines, the same letter for letter as '
                  f'src/ builds (the row on one line: {wl}); table row {ln} characters, its Ruling cell {lr} of '
                  f'{LIMIT}, its Why cell {lw}; looked for in the file: {nname} names in code marks, {nnum} numbers '
                  f'and times, {nrow} row and ruling numbers, {npair} pairs of row and ruling in the heads of the closing notes')
    return miss


def old_rows():
    """LR number -> the old row's line: LR95 to LR332 from v0, LR333 to LR477 from the writers' first sets."""
    rows = {}
    for line in V0_ROWS.read_text(encoding='utf-8').split('\n'):
        m = re.match(r'\| LR(\d+) \|', line)
        if m and len(line.split('|')) == 6:
            rows[int(m.group(1))] = line
    for f in sorted(ROUND7.glob('*rows_writer/rows.md')):
        for line in f.read_text(encoding='utf-8').split('\n'):
            m = re.match(r'\| LR(\d+) \|', line)
            if m:
                rows[int(m.group(1))] = line
    return rows


def check_notes(notes, whole_text, say=True):
    """notes.json: each note names an old row LR95 to LR477 and a new row of this set, each
    old word stands in the old row's Ruling cell, and each name in code marks is the new row's."""
    miss = []
    old = old_rows()
    seen = set()
    for k, nt in enumerate(notes, 1):
        tag = f'notes.json, note {k} ({nt.get("row")})'
        m = re.match(r'LR(\d+)$', nt.get('row', ''))
        if not m or not 95 <= int(m.group(1)) <= 477 or int(m.group(1)) not in old:
            miss.append(f'{tag}: the row is not an old row from LR95 to LR477')
            continue
        line = old[int(m.group(1))]
        cells = line.split('|')
        rul = cells[3] if len(cells) == 6 else ''
        note = nt.get('note', '')
        by = nt.get('by', '')
        if not re.match(r'LR51[12]\b', by) or not note.startswith(f'(Read with {by}') or ' of Dec 1, 2026: ' not in note[:90]:
            miss.append(f'{tag}: the note does not open "(Read with {by} ... of Dec 1, 2026: "')
        if not note.endswith('.)') or note.count('(') != note.count(')'):
            miss.append(f'{tag}: the note does not end ".)" or its brackets do not pair')
        if nt.get('where') != 'head':
            miss.append(f'{tag}: where is not "head"')
        for ch in ('|', '\n', '"', '\u2014', '\u2013', '\t'):
            if ch in note:
                miss.append(f'{tag}: the note holds a character a cell may not hold ({ch!r})')
        if note.count('`') % 2:
            miss.append(f'{tag}: an odd number of code marks')
        for w in nt.get('old', []):
            if w not in rul:
                miss.append(f'{tag}: old words not in the Ruling cell of the old row: {w[:60]}')
        for sp in set(SPAN.findall(note)):
            if f'`{sp}`' not in whole_text and sp not in whole_text:
                miss.append(f'{tag}: words in code marks that the new rows do not hold: `{sp}`')
        for num in set(DEC.findall(note)) | {a for a, _ in UNIT.findall(note)}:
            if not re.search(r'(?<![\w.])' + re.escape(num) + r'(?![\w]|\.\d)', whole_text):
                miss.append(f'{tag}: a number that the new rows do not hold: {num}')
        if (nt.get('row'), by) in seen:
            miss.append(f'{tag}: a second note of the same new row on the same old row')
        seen.add((nt.get('row'), by))
    if say:
        rows = sorted({nt.get('row') for nt in notes}, key=lambda r: int(r[2:]))
        print(f'  notes.json: {len(notes)} notes on {len(rows)} old rows ({", ".join(rows)}); '
              f'{sum(len(nt.get("old", [])) for nt in notes)} old wordings each found in its row')
    return miss


# Faults planted in the two forms. target: 'rows' the table, 511 or 512 a file, 'notes' the notes.
PLANTS2 = [
    ('a word changed in the file', 511, lambda t: t.replace('accepted', 'taken', 1)),
    ('a word added to the file', 512, lambda t: t.replace('(a) The rule goes by the plate.', '(a) The rule always goes by the plate.', 1)),
    ('the heading of the Why missing in the file', 512, lambda t: t.replace('\n## Why\n', '\n', 1)),
    ('the first line of the file changed', 511, lambda t: t.replace('# LR511. ', '# Row LR511. ', 1)),
    ('the sentence under the title missing', 511, lambda t: re.sub(r'\nThis is row LR511[^\n]*\n', '\n', t, count=1)),
    ('a summary over 1,500 characters', 'rows', lambda t: t.replace('(2) P2C-47, small answers to the tools.', '(2) P2C-47, small answers to the tools' + ', and more' * 40 + '.', 1)),
    ('the pointer missing from a Ruling cell', 'rows', lambda t: t.replace('This summary rules nothing by itself. Whole in game-plan/rulings/LR511.md.', 'This summary rules nothing by itself.', 1)),
    ('the pointer missing from a Why cell', 'rows', lambda t: t.replace('PROPOSAL of Project Planner. Whole in game-plan/rulings/LR512.md. |', 'PROPOSAL of Project Planner. |', 1)),
    ('a pointer to the other file', 'rows', lambda t: t.replace('This summary rules nothing by itself. Whole in game-plan/rulings/LR512.md.', 'This summary rules nothing by itself. Whole in game-plan/rulings/LR511.md.', 1)),
    ('a part not named in the summary', 'rows', lambda t: t.replace('(7) P2C-99, the eleventh stamp. ', '', 1)),
    ('parts out of order in the summary', 'rows', lambda t: t.replace('(6) P2C-114, the last-two-words glue and a no-break space. (7) P2C-117, the glue and the count after a separator dot.', '(7) P2C-117, the glue and the count after a separator dot. (6) P2C-114, the last-two-words glue and a no-break space.', 1)),
    ('a closing note not named in the summary', 'rows', lambda t: t.replace('; by LR491 (P2C-130) on (11)(d), (12)(d) and (12)(e)', '', 1)),
    ('a ruling written whole not named in the summary', 'rows', lambda t: t.replace('(17) P2C-193, pass 2: the rounds, the sliver rule, stamp 23, releases 5 and 6. ', '', 1)),
    ('a note of the second pass not named in the summary', 'rows', lambda t: t.replace('; by LR517 (P2C-192) on (15) and (16)', '', 1)),
    ('a number in the summary that the file does not hold', 'rows', lambda t: t.replace('21 keys change', '22 keys change', 1)),
    ('a row number in the summary that the file does not hold', 'rows', lambda t: t.replace('Changed by LR509 (P2C-110)', 'Changed by LR999 (P2C-110)', 1)),
    ('a name in code marks in the summary that the file does not hold', 'rows', lambda t: t.replace('`menu.store.achievement_task`', '`menu.store.achievement_goal`', 1)),
    ('a time in the summary that the file does not hold', 'rows', lambda t: t.replace('from 4:11 AM to 8:48 AM MT', 'from 4:11 AM to 8:49 AM MT', 1)),
    ('a fifth cell in a table row', 'rows', lambda t: t.replace('(2) P2C-43, keys', '(2) P2C-43 | keys', 1)),
    ('a line break in a table row', 'rows', lambda t: t.replace(' (2) P2C-43, keys', '\n(2) P2C-43, keys', 1)),
    ('a title in the table that is not the file\'s', 'rows', lambda t: t.replace('The words of the composed screens:', 'The words of the screens:', 1)),
    ('an old word that is not in its old row', 'notes', lambda ns: [dict(ns[0], old=['words that were never there'])] + ns[1:]),
    ('a note that names no row of this set', 'notes', lambda ns: [dict(ns[0], by='LR489', note=ns[0]['note'].replace('LR512', 'LR489', 1))] + ns[1:]),
    ('a note with a name the new rows do not hold', 'notes', lambda ns: [dict(ns[0], note=ns[0]['note'].replace('.)', ' and `menu.none.such`.)'))] + ns[1:]),
]


_PLANT_TEXT = None


def _plant_one(i):
    """One planted fault of PLANTS on a copy of the rows: 'same' if it could not be planted, else whether it was refused."""
    planted = PLANTS[i][1](_PLANT_TEXT)
    if planted == _PLANT_TEXT:
        return 'same'
    return 'refused' if check(planted, 'planted', say=False) else 'passed'


def main(argv):
    import json
    sys.path.insert(0, str(HERE))
    import build_rows
    rows_text = (HERE / 'rows.md').read_text(encoding='utf-8')
    files = {n: (HERE / 'rulings' / f'LR{n}.md').read_text(encoding='utf-8')
             for n in range(FIRST, LAST + 1) if (HERE / 'rulings' / f'LR{n}.md').exists()}
    src_rows = {n: build_rows.whole(n) for n in range(FIRST, LAST + 1)}
    notes_path = HERE / 'notes.json'
    notes = json.loads(notes_path.read_text(encoding='utf-8')) if notes_path.exists() else []

    form_miss = []
    text = joined_rows(files, lambda row, what: form_miss.append(f'{row}: {what}'))
    # 1. the file, joined into the row it was, checked as the row was
    miss = check(text, 'rulings/LR511.md and rulings/LR512.md, each joined into the row it was')
    miss += form_miss
    # 2. the file against src, and the table rows against the file
    miss += check_forms(rows_text, files, src_rows)
    # 3. the notes for old rows
    miss += check_notes(notes, text)

    unproved = []
    if '--quick' in argv:
        print(f'QUICK: the proof of the check was not run; {len(miss)} misses')
        for m_ in miss:
            print('  ' + m_)
        return 2
    # The rows are long since P2C-194 is whole in LR511, and one run of the check on a copy takes about
    # half a minute: the planted copies are checked side by side, each in a process of its own. A plant
    # is a function and is named to its process by its number in PLANTS.
    global _PLANT_TEXT
    _PLANT_TEXT = text
    import multiprocessing as mp
    with mp.get_context('fork').Pool(min(4, mp.cpu_count())) as pool:
        for what, res in zip((w for w, _ in PLANTS), pool.map(_plant_one, range(len(PLANTS)), chunksize=1)):
            if res == 'same':
                unproved.append(f'{what}: the fault could not be planted (the words it changes are not in the rows)')
            elif res == 'passed':
                unproved.append(f'{what}: planted and NOT refused')
    for what, target, plant in PLANTS2:
        if target == 'rows':
            planted = plant(rows_text)
            same, got = planted == rows_text, None if planted == rows_text else check_forms(planted, files, src_rows, say=False)
        elif target == 'notes':
            planted = plant(notes) if notes else notes
            same, got = planted == notes, None if planted == notes else check_notes(planted, text, say=False)
        else:
            planted = plant(files[target])
            same = planted == files[target]
            got = None if same else check_forms(rows_text, {**files, target: planted}, src_rows, say=False)
        if same:
            unproved.append(f'{what}: the fault could not be planted (the words it changes are not there)')
        elif not got:
            unproved.append(f'{what}: planted and NOT refused')
    total = len(PLANTS) + len(PLANTS2)
    print(f'  proof of the check: {total} faults planted in copies in memory ({len(PLANTS)} in the rows as they were, '
          f'{len(PLANTS2)} in the two forms and the notes), {total - len(unproved)} refused')
    for u in unproved:
        print('  PROOF FAILED: ' + u)
    if miss or unproved:
        print(f'MISSES: {len(miss)}')
        for m_ in miss:
            print('  ' + m_)
        return 1
    print('PASS: every check holds, 0 misses')
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
