#!/usr/bin/env python3
"""Check of rows.md (LR333, LR334 to LR377, LR458). Python 3 standard library only.
Exit 0 only if every check holds. Prints each miss with the row's number.

Usage: python3 rows_check.py [-v] [rows.md]   (output is kept in rows_check.txt; -v lists every number checked)
"""
import os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
VERBOSE = '-v' in sys.argv[1:]
ARGS = [a for a in sys.argv[1:] if a != '-v']
ROWS = ARGS[0] if ARGS else os.path.join(HERE, 'rows.md')
LEAD = '/home/user/workspace/dk_decisions/round7/lead/'
G23 = LEAD + 'g23/'
DRAFT = '/home/user/workspace/dk_compose/list/answers_run_draft.md'
PRACTICE = '/home/user/workspace/dk_decisions/round7/run_practice_reader/practice.md'
BOARDS = [G23 + 'RULING-BOARDS-%d.md' % i for i in range(2, 8)] + [G23 + 'RULING-WIDTHS.md']

# The ruling files and drafts each row was written from (the task file's table).
SOURCES = {
    333: [G23 + 'RULING.md', LEAD + 'RULINGS-6.md'] + BOARDS + [G23 + 'RULING-D.md'],
    458: [G23 + 'RULING-D.md', LEAD + 'RULINGS-6.md', G23 + 'RULING-WIDTHS.md'],
}
for n in range(334, 378):
    SOURCES[n] = [LEAD + 'RULINGS-6.md', DRAFT, PRACTICE]
# Files whose links a row may carry (the ruling files given, and the practice file the rulings cite).
LINK_FILES = [G23 + 'RULING.md', LEAD + 'RULINGS-6.md', G23 + 'RULING-D.md', PRACTICE, DRAFT]
EXPECTED = [333] + list(range(334, 378)) + [458]

END = 'PROPOSAL of Project Planner.'
UNKNOWN = 'Vampire Survivors and Survivor.io: UNKNOWN, not looked for.'
GAMES = ('Vampire Survivors', 'Survivor.io')
BANNED = re.compile(r'scrap(e|es|ed|er|ing)\b|crawl', re.I)
EM_DASH = '\u2014'
BRANDON_LR339 = 'Brandon, about 12:24 PM MT, Nov 29, 2026: "Pick the Recommended view size for the Round 5 run screens"'

_cache = {}
def text_of(path):
    if path not in _cache:
        _cache[path] = open(path, encoding='utf-8').read()
    return _cache[path]

def corpus(n):
    return '\n'.join(text_of(p) for p in SOURCES[n])

NUM = r'\d+(?:,\d{3})*(?:\.\d+)?'
UNIT_RE = re.compile(r'(?<![\w.,])(' + NUM + r')(\s?)(L/s|L|s|px|pt|%|degrees)(?![A-Za-z0-9])')
LIST_RE = re.compile(r'(?<![\w.,])((?:' + NUM + r'(?:, | and | to | or |, and ))+)' + NUM + r'\s?(L/s|L|s|px|pt|%|degrees)(?![A-Za-z0-9])')
DEC_RE = re.compile(r'(?<![\w.,])(\d+\.\d+)(?![\w]|\.\d)')

def stands(num, text):
    """The number stands in the text as a whole number token (not a part of a longer one)."""
    return re.search(r'(?<![\d.,])' + re.escape(num) + r'(?!\d|[.,]\d)', text) is not None

def stands_with_unit(num, unit, text):
    if unit == '%':
        pat = r'(?<![\d.,])' + re.escape(num) + r'\s?%'
    else:
        pat = r'(?<![\d.,])' + re.escape(num) + r'\s?' + re.escape(unit) + r'(?![A-Za-z0-9])'
    return re.search(pat, text) is not None

