#!/usr/bin/env python3
"""Check the two forms of row LR489 (P2C-132) and the notes for old rows.

    rulings/LR489.md   the row whole: checked as the row was (every check of the first form, on the text
                       with its line ends turned back into spaces), and against the source in src/
    rows.md            the table row: form, the summary's length and pointer, and its names, numbers and
                       row numbers against the file
    notes.json         the notes for old rows: form, the words that no longer hold found in the old row,
                       and each note's numbers, row numbers and words in code marks against the file
    late rulings       (ROWS-LATE-TASK.md) each ruling of build_rows.LATE is a source; its point in part D is
                       checked against the ruling's own file, letter by letter of its points (late()), the notes
                       it asks for stand at their points (LATE_NOTES), and no sentence that a late ruling
                       changed stands in the row (REFUSED)

Python 3 standard library only. Exit 0 only if every check holds.
Usage: python3 rows_check.py [rows.md [LR489.md [notes.json]]]   (prints; with no argument it also writes rows_check.txt)
"""
import json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import build_rows
R7 = '/home/user/workspace/dk_decisions/round7'
LEAD = R7 + '/lead'
NO = 489
# The ruling files this row is written from, and the two files that say how they are named and mapped.
GIVEN = [
    LEAD + '/g2/part2/SHARED.md',
    LEAD + '/g2/part2/PART2-RULING.md',
    LEAD + '/g2/part2/PART2-CORRECTIONS-1.md',
    LEAD + '/g2/part2/PART2-CORRECTIONS-2.md',
    LEAD + '/g2/RULINGS-G2.md',
    LEAD + '/integrate3/P2C-MAP.tsv',
] + [LEAD + '/' + x[3] for x in build_rows.LATE]          # the rulings laid after the row closed
# Where the old rows stand on this machine (for notes.json): the plan before the edits, and the first set's rows.
OLD_ROWS = ['/tmp/plan_stage1/v0/game-plan/LEAD-RULINGS.md', R7 + '/run_rows_writer/rows.md', R7 + '/menu_rows_writer/rows.md']
OPEN = 'STATED by Project Planner in '
CLOSE = 'PROPOSAL of Project Planner.'
POINTER = f'Whole in game-plan/rulings/LR{NO}.md.'
INTRO = f'This is row LR{NO} of `game-plan/LEAD-RULINGS.md` written on its own lines; nothing in it is reworded.'
UNK = 'Vampire Survivors and Survivor.io: UNKNOWN, not looked for.'
LOCAL = ['/home/user', 'dk_decisions', 'dk_compose', '/tmp/', 'lead_view']
BAD_LINK_WORDS = {'source', 'link', 'here', 'this', 'page'}
# The short names that must each stand as a numbered point.
P2C = (1, 4, 8, 9, 10, 11, 14, 15, 18, 19, 25, 27, 32, 33, 36, 57, 71, 75, 109, 120, 136) + tuple(int(x[0][4:]) for x in build_rows.LATE)
NAMES = ([f'S{i}' for i in range(1, 12)] + [f'N{i}' for i in range(1, 12)] + ['L1', 'L2'] +
         [f'P2-{i}' for i in range(1, 61)] + [f'P2C-{i}' for i in P2C])
# The points of the file in their order, as the summary must name them.
ORDER = (NAMES[:24] + ['How Part 2 is read'] + NAMES[24:84] + ['Section H', 'Section I'] + NAMES[84:])
# Numbers the writer worked out (READING.md (c) says how); they stand in no ruling file as written.
WORKED = {}
# The points above part D that a late ruling touches: (the point's short name, the late ruling, the letters the
# note names, and the note's opening words where they are not "Read with"). Each such point holds one
# "Read with <first row> (<ruling> ..." or "Changed by <first row> (<ruling> ..." note that names those letters.
LATE_NOTES = [
    ('P2-5', 'P2C-193', ['(ai)']),
    ('P2-13', 'P2C-193', ['(ae)', '(bl)']),
    ('P2-30', 'P2C-193', ['(bl)']),
    ('P2-50', 'P2C-193', ['(ai)', '(g)']),
    ('P2-52', 'P2C-193', ['(aa)', '(ab)', '(e)', '(ac)', '(ad)', '(ai)']),
    ('P2C-27', 'P2C-193', ['(aa)', '(ab)']),
    ('P2C-120', 'P2C-193', ['(ai)']),
    ('P2-5', 'P2C-194', ['(b) (18)'], 'Changed by'),      # the lead's word of 9:56 AM MT, Dec 2
    ('P2-13', 'P2C-194', ['(b) (11)']),
    ('P2-52', 'P2C-194', ['(b) (17)']),
    ('P2C-27', 'P2C-194', ['(b) (17)']),
    ('P2C-71', 'P2C-194', ['(b) (6)']),
    ('P2C-109', 'P2C-194', ['(b) (19)']),
    ('P2C-120', 'P2C-194', ['(b) (12)']),
]
# Sentences the row carried that a late ruling changed: changed where they stood, and refused from then on.
# {late ruling: [the old words, letter for letter]}. P2C-193 changed none (READING.md (c) 9). P2C-194 (b) changed
# seven: six places of P2C-193's own sentences in point (109), by its (17) and (5), and the note at P2C-27 (READING.md (c) 10).
REFUSED = {
    'P2C-193': [],
    'P2C-194': [
        "at rest a window's foot shows of a line of words none, or at least half of its capitals' height, so as a screen opens",
        "and its bound is the height of the row the top would cut, not the last row's, the least tail taking the cut row out of the window or leaving the cut in its padding",
        "the tail's bound, less than the height of the last row, is amended by (ac).",
        "the foot falls where it falls there",
        "the foot cuts where it falls, with no snap;",
        "and the layout's `note` says so in plain words.",
        "so its foot is fixed by the sliver rule first and its rows are counted in the room that remains",
    ],
}
# P2C-194: the lines of its point are rules of (b). Which parts of the ruling's file a line is read against, where
# that is more than the rule of its own number; and the rules of (b) that have no line, with where they went.
OWN = {'(b) (17)': [('b', 17), ('b', 21), ('b', 22)], '(b) (18)': [('b', 18), ('e', 28)]}
LEFT = {'P2C-194': {3: 'replaced by (17) and named in its line', 21: 'given with (17)', 22: 'given with (17)',
                    10: "the HUD's slot gaps, left to LR511", 15: 'a count that is void, left to LR511'}}
