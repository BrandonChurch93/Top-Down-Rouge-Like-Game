#!/usr/bin/env python3
"""Builds row LR514 in its two forms from the lead's two rulings, letter for letter.

    python3 build_lr514.py        writes lr514/row.md (the table's line) and lr514/LR514.md (the whole)

The points (a) to (c) of P2C-132 and (a) to (p) of P2C-144 are taken from
lead/integrate3/rulings_out/P2C-132.md and P2C-144.md without a changed letter; the script proves
it (every point stands in the file as it stands in the ruling) and proves that the same lines
stand in lead/g2/part2/PART2-CORRECTIONS-2.md. Everything else in the two forms is the
assembler's and is listed whole in REPORT-2.md. Standard library only.
"""
import pathlib, re, sys
R7 = pathlib.Path(__import__('os').environ.get('DK_INPUTS', '/home/user/workspace/dk_decisions/round7'))  # the inputs; apply_stage2.sh points this at its copy of them
OUT = pathlib.Path(__file__).resolve().parent / 'lr514'
SRC = R7 / 'lead' / 'integrate3' / 'rulings_out'
LIST = R7 / 'lead' / 'g2' / 'part2' / 'PART2-CORRECTIONS-2.md'

def need(c, what):
    if not c:
        sys.exit('build_lr514: ' + what)

def read(n):
    ls = (SRC / ('P2C-%d.md' % n)).read_text(encoding='utf-8').strip('\n').split('\n')
    need(all(l.startswith('- (') for l in ls[1:]), 'P2C-%d: a line that is not a point' % n)
    return ls[0], [l[2:] for l in ls[1:]]

h132, p132 = read(132)
h144, p144 = read(144)
whole = LIST.read_text(encoding='utf-8')
for l in [h132, h144] + ['- ' + p for p in p132 + p144]:
    need(whole.count(l) == 1, 'a line of the rulings does not stand once in PART2-CORRECTIONS-2.md: ' + l[:60])
need([p[:3] for p in p132] == ['(a)', '(b)', '(c)', '(d)'], 'P2C-132 is not (a) to (d)')
need([p[:3] for p in p144] == ['(%s)' % c for c in 'abcdefghijklmnop'], 'P2C-144 is not (a) to (p)')

T132 = 'Long rows of `game-plan/LEAD-RULINGS.md` are written whole as files'
G132 = "asked by the five row writers' `close/READING.md`, section (c), each read by me; MEASURED by me on their `close/rows.md`: LR489 98,192 characters in one line, LR487 72,918, LR491 45,795, LR490 30,080, LR511 27,554, LR512 24,728; the longest row before them 9,600, STATED by the board rows writer"
need(h132 == 'P2C-132 (10:55 AM). ' + T132 + ' (row LR514, written by the plan assembler; ' + G132 + '). PROPOSAL of Project Planner.', 'the head of P2C-132 has changed')
T144 = "The assembler's sheet, all 94 items: what is taken, the lead's own answers, the two heads, and stage 2"
G144 = '`reports/assembler_asks_clerk/SHEET.md`, its table read whole by me and items 2, 20, 52, 60, 66, 73, 74, 84, 88 and 94 read whole; `taken_cures.json` Q01 to Q27 and X01 to X06 by their heads; the assembled `game-plan/LEAD-RULINGS.md` lines 440 to 453 read by me'
need(h144 == 'P2C-144 (12:48 PM). ' + T144 + ' (row LR514; ' + G144 + "). PROPOSAL of Project Planner. The item numbers are the sheet's.", 'the head of P2C-144 has changed')
need(p132[3].startswith('(d) Why: '), 'P2C-132 (d) is not the Why')
need('Why: it keeps R38' in p144[13], 'P2C-144 (n) has lost its Why')

POINT = (T132 + ' (P2C-132); ' + T144[0].lower() + T144[1:] + ' (P2C-144)'
         ' (with LR499 changes LR371 in where the things won strip stands on the two-column shapes; gives LR487 a note on point 30;'
         ' gives notes to LR29, LR341, LR353, LR371, LR403 and LR410)')
POINT = POINT[0].upper() + POINT[1:]
OWN = 'This is row LR514 of `game-plan/LEAD-RULINGS.md` written on its own lines; nothing in it is reworded.'
READ = ('The row keeps the two rulings\' own letters, P2C-132 (a) to (c) and P2C-144 (a) to (p), so that a reader with the list of corrections in hand finds the place.'
        ' In these points `reports/` stands for `research/round7/reports/`, `integrate3/` for `research/round7/lead/integrate3/`, and `me` and `mine` are Project Planner\'s.')
WHY1 = ('STATED by Project Planner on Dec 1, 2026, in P2C-132 (10:55 AM MT) and P2C-144 (12:48 PM MT; both in `research/round7/lead/g2/part2/PART2-CORRECTIONS-2.md`),'
        ' the first on what the five rows writers asked, the second on the 94 items of `research/round7/reports/assembler_asks_clerk/SHEET.md`.')
