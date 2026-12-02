#!/usr/bin/env python3
"""Check rows.md (LR378 to LR457, the 80 menu-screen answers M1 to M80).

Python 3 standard library only. Exit 0 only if every check holds.
Usage: python3 rows_check.py [rows.md]   (prints, and writes rows_check.txt beside itself)
"""
import os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
LEAD = '/home/user/workspace/dk_decisions/round7/lead'
FIRST, LAST = 378, 457
# The ruling files, the draft and the practice file this writer was given.
GIVEN = [
    LEAD + '/RULINGS-6.md',
    LEAD + '/RULINGS-7.md',
    LEAD + '/g2/RULINGS-G2.md',
    '/home/user/workspace/dk_compose/list/answers_menus_draft.md',
    '/home/user/workspace/dk_decisions/round7/menu_practice_reader/practice.md',
]
# Single lines of files the rulings name, read for what a ruling points to.
NAMED_LINES = [(LEAD + '/RULINGS-5.md', 87), (LEAD + '/RULINGS-3.md', 70)]
UNK = 'Vampire Survivors and Survivor.io: UNKNOWN, not looked for.'
CLOSE = 'PROPOSAL of Project Planner.'
RETIRED = ['menu.settings.key_bindings.reset', 'menu.settings.key_bindings.prompt']
LOCAL = ['/home/user', 'dk_decisions', 'dk_compose', '/tmp/']
BAD_LINK_WORDS = {'source', 'link', 'here', 'this', 'page'}


def corpus():
    t = ''
    for f in GIVEN:
        t += open(f, encoding='utf-8').read() + '\n'
    for f, n in NAMED_LINES:
        t += open(f, encoding='utf-8').read().split('\n')[n - 1] + '\n'
    return t