# Repo paths: the rulings name these files by a shorter or a local path; the row writes the repo path.
PATH_HEADS = ('research/round7/', 'game-plan/', 'references/')
# File names that stand in no ruling file's text: the ruling files themselves, and the list of stand-ins
# that the lead's ENDGAME.md names (`research/round7/compose/STAND-INS.md`).
NAMES_OF_FILES = ' '.join(os.path.basename(f) for f in GIVEN) + ' STAND-INS.md'
POINT_HEAD = r'(?:S|N|L|P2-|P2C-)\d+[ .,(]|How Part 2 is read|Section [HI] '


def corpus():
    return '\n'.join(open(f, encoding='utf-8').read() for f in GIVEN)


class Check:
    def __init__(self):
        self.C = corpus()
        self.Cn = re.sub(r'\s+', ' ', self.C)
        self.out, self.miss = [], 0
        self.nlinks = self.nnums = self.nticks = self.nquotes = self.nlr = 0
        self.paths = []

    def bad(self, where, msg):
        self.miss += 1
        self.out.append(f'MISS {where}: {msg}')

    # ---- style: holds for the whole row, the table row and a note alike
    def style(self, lr, line):
        bad = self.bad
        for ch, nm in (('\u2014', 'em dash'), ('\u2013', 'en dash'), ('\u201c', 'curly quote'), ('\u201d', 'curly quote'),
                       ('\u2018', 'curly quote'), ('\u2019', 'curly quote'), ('!', 'exclamation mark'), ('\t', 'tab')):
            if ch in line:
                bad(lr, f'{nm} in the text')
        if re.search(r'scrap(e|ed|es|ing)\b|crawl', line, re.I):
            bad(lr, 'banned word (scrape or crawl)')
        if re.search(r'\bUTC\b', line):
            bad(lr, 'UTC in the text')
        if re.search(r'\d{1,2}:\d\d (?:AM|PM)(?! MT)', line):
            bad(lr, 'a time with no MT after it')
        l0 = re.sub(r'"[^"]*"|`[^`]*`', '', line)
        l0 = re.sub(r'\b(?:Section|H and|A to) I\b', '', l0)   # section I of Part 2 is a name
        if re.search(r'\b(?:me|my|I|mine|tonight)\b', l0):
            bad(lr, "the lead's I, me, my or tonight left in the text outside a quotation")
        if line.count('`') % 2:
            bad(lr, 'odd number of backticks')
        l2 = re.sub(r'`[^`]*`', '', line)
        if l2.count('"') % 2:
            bad(lr, 'odd number of quotation marks outside code marks')
        if re.search(r'(?<![\*\w])\*[^\s*][^*\n]*\*(?!\*)', l2) or \
           re.search(r'(?<![\w/])_[^\s_][^_\n]*_(?![\w/])', l2):
            bad(lr, 'italics (a * or _ pair outside code marks)')
        if '  ' in line:
            bad(lr, 'double space')
        for w in LOCAL:
            if w in line:
                bad(lr, f'a path on this machine, not in the repo: {w}')
        bare = re.sub(r'\]\([^)\s]+\)', '', line)
        if re.search(r'https?://', bare):
            bad(lr, 'bare address outside a Markdown link')

    # ---- the row whole (the text of rulings/LR489.md with its line ends as spaces): checked as the row was
    def whole(self, lr, point, ruling, why):
        bad, C, Cn = self.bad, self.C, self.Cn
        line = f'| {lr} | {point} | {ruling} | {why} |'
        if line.count('|') != 5:
            bad(lr, 'a | inside the title, the Ruling or the Why: the row would not have four cells')
        for name, cell in (('title', point), ('Ruling', ruling), ('Why', why)):
            if not cell:
                bad(lr, f'{name} is empty')
        if not why.startswith(OPEN):
            bad(lr, 'Why does not open with "STATED by Project Planner in"')
        if not re.match(r'STATED by Project Planner in [^(]+, (Nov 30|Dec 1), 2026, \d{1,2}:\d\d [AP]M MT \(`research/round7/lead/', why):
            bad(lr, 'Why does not open with the file of rulings, its date, its time and its repo path')
        if not why.endswith(CLOSE):
            bad(lr, 'Why does not end with "PROPOSAL of Project Planner."')
        has_link = re.search(r'\]\(https?://', why) is not None
        if not (has_link or UNK in why or 'Vampire Survivors' in why or 'Survivor.io' in why):
            bad(lr, 'Why has no link, no UNKNOWN sentence and names neither game')
        self.style(lr, line)
        l2 = re.sub(r'`[^`]*`', '', line)
        # links: address letter for letter in the ruling files; words are a name
        for text, url in re.findall(r'\[([^\]]+)\]\(([^)\s]+)\)', line):
            self.nlinks += 1
            if url not in C:
                bad(lr, f'link address not in the ruling files: {url}')
            if text.strip().lower() in BAD_LINK_WORDS or text.startswith('http'):
                bad(lr, f'link words are not a name: [{text}]')
        # the numbered points: 1 to n in order, and every short name once as a point
        nums = [int(x) for x in re.findall(r'(?:^| )\((\d+)\) (?=' + POINT_HEAD + ')', ruling)]
        if nums != list(range(1, len(nums) + 1)):
            bad(lr, 'the numbered points do not run 1, 2, 3 on in order')
        for nm in NAMES:
            k = len(re.findall(r' \(\d+\) ' + re.escape(nm) + r'(?=[ .,(])', ' ' + ruling))
            if k != 1:
                bad(lr, f'short name {nm} stands as a numbered point {k} times, not once')
        # row numbers named
        for n in re.findall(r'\bLR(\d+)\b', line):
            self.nlr += 1
            # a row the ruling files or the map name; a row of the first set that the ruling files name by its
            # short name (run answers R<k>: LR = 333 + k; menu answers M<k>: LR = 377 + k); LR367, the second row
            # that uses rule PN (read in the plan, game-plan/SCREENS-run.md line 89, READING.md (c) 7);
            # or a row of the close that the lead's table in ROWS-TASK-2.md gives (LR478 to LR512)
            k = int(n)
            short = ((333 < k <= 377 and re.search(r'\bR%d\b' % (k - 333), C))
                     or (377 < k <= 457 and re.search(r'\bM%d\b' % (k - 377), C)))
            if not (re.search(r'LR' + n + r'(?!\d)', C) or short or k == 367 or 478 <= k <= 512):
                bad(lr, f'row number that no ruling file and no line of the map names: LR{n}')
        # words in quotation marks stand letter for letter in the ruling files
        for q in re.findall(r'"([^"]+)"', l2):
            self.nquotes += 1
            if q not in Cn:
                bad(lr, f'quoted words not in the ruling files: "{q[:70]}"')
        # words in code marks stand in the ruling files, or are a repo path
        for t in re.findall(r'`([^`]+)`', line):
            self.nticks += 1
            if t.startswith(PATH_HEADS):
                if t not in self.paths:
                    self.paths.append(t)
                tail = t.rstrip('/').split('/')[-1]
                if tail not in C + NAMES_OF_FILES:
                    bad(lr, f'file name not in the ruling files: {t}')
            elif t not in C:
                bad(lr, f'words in code marks not in the ruling files: `{t}`')
        # numbers in the Ruling and the Why
        for name, cell in (('Ruling', ruling), ('Why', why)):
            for num, unit, kind in numbers(cell):
                self.nnums += 1
                if num in WORKED:
                    continue
                if kind == 'unit':
                    pat = r'(?<![\d.,])' + re.escape(num) + r'\s?' + re.escape(unit) + r'(?!\w)'
                    if not re.search(pat, Cn) and not re.search(r'(?<![\d.,])' + re.escape(num) + r'(?![\d])', Cn):
                        bad(lr, f'{name}: number with unit not in the ruling files: {num} {unit}')
                elif kind == 'decimal':
                    if not re.search(r'(?<![\d.])' + re.escape(num) + r'(?![\d])', Cn):
                        bad(lr, f'{name}: bare decimal not in the ruling files: {num}')
                elif not re.search(r'(?<![\d,])' + re.escape(num) + r'(?![\d])', Cn):
                    bad(lr, f'{name}: whole number not in the ruling files: {num}')
        return len(nums)


