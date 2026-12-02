#!/usr/bin/env python3
"""Check rows.md (LR473 to LR477) against the rules of ROWS-COMMON.md.

Run from anywhere:  python3 rows_check.py [rows.md]
Standard library only. Exit 0 only if every check holds. Each miss is printed
with the row's number. The output is kept as rows_check.txt.
"""
import re
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
LEAD = HERE.parent / 'lead'
REPO = Path('/home/user/workspace/tdr_r6')  # read only; asked for origin/main
FIRST, LAST = 473, 477
# The ruling file, and the drafts it answers or names (read only).
RULING_FILES = [
    LEAD / 'g23' / 'RULING-PART8.md',
    LEAD / 'mail' / 'ref-chat-fifth-note-part-8-received.md',
]
# Files the ruling names, used only to see that a cited path is there.
LOCAL = {
    'research/round7/lead/': LEAD,
}
CLOSE = 'PROPOSAL of Project Planner.'
NOTLOOKED = 'Vampire Survivors and Survivor.io: UNKNOWN, not looked for.'
BANNED = ['scrape', 'scraping', 'crawl']
LINK = re.compile(r'\[([^\]]+)\]\((https?://[^)\s]+)\)')
UNIT = re.compile(r'(?<![\w.#])(-?\d[\d,]*(?:\.\d+)?)\s?(L|s|px|pt|%|degrees)(?![A-Za-z])')
DEC = re.compile(r'(?<![\w.#])(-?\d+\.\d+)(?![\w]|\.\d)')
# Numbers of the ruling file that the rows leave in the ruling file on purpose
# (each is named in READING.md (b)). Empty: nothing is left out.
LEFT_OUT = set()


def norm(t):
    return re.sub(r'\s+', ' ', t)


