#!/usr/bin/env python3
"""Build the two forms of row LR489 from src/*.txt (P2C-132: a row over 12,000 characters is written whole
as a file and the table keeps a summary).

    rulings/LR489.md   the row whole, on its own lines (placed by the assembler as game-plan/rulings/LR489.md)
    rows.md            the table row: number, title, a summary of at most 1,500 characters, a short Why

Source form: items separated by a blank line. An item begins with
    #H   a heading inside the Ruling cell (not numbered)
    #R   a numbered point of the Ruling cell: "(n) <short name>. ..." (n is counted here)
    #W   a piece of the Why cell
The lines of an item are joined with one space. ${NAME} tokens are the files' repo paths (TOK).

Rulings laid after the row closed (ROWS-LATE-TASK.md) stand in src/04_late.txt, part D of the row. A ruling that
the map gives another row first and this row also is one #R there: one sentence for each of its points whose
head names this row, under the point's own letter. LATE below names each such ruling, its time, its first row,
its file, those letters and the labels of its lines. A later ruling is one more step of the same kind: one entry of LATE, one #R and
one #W in src/04_late.txt, and a note at each point above that it touches (rows_check.py: LATE_NOTES, REFUSED).

The row as its writer built it is: the items of the Ruling joined with one space, and OPEN, the pieces of the
Why and CLOSE joined with one space. The file holds exactly that text; only spaces are turned into line ends
(a blank line between items; inside an item a new line before each lettered point of a list, before a note
in brackets that closes a point, and in the Why before each ruling's reasons). rows_check.py proves it by
turning the line ends back into spaces.

Standard library only. Usage: python3 build_rows.py
"""
import glob, os, re, sys
from string import Template

HERE = os.path.dirname(os.path.abspath(__file__))
P = 'research/round7/lead/g2/part2/'
TOK = {
    'SH': '`' + P + 'SHARED.md`',
    'P2': '`' + P + 'PART2-RULING.md`',
    'C1': '`' + P + 'PART2-CORRECTIONS-1.md`',
    'C2': '`' + P + 'PART2-CORRECTIONS-2.md`',
    'STAND': '`research/round7/compose/STAND-INS.md`',
}
NO = 489
# The rulings laid after the row closed, in the order of the file: (short name, time, first row, the ruling's
# file under research/round7/lead/, the letters of its points whose heads name this row, in the ruling's order,
# the labels of the lines of its point in this row, in order, and how the table row's summary counts them).
# P2C-193: one sentence a point. P2C-194: one point, (b), and one sentence for each of its rules that the lead
# asked for (rows_check.py LEFT says where the other rules of (b) went).
LATE = [
    ('P2C-193', '11:44 PM MT', 'LR511', 'integrate3/rulings_out/P2C-193.md',
     ['e', 'z', 'aa', 'ab', 'ac', 'ad', 'ae', 'ai', 'bl'],
     ['(e)', '(z)', '(aa)', '(ab)', '(ac)', '(ad)', '(ae)', '(ai)', '(bl)'], '9 points'),
    ('P2C-194', '9:36 AM MT', 'LR511', 'integrate3/rulings_out/P2C-194.md',
     ['b'],
     ['(b) (%d)' % k for k in (1, 2, 4, 5, 6, 7, 8, 9, 11, 12, 13, 14, 16, 17, 18, 19, 20)], '17 rules of its point (b)'),
]
LATE_NAMES = ' and '.join(x[0] for x in LATE)
LATE_FIRST = ' and '.join(dict.fromkeys(x[2] for x in LATE))
LATE_SUM = ' and '.join(f'{x[0]} ({x[6]})' for x in LATE) + ', whole in ' + LATE_FIRST
POINTER = f'Whole in game-plan/rulings/LR{NO}.md.'
POINT = ('The answers the screen writers share, of G2R-13 Part 2: the shared answers S1 to S11 and N1 to N11 with the '
         "lead's two topics L1 and L2; Part 2's points P2-1 to P2-60 (the Level up's six, P2-38 to P2-43, in one "
         'sentence each); the 19 P2C rulings on parts and rules that several screens share, with P2C-25 in one sentence; '
         "P2C-136, the lead's answers on this row's open points; and, ruled after the row closed, " + LATE_NAMES +
         ', in one sentence for each of their points or rules that name this row (' + LATE_FIRST + ' has them whole)')