def numbers(cell):
    """(number, unit, kind) for every number of a text: with a unit, a bare decimal, a whole number of two digits or more."""
    c1 = re.sub(r'\]\([^)\s]+\)', ']', cell)          # link addresses are checked apart
    c1 = re.sub(r' \(\d+\) (?=' + POINT_HEAD + ')', ' ', ' ' + c1)
    got = [(n, u, 'unit') for n, u in re.findall(r'(?<![\w.,/-])(\d[\d,]*(?:\.\d+)?)\s?(L|s|px|pt|%|degrees|dE)(?![\w])', c1)]
    got += [(n, '', 'decimal') for n in re.findall(r'(?<![\w.,/-])\d+\.\d+(?![\w.]|\s?(?:L|s|px|pt|%|degrees)\b)', c1)]
    c3 = re.sub(r'LR\d+', '', c1)
    got += [(n, '', 'whole') for n in re.findall(r'(?<![\w.,/-])\d{1,3}(?:,\d{3})+(?!\w|,\d)|(?<![\w.,/-])\d{2,}(?![,.:]\d|\w)', c3)]
    return got


def read_file(path, ck):
    """The file of the whole row: (title, the Ruling's paragraphs, the Why's paragraphs), or None on a miss of form."""
    lr = f'rulings/LR{NO}.md'
    text = open(path, encoding='utf-8').read()
    if not text.endswith('\n') or text.endswith('\n\n'):
        ck.bad(lr, 'the file does not end with exactly one line end')
    if re.search(r'[ \t]\n', text) or '\n\n\n' in text or '\r' in text:
        ck.bad(lr, 'a space at a line\'s end, two empty lines together, or a carriage return')
    paras = text.rstrip('\n').split('\n\n')
    if len(paras) < 6 or '## Ruling' not in paras or '## Why' not in paras:
        ck.bad(lr, 'the file has not its five parts (first line, one sentence, ## Ruling, ## Why)')
        return None
    m = re.match(r'^# LR%d\. (.+)$' % NO, paras[0])
    if not m:
        ck.bad(lr, f'the first line is not "# LR{NO}. <the row\'s title>"')
    if paras[1] != INTRO:
        ck.bad(lr, 'the second paragraph is not the one sentence that says what the file is')
    if paras[2] != '## Ruling':
        ck.bad(lr, '"## Ruling" is not the third paragraph')
    w = paras.index('## Why')
    ruling, why = paras[3:w], paras[w + 1:]
    if any(x.startswith('#') for x in ruling + why):
        ck.bad(lr, 'a heading line beyond the three the form has')
    # every numbered point is a paragraph of its own: it starts one, and no second point stands inside it
    for x in ruling:
        inside = re.findall(r'(?:^|[ \n])\(\d+\) (?=' + POINT_HEAD + ')', x)
        if len(inside) > 1 or (inside and not re.match(r'\(\d+\) ', x)):
            ck.bad(lr, f'a numbered point is not a paragraph of its own: {x[:50]}')
    return (m.group(1) if m else ''), ruling, why