def check(text, name, say=True):
    """All checks on one text of rows. Returns the list of misses."""
    corpus = norm(' '.join(p.read_text(encoding='utf-8') for p in RULING_FILES))
    ruling = norm(RULING_FILES[0].read_text(encoding='utf-8'))
    miss = []

    def bad(row, what):
        miss.append(f'{row}: {what}')

    lines = text.split('\n')
    if lines and lines[-1] == '':
        lines = lines[:-1]
    want = [f'LR{n}' for n in range(FIRST, LAST + 1)]
    got = []
    all_rows_text = norm(text)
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
        links = LINK.findall(line)
        if not (LINK.search(why) or NOTLOOKED in why
                or re.search(r'(Survivor\.io|Vampire Survivors)[^.]*: ', why)):
            bad(row, 'the Why cell has no link, no competitor line and no "UNKNOWN, not looked for" sentence')
        if 'Survivor.io' not in why or 'Vampire Survivors' not in why:
            bad(row, 'the Why cell does not name both games')
        # style
        for ch, nm in (('\u2014', 'an em dash'), ('\u2013', 'an en dash'), ('"', 'a quotation mark'),
                       ('\u201c', 'a curly quotation mark'), ('\u201d', 'a curly quotation mark'),
                       ('!', 'an exclamation mark'), ('\t', 'a tab')):
            if ch in line:
                bad(row, f'{nm} in the row')
        low = line.lower()
        for w in BANNED:
            if w in low:
                bad(row, f'banned word "{w}"')
        if re.search(r'\bUTC\b', line):
            bad(row, 'a time in UTC')
        if re.search(r'(/home/|/tmp/|dk_decisions|dk_compose)', line):
            bad(row, 'a path on this machine')
        # links: address letter for letter in the ruling files; words are a name
        for words, url in links:
            if url not in corpus:
                bad(row, f'link address not in the ruling files: {url}')
            if words.strip().lower() in ('source', 'link', 'here') or words.startswith('http'):
                bad(row, f'link words are not a name: [{words}]')
        if re.search(r'(?<!\()https?://', line):
            bad(row, 'a bare address')
        # numbers with a unit, and bare decimals, in the Ruling cell
        seen = set()
        for num, unit in UNIT.findall(rul):
            key = (num, unit)
            if key in seen:
                continue
            seen.add(key)
            pat = re.compile(r'(?<![\w.])' + re.escape(num) + r'\s?' + re.escape(unit) + r'(?![A-Za-z])')
            if not pat.search(corpus):
                # a number whose unit follows a second number: "0.22 by 0.11 L", "1.00 x 0.80 L"
                pat2 = re.compile(r'(?<![\w.])' + re.escape(num) + r'(?![\w]|\.\d)')
                if not pat2.search(corpus):
                    bad(row, f'number not in the ruling files: {num} {unit}')
                else:
                    bad(row, f'number stands in the ruling files but not with this unit: {num} {unit}')
        for num in set(DEC.findall(rul)):
            pat = re.compile(r'(?<![\w.])' + re.escape(num) + r'(?![\w]|\.\d)')
            if not pat.search(corpus):
                bad(row, f'decimal not in the ruling files: {num}')
        # cited files of round 7 that should be on this machine
        for path in sorted(set(re.findall(r'`(research/round7/[^`\s]+)`', line))):
            for pre, base in LOCAL.items():
                if path.startswith(pre):
                    if not (base / path[len(pre):]).exists():
                        bad(row, f'cited file not found on this machine: {path}')
                    break
            else:
                bad(row, f'cited round 7 path has no known place on this machine: {path}')
        # cited plan and reference files: each must be on origin/main of the
        # repo (asked of git in the read-only worktree; nothing is written).
        for path in sorted(set(re.findall(r'`((?:game-plan|references)/[^`\s]+)`', line))):
            r = subprocess.run(['git', '-C', str(REPO), 'cat-file', '-e', 'origin/main:' + path.rstrip('/')],
                               capture_output=True)
            if r.returncode != 0:
                bad(row, f'cited path is not on origin/main of the repo: {path}')
    if got != want:
        bad('rows', f'numbers are {got}, wanted {want}')

    # The other way round: nothing of the ruling dropped.
    # (a) every setting name and text key of the ruling file stands in the rows
    names = set(re.findall(r'`([A-Za-z][\w.]*_[\w.]*(?: = \w+)?)`', ruling))
    for nme in sorted(names):
        if re.search(r'\.(md|py|tsv|json)$', nme):
            continue
        if nme not in all_rows_text:
            bad('rows', f'a name of the ruling file is in no row: {nme}')
    # (b) every link of the ruling file stands in the rows
    for words, url in LINK.findall(ruling):
        if f'[{words}]({url})' not in text:
            bad('rows', f'a link of the ruling file is in no row: [{words}]({url})')
    # (c) every number with a unit, and every decimal, of the ruling file stands in the rows
    dropped = []
    for num, unit in sorted(set(UNIT.findall(ruling))):
        pat = re.compile(r'(?<![\w.])' + re.escape(num) + r'\s?' + re.escape(unit) + r'(?![A-Za-z])')
        if not pat.search(all_rows_text) and f'{num} {unit}' not in LEFT_OUT:
            dropped.append(f'{num} {unit}')
    for num in sorted(set(DEC.findall(ruling))):
        pat = re.compile(r'(?<![\w.])' + re.escape(num) + r'(?![\w]|\.\d)')
        if not pat.search(all_rows_text) and num not in LEFT_OUT:
            dropped.append(num)
    for d in dropped:
        bad('rows', f'a number of the ruling file is in no row: {d}')
    # (d) every short name P8-.. of the ruling file stands in the rows
    for nme in sorted(set(re.findall(r'P8-[A-E]\d?', ruling))):
        if nme not in all_rows_text:
            bad('rows', f'a short name of the ruling file is in no row: {nme}')

    if not say:
        return miss
    print(f'rows_check.py on {name}: {len(lines)} lines, rows {got[0] if got else "-"} to {got[-1] if got else "-"}')
    for line in lines:
        m = re.match(r'\| (LR\d+) \| ', line)
        cells = line.split('|')[1:-1]
        if m and len(cells) == 4:
            pts = len(set(re.findall(r'(?<![\w)] )\((\d+)\) P8-', cells[2])))
            print(f'  {m.group(1)}: {len(line)} characters; Ruling {len(cells[2].strip())}, Why {len(cells[3].strip())}; '
                  f'{len(LINK.findall(line))} links; {len(set(UNIT.findall(cells[2])))} numbers with a unit and '
                  f'{len(set(DEC.findall(cells[2])))} decimals in the Ruling cell; points opened with a short name: {pts}')
    print(f'  ruling file: {len(names)} names with an underscore, {len(LINK.findall(ruling))} links, '
          f'{len(set(UNIT.findall(ruling)))} numbers with a unit, {len(set(DEC.findall(ruling)))} decimals; all looked for in the rows')
    return miss