def main():
    misses = []
    def miss(row, what):
        misses.append('MISS %s: %s' % (row, what))

    raw = open(ROWS, encoding='utf-8').read()
    if not raw.endswith('\n'):
        miss('file', 'no newline at the end of the file')
    lines = raw.split('\n')
    if lines and lines[-1] == '':
        lines = lines[:-1]
    seen = []
    n_links = n_units = n_decimals = n_list = n_listed = 0
    for i, line in enumerate(lines, 1):
        m = re.match(r'\| LR(\d+) \|', line)
        tag = 'LR' + m.group(1) if m else 'line %d' % i
        if not line.startswith('| LR'):
            miss(tag, 'the line does not start with "| LR"')
        if not line.endswith(' |'):
            miss(tag, 'the line does not end with " |"')
        parts = line.split('|')
        if len(parts) != 6 or parts[0] != '' or parts[-1] != '':
            miss(tag, 'splitting on the bar gives %d cells, not four' % (len(parts) - 2))
            continue
        no, point, ruling, why = [p.strip() for p in parts[1:5]]
        if not re.fullmatch(r'LR\d+', no):
            miss(tag, 'the first cell is not LR<n>: %r' % no)
            continue
        n = int(no[2:])
        seen.append(n)
        if n not in SOURCES:
            miss(tag, 'the number is not in this writer\'s range')
            continue
        for name, c in (('Point', point), ('Ruling', ruling), ('Why', why)):
            if not c:
                miss(tag, 'the %s cell is empty' % name)
            if c.count('`') % 2:
                miss(tag, 'the %s cell has an odd number of backticks' % name)
            if '  ' in c:
                miss(tag, 'the %s cell has a double space' % name)
        # the close of the Why cell
        if not why.endswith(END):
            miss(tag, 'the Why cell does not end with "%s"' % END)
        if not why.startswith('STATED by Project Planner in '):
            miss(tag, 'the Why cell does not open with "STATED by Project Planner in"')
        # a link, the UNKNOWN sentence, or one of the two games
        links = re.findall(r'\[([^\]]+)\]\((https?://[^)\s]+)\)', why + ' ' + ruling + ' ' + point)
        if not (links or UNKNOWN in why or any(g in why for g in GAMES)):
            miss(tag, 'the Why cell holds no link, not the UNKNOWN sentence, and neither game')
        # the exact UNKNOWN sentence: any other wording of "not looked for" is a miss
        if why.count('not looked for') != why.count(UNKNOWN):
            miss(tag, 'a "not looked for" sentence that is not the exact one')
        # no em dash, no banned word, no path on this machine
        if EM_DASH in line:
            miss(tag, 'an em dash')
        b = BANNED.search(line)
        if b:
            miss(tag, 'a banned word: %r' % b.group(0))
        if '/home/' in line or '/tmp/' in line:
            miss(tag, 'a path on this machine')
        # links: the address letter for letter in the ruling files; a name as words; no bare address
        link_text = '\n'.join(text_of(p) for p in LINK_FILES)
        for words, url in links:
            n_links += 1
            if url not in link_text:
                miss(tag, 'the link address is not in the ruling files letter for letter: %s' % url)
            else:
                # letter for letter means the whole address, not the start of a longer one
                k = link_text.find(url)
                ok = False
                while k != -1:
                    nxt = link_text[k + len(url):k + len(url) + 1]
                    if nxt == '' or nxt in ' \n)>"\'`,;' or (nxt == '.' and link_text[k + len(url) + 1:k + len(url) + 2] in ('', ' ', '\n')):
                        ok = True
                        break
                    k = link_text.find(url, k + 1)
                if not ok:
                    miss(tag, 'the link address is only the start of a longer address in the ruling files: %s' % url)
            if words.strip().lower() in ('source', 'link', 'here') or words.startswith('http'):
                miss(tag, 'a link without a name as its words: [%s]' % words)
        stripped = re.sub(r'\]\(https?://[^)\s]+\)', ']', line)
        if re.search(r'https?://', stripped):
            miss(tag, 'a bare address outside a Markdown link')
        # every number with a unit in the Ruling cell, and every bare decimal, stands in the row's ruling files
        text = corpus(n)
        done = set()
        for mm in UNIT_RE.finditer(ruling):
            num, unit = mm.group(1), mm.group(3)
            n_units += 1
            done.add(mm.start(1))
            if VERBOSE:
                print('  %s: %s %s' % (tag, num, unit))
            if stands_with_unit(num, unit, text):
                continue
            if stands(num, text):
                n_list += 1   # the number stands; the file writes its unit once for a list or in other words
                continue
            miss(tag, 'the number %s %s of the Ruling cell is not in the ruling files' % (num, unit))
        # the numbers of a range or a list that share one unit ("1.25, 1.5, 1.7 and 2.1 L", "8 to 48 pt")
        for mm in LIST_RE.finditer(ruling):
            for nm in re.finditer(NUM, mm.group(1)):
                n_listed += 1
                done.add(mm.start(1) + nm.start())
                if VERBOSE:
                    print('  %s: %s (in a list or range ending in %s)' % (tag, nm.group(0), mm.group(2)))
                if not stands(nm.group(0), text):
                    miss(tag, 'the number %s (of a list or range in %s) of the Ruling cell is not in the ruling files' % (nm.group(0), mm.group(2)))
        for mm in DEC_RE.finditer(ruling):
            if mm.start(1) in done:
                continue
            n_decimals += 1
            if VERBOSE:
                print('  %s: %s (bare decimal)' % (tag, mm.group(1)))
            if not stands(mm.group(1), text):
                miss(tag, 'the bare decimal %s of the Ruling cell is not in the ruling files' % mm.group(1))
        if n == 339 and BRANDON_LR339 not in ruling:
            miss(tag, "Brandon's words are not quoted as the ruling file has them")
    if seen != EXPECTED:
        missing = [x for x in EXPECTED if x not in seen]
        extra = [x for x in seen if x not in EXPECTED]
        miss('file', 'the numbers are not the range, complete and in order (missing %s, extra %s, order %s)'
             % (missing, extra, 'ok' if seen == sorted(seen) else 'wrong'))
    # Brandon's words must also stand in the ruling file as quoted
    if '"Pick the Recommended view size for the Round 5 run screens"' not in text_of(LEAD + 'RULINGS-6.md'):
        miss('LR339', "Brandon's words are not found in the ruling file")

    for mline in misses:
        print(mline)
    print('rows: %d (expected %d)' % (len(lines), len(EXPECTED)))
    print('links checked: %d' % n_links)
    print('numbers with a unit checked in Ruling cells: %d (of these %d stand in the files without the unit beside them)' % (n_units, n_list))
    print('numbers of a list or range that share one unit, checked in Ruling cells: %d' % n_listed)
    print('bare decimals checked in Ruling cells: %d' % n_decimals)
    print('misses: %d' % len(misses))
    print('RESULT: %s' % ('PASS' if not misses else 'FAIL'))
    return 0 if not misses else 1

if __name__ == '__main__':
    sys.exit(main())