def flat(paras):
    return ' '.join(x.replace('\n', ' ') for x in paras)


def expand(summary):
    """The short names the summary names, in its order, with every "X to Y" written out."""
    names = []
    tok = r'(?:S|N|L|P2-|P2C-)\d+'
    for m in re.finditer(r'(' + tok + r') to (' + tok + r')|(' + tok + r')|(How Part 2 is read)|Section ([HI])\b', summary):
        if m.group(1):
            head = re.match(r'P2C-|P2-|S|N|L', m.group(1)).group(0)
            a, b = int(m.group(1)[len(head):]), int(m.group(2)[len(head):])
            names += [f'{head}{i}' for i in range(a, b + 1)] if m.group(2).startswith(head) else ['?']
        elif m.group(3):
            names.append(m.group(3))
        elif m.group(4):
            names.append(m.group(4))
        else:
            names.append('Section ' + m.group(5))
    return names


def table_row(path, ck, title, ruling, why, npoints):
    """rows.md: the table row with the summary (P2C-132 (b))."""
    lr = 'rows.md'
    lines = open(path, encoding='utf-8').read().split('\n')
    if lines and lines[-1] == '':
        lines = lines[:-1]
    if len(lines) != 1:
        ck.bad(lr, f'{len(lines)} lines, not the one row LR{NO}')
        return 0, 0
    line = lines[0]
    if not line.startswith(f'| LR{NO} | ') or not line.endswith(' |'):
        ck.bad(lr, f'the line does not start with "| LR{NO} | " and end with " |"')
    parts = line.split('|')
    if len(parts) != 6 or parts[0] != '' or parts[5] != '':
        ck.bad(lr, f'{len(parts) - 2} cells, not 4')
        return len(line), 0
    no, point, summ, wshort = (x.strip() for x in parts[1:5])
    ck.style(lr, line)
    if len(line) > 12000:
        ck.bad(lr, f'the row is {len(line)} characters, over 12,000')
    if point != title:
        ck.bad(lr, 'the Point cell is not the title on the file\'s first line')
    if len(summ) > 1500:
        ck.bad(lr, f'the summary is {len(summ)} characters, over 1,500')
    if not summ.endswith(POINTER):
        ck.bad(lr, f'the summary does not end "{POINTER}"')
    if not wshort.startswith(OPEN) or not wshort.endswith(CLOSE + ' ' + POINTER):
        ck.bad(lr, 'the Why cell does not open "STATED by Project Planner in" and end with the closing words and the pointer')
    whole = ruling + ' ' + why
    # names: the summary names every point of the file, and no other, in the file's order
    got = expand(summ.split(' A point that a later ruling')[0])
    got = [x for i, x in enumerate(got) if x not in got[:i]]          # a name said twice counts once, at its first place
    in_file = re.findall(r'(?:^| )\(\d+\) (S\d+|N\d+|L\d+|P2-\d+|P2C-\d+|How Part 2 is read|Section [HI])(?=[ .,(])', ruling)
    if in_file != ORDER:
        ck.bad(lr, 'the points of the file are not the wanted names in their order')
    if got != in_file:
        d = [x for x in in_file if x not in got] + [x for x in got if x not in in_file]
        ck.bad(lr, 'the summary does not name the points of the file in the file\'s order' + (': ' + ', '.join(d[:8]) if d else ''))
    # numbers: the count of points, the four ranges of points, any other number
    m = re.search(r'The row has (\d+) points in four parts', summ)
    if not m or int(m.group(1)) != npoints:
        ck.bad(lr, f'the summary\'s count of points is not the file\'s {npoints}')
    rng = [(int(a), int(b or a)) for a, b in re.findall(r'\(points? (\d+)(?: to (\d+))?\)', summ)]
    pos = {nm: i + 1 for i, nm in enumerate(in_file)}
    late0 = pos.get(build_rows.LATE[0][0], 0)
    want = [(pos.get('S1'), pos.get('L2')), (pos.get('How Part 2 is read'), pos.get('Section I')),
            (pos.get('P2C-1'), late0 - 1), (late0, len(in_file))]
    for name, _t, first, _f, letters, labels, count in build_rows.LATE:
        if not re.match(r'%d (points|rules)\b' % len(labels), count) or f'{name} ({count})' not in summ or 'whole in ' + first + '.' not in summ:
            ck.bad(lr, f'the summary does not give {name} with its {len(labels)} lines ({count}) and its first row {first}')
    if rng != want:
        ck.bad(lr, f'the summary\'s ranges of points {rng} are not the file\'s {want}')
    counted = {str(npoints)} | {str(x) for r in rng for x in r}
    rest = re.sub(r'(?:S|N|L|P2-|P2C-)\d+', '', summ.replace(POINTER, '')) + ' ' + re.sub(r'`[^`]*`', '', wshort.replace(POINTER, ''))
    nn = 0
    for num, unit, kind in numbers(rest):
        nn += 1
        if num not in counted and not re.search(r'(?<![\d,.])' + re.escape(num) + r'(?![\d])', whole):
            ck.bad(lr, f'a number of the table row that the file does not hold: {num} {unit}'.rstrip())
    for t in re.findall(r'\d{1,2}:\d\d [AP]M MT|(?:Nov|Dec) \d+, 2026', summ + ' ' + wshort):
        if t not in whole:
            ck.bad(lr, f'a time or a day of the table row that the file does not hold: {t}')
    # row numbers and words in code marks stand in the file
    for n in set(re.findall(r'\bLR\d+\b', line)):
        if n != f'LR{NO}' and n not in whole:
            ck.bad(lr, f'a row number of the table row that the file does not name: {n}')
    for t in re.findall(r'`([^`]+)`', line):
        if t not in whole:
            ck.bad(lr, f'words in code marks that the file does not hold: `{t}`')
    return len(line), len(summ)