OPEN = ('STATED by Project Planner in the shared answers of G2R-13 Part 2, Nov 30, 2026, 11:31 PM MT '
        '(`' + P + 'SHARED.md`, S1 to S11, N1 to N11, L1 and L2); in G2R-13 Part 2, Dec 1, 2026, 1:09 AM MT '
        '(`' + P + 'PART2-RULING.md`, How Part 2 is read and sections A to I); and in its two lists of corrections, '
        'Dec 1, 2026, 2:01 AM MT and from 2:13 AM MT, each ruling of the second list at its own time '
        '(`' + P + 'PART2-CORRECTIONS-1.md` and `' + P + 'PART2-CORRECTIONS-2.md`, the rulings named in parts C and D of the Ruling cell), '
        "answering the screen writers' 195 open questions, and after them what the writers' counts and composed sheets asked.")
CLOSE = 'PROPOSAL of Project Planner.'
INTRO = (f'This is row LR{NO} of `game-plan/LEAD-RULINGS.md` written on its own lines; nothing in it is reworded.')

# The table row's Ruling cell (P2C-132 (b)): every part of the ruling named in the order of the file.
# {n}, {a}, {b} are counted from the source below, so the summary cannot disagree with the file on them.
SUMMARY = ('The row has {n} points in four parts. '
           'A, the shared answers (points 1 to {a}): S1 to S11, where writers ask the same thing (`hero`, the lettering, '
           "a banner's buttons, the knight marker, the boss's name, Skip, a prompt's width, a confirm's gold button, Back, "
           'a helper line, the locked achievement card); N1 to N11, where the questions differ (the dims and what stands '
           "above them, the focus ring at rest, a card's face, heads and header rows, long names, `EQUIP`, the price with "
           "`BUY`); L1 and L2, the Level up on the two phones and the upright phone's HUD. "
           'B, G2R-13 Part 2 (points {a1} to {b}): How Part 2 is read; P2-1 to P2-13 (A, one rule where two families '
           'differed); P2-14 to P2-29 (B, against the shared answers, the lists or the tables); P2-30 to P2-37 (C, forms and '
           'numbers left open); P2-38 to P2-43 (D, the Level up, a sentence each, whole in LR493); P2-44 (E, the '
           "lead's picks); P2-45 to P2-53 (F, screens ruled beyond a pick); P2-54 to P2-60 (G, the orders); Section H "
           '(still UNKNOWN) and Section I (the points by screen). '
           'C, the corrections (points {b1} to {c}): P2C-1, P2C-4, P2C-8, P2C-9, P2C-10, P2C-11, P2C-14, P2C-15, P2C-18, P2C-19, '
           'P2C-25, P2C-27, P2C-32, P2C-33, P2C-36, P2C-57, P2C-71, P2C-75, P2C-109, P2C-120 and P2C-136. '
           'D, ruled after the row closed ({d}), a sentence each: ' + LATE_SUM + '. '
           'A point that a later ruling changed ends with a note of what holds now. ' + POINTER)
WHY_SHORT = ('STATED by Project Planner in the shared answers of G2R-13 Part 2, Nov 30, 2026, 11:31 PM MT '
             '(`' + P + 'SHARED.md`); in G2R-13 Part 2, Dec 1, 2026, 1:09 AM MT (`' + P + 'PART2-RULING.md`); in its first list of '
             'corrections, Dec 1, 2026, 2:01 AM MT (`' + P + 'PART2-CORRECTIONS-1.md`); and in its second list, Dec 1, 2026, '
             'from 2:13 AM MT to Dec 2, 2026, ' + LATE[-1][1] + ', each ruling at its own time (`' + P + 'PART2-CORRECTIONS-2.md`). The reasons, the '
             "measures with who measured them, Brandon's words and the links stand in the file. " + CLOSE + ' ' + POINTER)

NOTE_HEAD = re.compile(r'\((?![a-z]\) )(?!\d+\) )[A-Z`]')
WHY_HEAD = re.compile(r'(?:S|N|L|P2-|P2C-)\d+(?: \([a-z]{1,2}\))?(?: \(\d+\))?: ')


def late_letters(text):
    """The letters of a late ruling's points, if the item is that ruling's numbered point; else none."""
    for name, _time, _first, _file, _points, labels, _count in LATE:
        if re.match(r'\(\d+\) ' + re.escape(name) + r'[ ,(]', text):
            return list(labels)
    return []