def main(argv):
    path = argv[0] if argv else os.path.join(HERE, 'rows.md')
    C = corpus()
    Cn = re.sub(r'\s+', ' ', C)
    out, miss = [], 0

    def bad(lr, msg):
        nonlocal miss
        miss += 1
        out.append(f'MISS {lr}: {msg}')

    lines = [l for l in open(path, encoding='utf-8').read().split('\n')]
    if lines and lines[-1] == '':
        lines = lines[:-1]
    seen = []
    nlinks = nnums = nkeys = nunk = 0
    for i, line in enumerate(lines, 1):
        m = re.match(r'^\| (LR\d+) \|', line)
        lr = m.group(1) if m else f'line {i}'
        if not line.startswith('| LR'):
            bad(lr, 'line does not start with "| LR"')
            continue
        if not line.endswith(' |'):
            bad(lr, 'line does not end with " |"')
        parts = line.split('|')
        if len(parts) != 6 or parts[0] != '' or parts[5] != '':
            bad(lr, f'{len(parts) - 2} cells, not 4')
            continue
        no, point, ruling, why = (p.strip() for p in parts[1:5])
        seen.append(no)
        for name, cell in (('Point', point), ('Ruling', ruling), ('Why', why)):
            if not cell:
                bad(lr, f'{name} cell is empty')
        # the Why cell
        if not why.startswith('STATED by Project Planner in '):
            bad(lr, 'Why does not open with "STATED by Project Planner in"')
        if not why.endswith(CLOSE):
            bad(lr, 'Why does not end with "PROPOSAL of Project Planner."')
        has_link = re.search(r'\]\(https?://', why) is not None
        if UNK in why:
            nunk += 1
        if not (has_link or UNK in why or 'Vampire Survivors' in why or 'Survivor.io' in why):
            bad(lr, 'Why has no link, no UNKNOWN sentence and names neither game')
        # style
        for ch, nm in (('\u2014', 'em dash'), ('\u2013', 'en dash'), ('"', 'quotation mark'),
                       ('\u201c', 'curly quote'), ('\u201d', 'curly quote'), ('!', 'exclamation mark'),
                       ('\t', 'tab')):
            if ch in line:
                bad(lr, f'{nm} in the row')
        if re.search(r'scrap(e|ed|es|ing)\b|crawl', line, re.I):
            bad(lr, 'banned word (scrape or crawl)')
        if re.search(r'\bUTC\b', line):
            bad(lr, 'UTC in the row')
        if line.count('`') % 2:
            bad(lr, 'odd number of backticks')
        l2 = re.sub(r'`[^`]*`', '', line)
        l2 = re.sub(r'\*\*[^*]+\*\*', '', l2)
        if re.search(r'(?<![\*\w])\*[^\s*][^*\n]*\*(?!\*)', l2) or \
           re.search(r'(?<![\w/])_[^\s_][^_\n]*_(?![\w/])', l2):
            bad(lr, 'italics (a * or _ pair outside code marks)')
        if '  ' in line:
            bad(lr, 'double space')
        for w in LOCAL:
            if w in line:
                bad(lr, f'a path on this machine, not in the repo: {w}')
        for k in RETIRED:
            if k in line:
                bad(lr, f'retired key {k}')
        # links: address letter for letter in the given files; words are a name
        for text, url in re.findall(r'\[([^\]]+)\]\(([^)\s]+)\)', line):
            nlinks += 1
            if url not in C:
                bad(lr, f'link address not in the given files: {url}')
            if text.strip().lower() in BAD_LINK_WORDS or text.startswith('http'):
                bad(lr, f'link words are not a name: [{text}]')
        bare = re.sub(r'\]\([^)\s]+\)', '', line)
        if re.search(r'https?://', bare):
            bad(lr, 'bare address outside a Markdown link')
        # numbers with a unit in the Ruling cell
        r2 = ruling
        for num, unit in re.findall(r'(?<![\w.,/])(\d[\d,]*(?:\.\d+)?)\s?(L|s|px|pt|%|degrees)(?![\w])', r2):
            nnums += 1
            pat = r'(?<![\d.,])' + re.escape(num) + r'\s?' + re.escape(unit) + r'(?!\w)'
            if not re.search(pat, Cn):
                bad(lr, f'number with unit not in the given files: {num} {unit}')
        for num in re.findall(r'(?<![\w.,/])\d+\.\d+(?![\w.]|\s?(?:L|s|px|pt|%|degrees)\b)', r2):
            nnums += 1
            if not re.search(r'(?<![\d.])' + re.escape(num) + r'(?![\d])', Cn):
                bad(lr, f'bare decimal not in the given files: {num}')
        for room in re.findall(r'(?<![\w/])\d+/\d+/\d+(?![\w/])', r2):
            nnums += 1
            if room not in C:
                bad(lr, f'room not in the given files: {room}')
        # whole numbers of three digits or more in the Ruling cell (not a row number, not a line of a file)
        r3 = re.sub(r'LR\d+', '', r2)
        r3 = re.sub(r'\blines? \d+(?: (?:and|to) \d+)?', '', r3)
        r3 = re.sub(r'\d+/\d+/\d+', '', r3)
        for num in re.findall(r'(?<![\w.,/])\d{1,3}(?:,\d{3})+(?!\w|,\d)|(?<![\w.,/])\d{3,}(?![,.]\d|\w)', r3):
            nnums += 1
            if not re.search(r'(?<![\d,])' + re.escape(num) + r'(?![\d])', Cn):
                bad(lr, f'whole number not in the given files: {num}')
        # text keys in the Ruling cell stand in the given files
        for key in re.findall(r'`((?:menu|run|card|chrome|achievement)\.[A-Za-z0-9_.<>]+)`', ruling):
            nkeys += 1
            if key.rstrip('.') not in C:
                bad(lr, f'key or part name not in the given files: {key}')
    want = [f'LR{n}' for n in range(FIRST, LAST + 1)]
    if seen != want:
        missing = [w for w in want if w not in seen]
        extra = [s for s in seen if s not in want]
        if missing:
            bad('numbers', f'{len(missing)} missing, first {missing[:5]}')
        if extra:
            bad('numbers', f'not in the range: {extra[:5]}')
        if not missing and not extra:
            bad('numbers', 'out of order or repeated')
    out.append(f'rows read: {len(seen)} (want {len(want)}: LR{FIRST} to LR{LAST})')
    out.append(f'links checked: {nlinks}; numbers with a unit, bare decimals, rooms and whole numbers of three digits or more checked in Ruling cells: {nnums}; '
               f'keys and part names checked: {nkeys}; rows with the UNKNOWN sentence: {nunk}')
    out.append('given files: ' + ', '.join(os.path.relpath(f, '/home/user/workspace') for f in GIVEN))
    out.append('single lines of files the rulings name: ' +
               ', '.join(f'{os.path.relpath(f, "/home/user/workspace")}:{n}' for f, n in NAMED_LINES))
    out.append(f'misses: {miss}')
    out.append('RESULT: ' + ('PASS' if miss == 0 else 'FAIL'))
    text = '\n'.join(out) + '\n'
    sys.stdout.write(text)
    open(os.path.join(HERE, 'rows_check.txt'), 'w', encoding='utf-8').write(text)
    return 0 if miss == 0 else 1


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