def depth0(text):
    """The text with everything inside round brackets blanked, so that a full stop inside brackets is not seen."""
    out, d = [], 0
    for ch in text:
        if ch == '(':
            d += 1
        out.append(ch if d == 0 else '_')
        if ch == ')':
            d = max(0, d - 1)
    return ''.join(out)


def late(ck, rp, wp):
    """Part D: each ruling laid after the row closed, against the ruling's own file (ROWS-LATE-TASK.md)."""
    ruling_all = flat(rp)
    nsent = nwhy = 0
    SRC = {x[0]: open(LEAD + '/' + x[3], encoding='utf-8').read() for x in build_rows.LATE}
    for li, (name, time, first, rel, letters, labels, _count) in enumerate(build_rows.LATE):
        w = f'late {name}'
        src = SRC[name]
        # a sentence that a later late ruling changed where it stood names that ruling, and may give its words in
        # code marks: they are read against the later ruling's file
        later = [x[0] for x in build_rows.LATE[li + 1:]]
        head = src.split('\n')[0]
        if not head.startswith(f'{name} ({time[:-3]})'):
            ck.bad(w, f"the ruling's file does not open with {name} and the time {time}")
        if 'PROPOSAL of Project Planner.' not in head:
            ck.bad(w, "the ruling's head does not say PROPOSAL of Project Planner")
        m = re.search(r'\(rows ([^;)]*)[;)]', head)
        rows = m.group(1).split(', ') if m else []
        if not rows or rows[0] != first or f'LR{NO}' not in rows[1:]:
            ck.bad(w, f"the ruling's head does not give {first} first and LR{NO} after it")
        mp = [l.split('\t') for l in open(LEAD + '/integrate3/P2C-MAP.tsv', encoding='utf-8').read().split('\n') if l.startswith(name + '\t')]
        if len(mp) != 1 or mp[0][2] != first or f'LR{NO}' not in mp[0][3].split(', '):
            ck.bad(w, f"the map's line does not give {first} under row and LR{NO} under also")
        # the points of the ruling's file, and those whose heads name this row
        pts, mine = {}, []
        for l in src.split('\n')[1:]:
            m = re.match(r'- \(([a-z]{1,2})\) ', l)
            if not m:
                continue
            pts[m.group(1)] = l
            hm = re.search(r'\(((?:LR\d+)(?:[^()]|\([^()]*\))*)\)', l)
            if hm and re.search(r'\bLR%d\b' % NO, hm.group(1)):
                mine.append(m.group(1))
        if mine != letters:
            ck.bad(w, f"the points whose heads name LR{NO} are {', '.join(mine)}; build_rows.LATE has {', '.join(letters)}")
        # the ruling's point in the file of the row: its head, then one line a letter, in the ruling's order
        par = [x for x in rp if re.match(r'\(\d+\) ' + re.escape(name) + r'[ ,(]', x)]
        if len(par) != 1:
            ck.bad(w, f'{name} is not one numbered point of the file')
            continue
        lines = par[0].split('\n')
        if first not in lines[0] or time not in lines[0] or 'whole in ' + first not in lines[0]:
            ck.bad(w, f"the point's head does not give the time {time} and say that {first} has the ruling whole")
        LAB = r'(\([a-z]{1,2}\)(?: \(\d+\))?) '
        got = [re.match(LAB, l).group(1) if re.match(LAB, l) else '?' for l in lines[1:]]
        if got != labels:
            ck.bad(w, f"the point's lines are {', '.join(got)}, not one a label in the ruling's order")
        # the rules of a point with numbered parts, and that every one of them has a line or a place in LEFT
        rules = {}
        for x in letters:
            if any(re.fullmatch(r'\(%s\) \(\d+\)' % x, lab) for lab in labels):
                rules[x] = parts(pts.get(x, ''))
                have = sorted([int(lab.split('(')[2][:-1]) for lab in labels if lab.startswith(f'({x}) (')] + list(LEFT.get(name, {})))
                if have != sorted(rules[x]):
                    ck.bad(w, f"the rules of ({x}) with a line or a place in LEFT are not the ruling's {len(rules[x])}: {have}")
        def own_of(lab):
            m2 = re.fullmatch(r'\(([a-z]{1,2})\)(?: \((\d+)\))?', lab)
            if not m2.group(2):
                return pts.get(m2.group(1), '')
            out = []
            for px, k in OWN.get(lab, [(m2.group(1), int(m2.group(2)))]):
                if px not in rules:
                    rules[px] = parts(pts.get(px, ''))
                out.append(rules[px].get(k, ''))
            return ' '.join(out)
        for l in lines[1:]:
            m = re.match(LAB, l)
            if not m or m.group(1) not in labels:
                continue
            x, own = m.group(1)[1:-1], own_of(m.group(1))
            if not own:
                ck.bad(w, f"({x}): the ruling's file has no such point or rule")
                continue
            nsent += 1
            body = depth0(l[m.end():])
            if not body.endswith('.') or re.search(r'[.?] ', body):
                ck.bad(w, f'({x}) is not one sentence')
            if m.group(1).count('(') == 1:
                title = own[len(f'- ({x}) '):].split(' (LR')[0]
                if not l[m.end():].startswith(title.split(',')[0].split(' (')[0]):
                    ck.bad(w, f"({x}) does not open with the point's own name: {title[:50]}")
            if 'Read with' in l or 'Changed by' in l:
                ck.bad(w, f'({x}) holds a note; a note stands at the point above that it touches')
            l = re.sub(r'\(\d+\)', '', l)          # a rule named by its number is no number of the sentence
            for num, unit, kind in numbers(l):
                if not re.search(r'(?<![\d,.])' + re.escape(num) + r'(?![\d])', own):
                    ck.bad(w, f"({x}): a number that the ruling's point ({x}) does not hold: {num} {unit}".rstrip())
            for t in re.findall(r'`([^`]+)`', l):
                if not marked(t, own) and not any(n2 in l and marked(t, SRC[n2]) for n2 in later):
                    ck.bad(w, f"({x}): words in code marks that the ruling's point ({x}) does not hold in code marks: `{t}`")
            for t in re.findall(r'\d{1,2}:\d\d [AP]M MT', l):
                if t not in own and t[:-3] not in own:
                    ck.bad(w, f"({x}): a time that the ruling's point ({x}) does not hold: {t}")
            for lab in ('MEASURED', 'STATED', 'UNKNOWN', 'PROPOSAL'):
                if lab in l and lab not in own:
                    ck.bad(w, f"({x}): the label {lab} is not in the ruling's point ({x})")
        # the Why: a paragraph for a letter names a letter of this row, and its numbers and words stand in that point
        for x in [l for p in wp for l in p.split('\n')]:
            m = re.match(re.escape(name) + r' (\([a-z]{1,2}\)(?: \(\d+\))?): ', x)
            if not m:
                continue
            if m.group(1) not in labels:
                ck.bad(w, f'the Why gives a reason for {m.group(1)}, which is no line of this row')
                continue
            own = own_of(m.group(1))
            x = re.sub(r'\(\d+\)', '', x)
            for num, unit, kind in numbers(x):
                if not re.search(r'(?<![\d,.])' + re.escape(num) + r'(?![\d])', own):
                    ck.bad(w, f"Why {m.group(1)}: a number that the ruling's point does not hold: {num} {unit}".rstrip())
            nwhy += 1
            for t in re.findall(r'`([^`]+)`', x):
                if not marked(t, own):
                    ck.bad(w, f"Why {m.group(1)}: words in code marks that the ruling's point does not hold in code marks: `{t}`")
            for t in re.findall(r'\d{1,2}:\d\d [AP]M MT', x):
                if t not in own and t[:-3] not in own:
                    ck.bad(w, f"Why {m.group(1)}: a time that the ruling's point does not hold: {t}")
            for lab in ('MEASURED', 'STATED'):
                if lab in x and lab not in own:
                    ck.bad(w, f"Why {m.group(1)}: the label {lab} is not in the ruling's point")
        # the notes at the points above
        for pname, rname, ls, *form in LATE_NOTES:
            form = form[0] if form else 'Read with'
            if rname != name:
                continue
            par2 = [p for p in rp if re.match(r'\(\d+\) ' + re.escape(pname) + r'[ .,(]', p)]
            notes_ = re.findall(form + ' ' + first + r' \(' + re.escape(name) + r'\b.*?\.\)', flat(par2)) if par2 else []
            if len(notes_) != 1:
                ck.bad(w, f'{pname} holds {len(notes_)} notes "{form} {first} ({name} ...", not one')
                continue
            for x in ls:
                if x not in notes_[0]:
                    ck.bad(w, f"{pname}'s note does not name {x}")
            if time not in notes_[0]:
                ck.bad(w, f"{pname}'s note does not give the ruling's time {time}")
        named = [x[0] for x in LATE_NOTES if x[1] == name]
        for p in rp:
            m = re.match(r'\(\d+\) (S\d+|N\d+|L\d+|P2-\d+|P2C-\d+|How Part 2 is read|Section [HI])(?=[ .,(])', p)
            if m and m.group(1) not in [x[0] for x in build_rows.LATE] and name in p and m.group(1) not in named:
                ck.bad(w, f'{m.group(1)} names {name} and is not in LATE_NOTES')
        # sentences the ruling changed: refused
        for old in REFUSED.get(name, []):
            if old in ruling_all or old in flat(wp):
                ck.bad(w, f'a sentence that {name} changed still stands in the row: {old[:60]}')
    return nsent, nwhy