def breaks(text, why=False):
    """Indexes of the spaces of one item that become line ends. Nothing else is touched."""
    out, depth, want = [], 0, 'a'
    listed = []            # the spaces before (a), (b), (c) ... of the list being read
    late = [] if why else late_letters(text)      # a late ruling's point: a line for each of its letters, in order
    for i, ch in enumerate(text):
        if ch == ' ' and depth == 0 and i > 0 and i + 1 < len(text):
            before, rest = text[i - 1], text[i + 1:]
            if why:
                if before in '."' and WHY_HEAD.match(rest):
                    out.append(i)
            elif late:
                if before == '.' and rest.startswith(late[0] + ' '):
                    out.append(i)
                    late.pop(0)
            else:
                m = re.match(r'\(([a-z])\) ', rest)
                if m and before in '.:;)':
                    if m.group(1) == want:
                        listed.append(i)
                        want = chr(ord(want) + 1)
                    elif m.group(1) == 'a':
                        if len(listed) > 1:
                            out += listed
                        listed, want = [i], 'b'
                elif before in '.)' and NOTE_HEAD.match(rest):
                    out.append(i)
        if ch == '(':
            depth += 1
        elif ch == ')':
            depth -= 1
    if len(listed) > 1:
        out += listed
    assert why or not late, ('a late point lacks the line of a letter', late)
    return sorted(set(out)) if depth == 0 else []


def on_lines(text, why=False):
    b = set(breaks(text, why))
    return ''.join('\n' if i in b else ch for i, ch in enumerate(text))


def built():
    """(n, the Ruling's items, the Why's items, the summary), all from src/*.txt and the constants above."""
    ruling, why, n, first = [], [], 0, {}
    for f in sorted(glob.glob(os.path.join(HERE, 'src', '*.txt'))):
        for item in re.split(r'\n\s*\n', open(f, encoding='utf-8').read()):
            item = re.sub(r'\s+', ' ', item).strip()
            if not item:
                continue
            kind, body = item[:3], Template(item[3:].strip()).substitute(TOK)
            assert kind in ('#H ', '#R ', '#W '), (f, item[:60])
            assert '|' not in body, (f, body[:60])
            if kind == '#H ':
                ruling.append(body)
            elif kind == '#R ':
                n += 1
                first.setdefault(os.path.basename(f), n)
                ruling.append(f'({n}) {body}')
            else:
                why.append(body)
    why = [OPEN] + why + [CLOSE]
    starts = sorted(first.values())            # the first point of the shared answers, of Part 2, of the corrections, of part D
    assert len(starts) == 4 and starts[0] == 1 and n - starts[3] + 1 == len(LATE)
    a, b, c = starts[1] - 1, starts[2] - 1, starts[3] - 1
    d = f'point {n}' if c + 1 == n else f'points {c + 1} to {n}'
    summary = SUMMARY.format(n=n, a=a, a1=a + 1, b=b, b1=b + 1, c=c, d=d)
    assert len(summary) <= 1500, len(summary)
    return n, ruling, why, summary


def main():
    n, ruling, why, summary = built()

    # 1. the file
    md = [f'# LR{NO}. {POINT}', INTRO, '## Ruling'] + [on_lines(x) for x in ruling] + ['## Why'] + [on_lines(x, True) for x in why]
    os.makedirs(os.path.join(HERE, 'rulings'), exist_ok=True)
    open(os.path.join(HERE, 'rulings', f'LR{NO}.md'), 'w', encoding='utf-8').write('\n\n'.join(md) + '\n')

    # 2. the table row
    cells = [f'LR{NO}', POINT, summary, WHY_SHORT]
    for c in cells:
        assert c and '|' not in c and '\n' not in c
    open(os.path.join(HERE, 'rows.md'), 'w', encoding='utf-8').write('| ' + ' | '.join(cells) + ' |\n')

    whole_r, whole_w = ' '.join(ruling), ' '.join(why)
    lines = sum(x.count('\n') + 1 for x in md)
    print(f'rulings/LR{NO}.md: {n} numbered points, Ruling {len(whole_r)} characters, Why {len(whole_w)} characters, '
          f'{len(md)} paragraphs, {lines} lines of text, longest line {max(len(l) for x in md for l in x.split(chr(10)))} characters')
    print(f'rows.md: 1 row, {len("| " + " | ".join(cells) + " |")} characters, summary {len(summary)} characters')


if __name__ == '__main__':
    sys.exit(main())