WHY132 = 'What P2C-132 rests on, in its words: ' + G132 + '.'
WHY144 = 'What P2C-144 rests on, in its words: ' + G144 + '. Its reasons stand with its points; (n) gives its own under `Why`.'
VS = 'Vampire Survivors and Survivor.io: UNKNOWN, not looked for.'
PROP = 'PROPOSAL of Project Planner.'
PTR = 'Whole in game-plan/rulings/LR514.md.'
# The lead's note, letter for letter (P2C-186 (i); the lead's mail of 5:12 PM MT, Dec 1, 2026, point 4). The file ends with it;
# in the row it stands at the end of the Why cell, before the pointer (the place in the row is the assembler's).
NOTE186 = 'Note (P2C-186 (i), Dec 1, 2026): two rows came after this ruling, LR516 (the pack pages, P2C-184) and LR517 (their layouts, P2C-185). The rows of this pass run LR478 to LR517.'

paras = ['# LR514. ' + POINT, OWN, '## Ruling', READ,
         '(1) P2C-132. ' + T132 + '.'] + p132[:3] + [
         '(2) P2C-144. ' + T144 + ". The item numbers are the sheet's."] + p144 + [
         '## Why', WHY1, WHY132, 'P2C-132 ' + p132[3], WHY144, VS, PROP, NOTE186]
FILE = '\n\n'.join(paras) + '\n'

SUM = ('A summary; it rules nothing by itself. (1) P2C-132: (a) a row whose line is over 12,000 characters is written whole as `game-plan/rulings/LR<n>.md`, nothing reworded;'
       ' (b) the table keeps a summary of at most 1,500 characters that ends with the pointer, and where the two differ the file governs;'
       ' (c) the writers build both forms from one source and the assembler places them.'
       ' (2) P2C-144, on the 94 items of the assembler\'s sheet: (a) items 1 to 57 are taken as the clerk recommends, with the lead\'s words on 2, 20, 49, 50, 51, 52 and 57;'
       ' (b) one applier and one form for the notes, and the closing note wins; (c) which row a note names; (d) the helper lines today;'
       ' (e) the war chest and the overflow, the scroll of ready changes, the glow and the ring on a locked tile; (f) LR403 (a) is still Brandon\'s to give;'
       ' (g) a note on LR353; (h) the two heads; (i) the place LR409 names and the bare names of LR468; (j) one pass by the seven checkers; (k) the cures on plan lines;'
       ' (l) the sheets plan\'s section 12 and the records of Round 6; (m) the plan record; (n) where the things won strip stands; (o) the pointers from the stores and the window rule;'
       ' (p) the order of stage 2. ' + PTR)
need(len(SUM) <= 1500, 'the summary is %d characters, over 1,500' % len(SUM))
WHYROW = WHY1 + ' The reasons and the line on Vampire Survivors and Survivor.io are in the file. ' + PROP + ' ' + NOTE186 + ' ' + PTR
ROW = '| LR514 | %s | %s | %s |\n' % (POINT, SUM, WHYROW)

for name, t in (('file', FILE), ('row', ROW)):
    for ch, nm in (('\u2014', 'an em dash'), ('\u2013', 'an en dash'), ('"', 'a quotation mark'), ('!', 'an exclamation mark'), ('\t', 'a tab')):
        need(ch not in t, '%s in the %s' % (nm, name))
    need(not re.search(r'scrap|crawl', t, re.I), 'a barred word in the ' + name)
    need(t.count('`') % 2 == 0, 'an odd number of code marks in the ' + name)
need('|' not in FILE, 'a | in the file')
c = ROW.rstrip('\n').split('|')
need(len(c) == 6 and c[0] == '' and c[-1] == '' and all(x.strip() for x in c[1:-1]), 'the row is not four full cells')
for p in p132[:3] + p144:
    need(FILE.count('\n\n' + p + '\n\n') == 1, 'a point does not stand whole in the file: ' + p[:40])
need(('P2C-132 ' + p132[3]) in FILE, 'P2C-132 (d) does not stand whole')
need(FILE.endswith('\n\n' + NOTE186 + '\n') and ROW.count(NOTE186) == 1, 'the note of P2C-186 (i) does not stand')
r186 = pathlib.Path(__import__('os').environ.get('DK_INPUTS', '/home/user/workspace/dk_decisions/round7')) / 'lead' / 'integrate3' / 'rulings_out' / 'P2C-186.md'
need((not r186.is_file()) or ('`' + NOTE186 + '`') in r186.read_text(encoding='utf-8'), 'the note is not the one P2C-186 (i) gives')
OUT.mkdir(exist_ok=True)
(OUT / 'LR514.md').write_text(FILE, encoding='utf-8')
(OUT / 'row.md').write_text(ROW, encoding='utf-8')
print('LR514: the file %d characters, %d paragraphs; the row %d characters, its Ruling cell %d (limit 1,500); 3 + 16 points proved letter for letter'
      % (len(FILE), len(paras), len(ROW) - 1, len(SUM)))