def parts(point):
    """The numbered parts of a point of a ruling's file: {number: text}. A part opens after a full stop (or the
    head's closing bracket) with its number in brackets and a capital, and the numbers run 1, 2, 3 on."""
    out, want, pos, starts = {}, 1, 0, []
    while True:
        m = re.search(r'(?<=[.)]) \(%d\) (?=[A-Z`])' % want, point[pos:])
        if not m:
            break
        starts.append((want, pos + m.start()))
        pos += m.end()
        want += 1
    for i, (k, a) in enumerate(starts):
        out[k] = point[a:starts[i + 1][1] if i + 1 < len(starts) else len(point)]
    return out


def marked(t, own):
    """Words in code marks stand in the ruling's point in code marks, whole, or as the file name of a path there."""
    return any(t == u or u.endswith('/' + t) for u in re.findall(r'`([^`]+)`', own))


def old_rows():
    rows = {}
    for f in OLD_ROWS:
        if not os.path.exists(f):
            continue
        for l in open(f, encoding='utf-8').read().split('\n'):
            m = re.match(r'^\| (LR\d+) \| ', l)
            if m and l.count(' | ') >= 3:
                rows[m.group(1)] = l
    return rows


def notes(path, ck, ruling, why):
    """notes.json: the notes for old rows (the form of part8_rows_writer/notes_apply.py)."""
    lr = 'notes.json'
    try:
        data = json.load(open(path, encoding='utf-8'))
    except Exception as e:
        ck.bad(lr, f'not read as JSON: {e}')
        return 0, 0
    rows, whole, seen, nold = old_rows(), ruling + ' ' + why, [], 0
    for e in data:
        row = e.get('row', '?')
        w = f'notes.json {row}'
        if set(e) - {'row', 'by', 'note', 'where', 'old', 'from'} or not all(k in e for k in ('row', 'by', 'note', 'where')):
            ck.bad(w, 'keys are not row, by, note, where (and old, from)')
            continue
        if not re.fullmatch(r'LR\d+', row) or not 95 <= int(row[2:]) <= 477:
            ck.bad(w, 'the row is not one of LR95 to LR477')
        if row in seen:
            ck.bad(w, 'two notes for one row')
        seen.append(row)
        note = e['note']
        if e['where'] != 'head' or f'LR{NO}' not in e['by']:
            ck.bad(w, f'where is not head, or by does not name LR{NO}')
        if not re.match(r'\((Changed by|Read with) [^:]*LR%d\b' % NO, note) or not note.endswith('.)') or '|' in note or '\n' in note:
            ck.bad(w, f'the note does not open "(Changed by" or "(Read with" with LR{NO} before its colon, or does not end ".)"')
        if note.count('(') != note.count(')'):
            ck.bad(w, 'brackets of the note do not pair')
        ck.style(w, note)
        if row not in rows:
            ck.bad(w, 'the old row was not found on this machine')
            continue
        for o in e.get('old', []):
            nold += 1
            if rows[row].count(o) != 1:
                ck.bad(w, f'words that no longer hold stand {rows[row].count(o)} times in the old row, not once: {o[:60]}')
        # what the note says is in the file: numbers, row numbers, short names, words in code marks
        for num, unit, kind in numbers(note):
            if not re.search(r'(?<![\d,.])' + re.escape(num) + r'(?![\d])', whole) and num != '2026':
                ck.bad(w, f'a number of the note that the file does not hold: {num} {unit}'.rstrip())
        for n in set(re.findall(r'\bLR\d+\b', note)):
            if n != f'LR{NO}' and n not in whole:
                ck.bad(w, f'a row number of the note that the file does not name: {n}')
        for n in set(re.findall(r'\b(?:S|N|L|P2-|P2C-)\d+\b', note)):
            if n not in ORDER and n not in whole:
                ck.bad(w, f'a short name of the note that the file does not hold: {n}')
        for t in re.findall(r'`([^`]+)`', note):
            if t not in whole and t not in rows[row]:
                ck.bad(w, f'words in code marks that neither the file nor the old row holds: `{t}`')
    return len(data), nold