# Proof that the check can fail (LR229 (1)): each planted fault must be refused.
PLANTS = [
    ('a line break inside a row', lambda t: t.replace(' P8-C. ', ' P8-C.\n', 1)),
    ('a fifth cell', lambda t: t.replace('P8-A6. ', 'P8-A6. a | b ', 1)),
    ('a row missing', lambda t: '\n'.join(l for l in t.split('\n') if not l.startswith('| LR475 '))),
    ('rows out of order', lambda t: '\n'.join(sorted(t.strip().split('\n'), reverse=True)) + '\n'),
    ('the closing words missing', lambda t: t.replace('PROPOSAL of Project Planner. |', 'PROPOSAL. |', 1)),
    ('no competitor line and no link', lambda t: t.replace(' Vampire Survivors and Survivor.io: UNKNOWN, not looked for.', '', 1)),
    ('an em dash', lambda t: t.replace('P8-D1. ', 'P8-D1 \u2014 ', 1)),
    ('a banned word', lambda t: t.replace('P8-D1. ', 'P8-D1. Scraped. ', 1)),
    ('a quotation mark', lambda t: t.replace('`Full wind-up, no ground mark`', '"Full wind-up, no ground mark"', 1)),
    ('a link address changed by one letter', lambda t: t.replace('oryn.dev/blog/bullet-hell-games', 'oryn.dev/blog/bullet-hell-game', 1)),
    ('a bare address', lambda t: t.replace('[Oryn](https://oryn.dev/blog/bullet-hell-games)', 'https://oryn.dev/blog/bullet-hell-games', 1)),
    ('a number with a unit changed', lambda t: t.replace('`bolt_lit_surround_L` = 0.025 L', '`bolt_lit_surround_L` = 0.026 L', 1)),
    ('a decimal changed', lambda t: t.replace('`shot_shadow_alpha` 0.45', '`shot_shadow_alpha` 0.46', 1)),
    ('a unit changed', lambda t: t.replace('tell 0.92 s', 'tell 0.92 L', 1)),
    ('a setting of the ruling dropped', lambda t: t.replace('`shot_settle_L` ', '', 1)),
    ('a number of the ruling dropped', lambda t: t.replace(' by a fade of 0.10 s', ' by a short fade', 1)),
    ('a path on this machine', lambda t: t.replace('`research/round7/lead/g23/RULING.md`', '`/home/user/workspace/dk_decisions/round7/lead/g23/RULING.md`', 1)),
    ('a plan path that is not on main', lambda t: t.replace('`game-plan/boss-cards/LA2-blackwood-weald.md`', '`game-plan/lands/LA2`', 1)),
    ('a cited file that is not there', lambda t: t.replace('`research/round7/lead/g23/RULING.md`', '`research/round7/lead/g23/RULING-X.md`', 1)),
]


def main(argv):
    rows_path = Path(argv[0]) if argv else HERE / 'rows.md'
    text = rows_path.read_text(encoding='utf-8')
    miss = check(text, rows_path.name)
    unproved = []
    for what, plant in PLANTS:
        planted = plant(text)
        if planted == text:
            unproved.append(f'{what}: the fault could not be planted (the words it changes are not in the rows)')
        elif not check(planted, 'planted', say=False):
            unproved.append(f'{what}: planted and NOT refused')
    print(f'  proof of the check: {len(PLANTS)} faults planted in a copy in memory, {len(PLANTS) - len(unproved)} refused')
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