def main(argv):
    p_rows = argv[0] if len(argv) > 0 else os.path.join(HERE, 'rows.md')
    p_file = argv[1] if len(argv) > 1 else os.path.join(HERE, 'rulings', f'LR{NO}.md')
    p_notes = argv[2] if len(argv) > 2 else os.path.join(HERE, 'notes.json')
    ck = Check()
    out = ck.out
    got = read_file(p_file, ck)
    npoints = nline = nsum = nnotes = nold = 0
    if got:
        title, rp, wp = got
        ruling, why = flat(rp), flat(wp)
        npoints = ck.whole(f'LR{NO} whole', title, ruling, why)
        # the file against the source: the same words, only spaces turned into line ends
        n, src_r, src_w, summary = build_rows.built()
        nlate, nlwhy = late(ck, rp, wp)
        if title != build_rows.POINT or ruling != ' '.join(src_r) or why != ' '.join(src_w):
            ck.bad(f'rulings/LR{NO}.md', 'the file, with its line ends as spaces, is not the row as build_rows.py builds it from src/')
        if [x.replace('\n', ' ') for x in rp] != src_r or [x.replace('\n', ' ') for x in wp] != src_w:
            ck.bad(f'rulings/LR{NO}.md', 'the paragraphs are not the items of the source, one a paragraph')
        nline, nsum = table_row(p_rows, ck, title, ruling, why, npoints)
        if os.path.exists(p_notes):
            nnotes, nold = notes(p_notes, ck, ruling, why)
        out.append(f'rulings/LR{NO}.md: {len(rp)} paragraphs in the Ruling, {len(wp)} in the Why; numbered points: {npoints}; '
                   f'short names wanted as points: {len(NAMES)} (S1 to S11, N1 to N11, L1, L2, P2-1 to P2-60, {len(P2C)} P2C names); '
                   'the other points are How Part 2 is read, Section H and Section I')
        out.append(f'the row whole, line ends as spaces: Ruling {len(ruling)} characters, Why {len(why)} characters; equal to the source: '
                   + ('yes' if not any('as build_rows.py builds it' in x for x in out) else 'NO'))
        out.append(f'links checked: {ck.nlinks}; numbers checked in the Ruling and the Why (with a unit, bare decimals, whole numbers of two digits or more): {ck.nnums}; '
                   f'words in code marks checked: {ck.nticks}; quotations checked letter for letter: {ck.nquotes}; row numbers named: {ck.nlr}')
        out.append('numbers worked out by the writer and let through (READING.md (c)): ' + (', '.join(f'{k} ({v})' for k, v in WORKED.items()) or 'none'))
        out.append('repo paths written for files the rulings name by a shorter path (file name checked): ' + ', '.join(sorted(ck.paths)))
        out.append('late rulings (part D): ' + '; '.join(f'{x[0]} of {x[1]}, first row {x[2]}, points that name LR{NO}: {", ".join(x[4])}, lines: {len(x[5])}' for x in build_rows.LATE)
                   + f'; {nlate} sentences and {nlwhy} lines of the Why, each against its own point of the ruling\'s file (numbers, times, labels, words in code marks); '
                   f'notes at the points above: {len(LATE_NOTES)}; sentences refused: {sum(len(v) for v in REFUSED.values())}')
        out.append(f'rows.md: 1 row of {nline} characters; summary {nsum} characters (at most 1,500); its names, numbers, times, row numbers and words in code marks checked against the file')
        out.append(f'notes.json: {nnotes} notes, one a row; {nold} quotations of old rows found once each in the old row; each note\'s numbers, row numbers, short names and words in code marks checked against the file'
                   if os.path.exists(p_notes) else 'notes.json: none')
    out.append('ruling files: ' + ', '.join(os.path.relpath(f, R7) for f in GIVEN))
    out.append(f'misses: {ck.miss}')
    out.append('RESULT: ' + ('PASS' if ck.miss == 0 else 'FAIL'))
    text = '\n'.join(out) + '\n'
    sys.stdout.write(text)
    if not argv:
        open(os.path.join(HERE, 'rows_check.txt'), 'w', encoding='utf-8').write(text)
    return 0 if ck.miss == 0 else 1


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
