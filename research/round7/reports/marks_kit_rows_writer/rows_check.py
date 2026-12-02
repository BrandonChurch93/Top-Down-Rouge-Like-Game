#!/usr/bin/env python3
"""Checks rows.md (LR467 to LR471) against the ruling files and drafts it was written from.
Python 3 standard library only. Exit 0 only if every check holds. Prints each miss with the row's number."""
import json, os, re, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
R7 = os.path.dirname(HERE)                      # .../dk_decisions/round7
LEAD = os.path.join(R7, 'lead')
REPO = '/home/user/workspace/tdr_r6'            # read only; one path at a time, by name
WANT = [467, 468, 469, 470, 471]
# the ruling files (links must stand in these)
RULINGS = ['g23/RULING-MARKS-WHO.md', 'KIT-RULINGS-2.md', 'g23/RULING-WIDTHS.md', 'g23/RULING-PART8.md',
           'g23/RULING-D.md']
# the drafts the rulings name (numbers may stand in these too)
DRAFTS = ['mail/REF-CHAT-0433.md', 'mail/REF-CHAT-1000.md']
REPORTS = ['behaviours', 'elites', 'bosses_a', 'bosses_b', 'bosses_c', 'lords']
PLAN = ['game-plan/SPINE.md', 'game-plan/ENEMIES-behaviours.md']   # read from origin/main, for the words the rows quote
UNKNOWN_LINE = 'Vampire Survivors and Survivor.io: UNKNOWN, not looked for.'
END = 'PROPOSAL of Project Planner.'
BANNED = re.compile(r'scrap(e|es|ed|ing|er)\b|crawl', re.I)
LINK = re.compile(r'\[([^\]]+)\]\((https?://[^\s]+?)\)(?=[\s.,;:)]|$)')

# Counts the writer worked out (how many places a ruling changes in a file, how many rows of a table).
# The ruling files give the lines; the counts are the writer's. Each stands in READING.md under
# "Numbers worked out" with its working. The check proves that each phrase still stands in its row, so the
# two files cannot drift apart, and prints it as a note. (row, phrase)
COUNTS = [
    (467, 'Of its 25 rows, eight regular attacks lose their ground mark'),
    (467, 'Eleven keep their danger mark'),
    (467, 'Six keep their neutral cue'),
    (467, 'Two never had a mark and have none'),
    (469, '(45 picks)'), (469, '(3 picks)'), (469, '(6 picks)'),
    (471, '5 in B (lines 320, 568, 572, 693, 831), 2 in Beh (255, 571), 3 in LA1 (line 67 once, line 240 twice), 1 in LA3 (line 60)'),
    (471, 'five more strings change (lines 349, 353, 733, 1205, 1228'),
    (471, 'on eight land cards (LA1 145, LA2 137, LA3 137, LA4 154, LA5 129, LA6 129, LA7 162, LA8 167)'),
    (471, '6 in B (line 280 twice, lines 397, 401, 470, 659) and 5 on the land cards (LA3 81, LA4 95, LA5 76 twice, LA6 76)'),
    (471, '4 in LA2 (line 113 once, line 115 twice, line 168 once) and 1 in B (line 557)'),
    (471, '8 in LA4 (lines 41, 42, 44, 70, 73 and 294 once each, line 43 twice), 1 in LA3 (line 85), 3 in LA5 (lines 28, 80, 83)'),
    (471, '7 in LA7 (line 53 three times, lines 56, 165, 166, 265), 3 in LA8 (lines 52, 170, 246), 1 in Beh (line 598), 1 in `game-plan/BALANCE.md` (line 1234)'),
    (471, '2 in B (line 144), 1 in Beh (line 38), 1 in Lords (line 30), 6 in `game-plan/BALANCE-feel.md` (lines 189, 289, 308, 328, 367, 536), 2 in `game-plan/model/check_feel.py` (lines 56 and 470)'),
    (471, '15 on 14 lines of Lords (85, 142, 147, 158, 196, 252, 258, 263, 298, 352, 419, 519 twice, 587, 641)'),
    (471, '2 in Beh (line 554, and one sentence added under the table at line 717)'),
    (471, '11 on 7 lines of E (line 339 three times, 344, 345 twice, 332, 600, 577 twice, 610) and 1 in rosters (line 585)'),
    (471, 'Three cards change, and the Troll\'s first pool moves'),
    (471, 'and the three of (2a)'),
]
WORKED = set()   # (row, number, unit) for a number with a unit that the writer worked out: none

def norm(s):
    return re.sub(r'\s+', ' ', s)

def show(path):
    r = subprocess.run(['git', '-C', REPO, 'show', 'origin/main:' + path], capture_output=True, text=True)
    return r.stdout if r.returncode == 0 else ''

rulings_raw = ''
for g in RULINGS:
    rulings_raw += open(os.path.join(LEAD, g), encoding='utf-8').read() + '\n'
drafts_raw = ''
for g in DRAFTS:
    drafts_raw += open(os.path.join(LEAD, g), encoding='utf-8').read() + '\n'
for g in REPORTS:
    drafts_raw += open(os.path.join(R7, 'gap_recheck', g, 'REPORT.md'), encoding='utf-8').read() + '\n'
plan_raw = ''.join(show(p) + '\n' for p in PLAN)
corpus = norm(rulings_raw + drafts_raw)
corpus_all = norm(rulings_raw + drafts_raw + plan_raw)
his = json.load(open(os.path.join(LEAD, 'integrate2', 'his_words_nov30.json'), encoding='utf-8'))
his_all = norm(' '.join(his.values()))

misses, notes = [], []
def miss(n, what):
    misses.append('LR%s: %s' % (n, what))

def numbers(cell):
    out = set()
    for mm in re.finditer(r'(?<![\w.#-])(\d[\d,]*(?:\.\d+)?)\s?(L\*|L/s|L|s|px|pt|%|dE|degrees?)(?![\w])', cell):
        out.add((mm.group(1), mm.group(2)))
    for mm in re.finditer(r'(?<![\w.#/-])(\d+\.\d+)(?![\w]|\.\d)', cell):
        out.add((mm.group(1), ''))
    return out

def stands(num, unit):
    nn = re.escape(num)
    if unit == '':
        return re.search(r'(?<![\d.])' + nn + r'(?![\d])', corpus) is not None
    u = re.escape(unit)
    if unit.startswith('degree'):
        u = r'(?:degrees?|deg)'
    if re.search(r'(?<![\d.])' + nn + r'[\s-]?' + u + r'(?![A-Za-z])', corpus):
        return True
    # a unit shared by a range or a list: "2.10 to 3.10 L", "67, 90 and 113 degrees", "477 x 223"
    if re.search(r'(?<![\d.])' + nn + r'(?:,| to| and| or| x| by|/| ->| against)[^.;]{0,60}?\d\s?' + u + r'(?![A-Za-z])', corpus):
        return True
    # a setting's value written without its unit: `name` = 2.5, `name` 1.6 -> 2.1
    return re.search(r'`\s?(?:=\s?)?(?:[\d.]+ -> )?' + nn + r'(?![\d.]*\d)', corpus) is not None

lines = open(os.path.join(HERE, 'rows.md'), encoding='utf-8').read().split('\n')
if lines and lines[-1] == '':
    lines = lines[:-1]
got = []
for line in lines:
    m = re.match(r'\| LR(\d+) \|', line)
    n = m.group(1) if m else '?'
    if not m:
        miss(n, 'line does not start "| LR<n> |": ' + line[:60]); continue
    got.append(int(n))
    if not line.endswith(' |'):
        miss(n, 'line does not end " |"')
    parts = line.split('|')
    if len(parts) != 6 or parts[0] != '' or parts[5] != '':
        miss(n, 'splitting on | gives %d cells, not 4' % (len(parts) - 2)); continue
    no, point, ruling, why = [c.strip() for c in parts[1:5]]
    for name, cell in (('Point', point), ('Ruling', ruling), ('Why', why)):
        if not cell:
            miss(n, name + ' cell is empty')
    if not why.endswith(END):
        miss(n, 'Why does not end "%s"' % END)
    if not why.startswith('STATED by Project Planner in '):
        miss(n, 'Why does not open "STATED by Project Planner in"')
    if not (LINK.search(why) or UNKNOWN_LINE in why or re.search(r'Vampire Survivors|Survivor\.io', why)):
        miss(n, 'Why has no link, no UNKNOWN line and names neither game')
    if '\u2014' in line or '\u2013' in line:
        miss(n, 'an em dash or en dash')
    b = BANNED.search(line)
    if b:
        miss(n, 'banned word: ' + b.group(0))
    if '!' in line or 'UTC' in line or '->' in line:
        miss(n, 'an exclamation mark, UTC or an arrow')
    # links: address letter for letter in the ruling files; the words are the file's own
    for text, url in LINK.findall(line):
        if url not in rulings_raw:
            miss(n, 'link address not in the ruling files: ' + url)
        if '[%s](%s)' % (text, url) not in rulings_raw:
            miss(n, 'link words differ from the ruling file: [%s]' % text)
    bare = re.sub(r'\]\(https?://[^\s]+?\)(?=[\s.,;:)]|$)', ']', line)
    for u in re.findall(r'https?://\S+', bare):
        miss(n, 'bare address: ' + u)
    # numbers with a unit, and bare decimals: Ruling cell (and the Why cell too)
    for name, cell in (('Ruling', ruling), ('Why', why)):
        for num, unit in sorted(numbers(cell)):
            if stands(num, unit):
                continue
            if (int(n), num, unit) in WORKED:
                notes.append('LR%s: %s cell: %s %s is worked out; see READING.md' % (n, name, num, unit)); continue
            miss(n, '%s cell: number not in the ruling files or drafts: %s %s' % (name, num, unit))
    # times: only times read in the files
    for t in sorted(set(re.findall(r'\d{1,2}:\d\d [AP]M', line))):
        if t not in corpus:
            miss(n, 'time not in the ruling files: ' + t)
        if not re.search(re.escape(t) + r' MT', line):
            miss(n, 'time without MT: ' + t)
    # double quotation marks hold Brandon's words only, letter for letter
    if line.count('"') % 2:
        miss(n, 'an odd number of quotation marks')
    for q in re.findall(r'"([^"]+)"', line):
        if norm(q) not in his_all:
            miss(n, 'quoted words are not Brandon\'s, letter for letter: "%s"' % q[:70])
    # backticks: a repo path must exist; plan words and names must stand in the files
    for bt in re.findall(r'`([^`]+)`', line):
        if re.match(r'(research|game-plan|references)/', bt):
            path = bt.rstrip('/')
            if path.startswith('research/round7/lead/'):
                ok = os.path.exists(os.path.join(LEAD, path[len('research/round7/lead/'):]))
            elif path.startswith('research/round7/reports/gap_recheck_'):
                ok = os.path.exists(os.path.join(R7, 'gap_recheck', path[len('research/round7/reports/gap_recheck_'):]))
            else:
                ok = subprocess.run(['git', '-C', REPO, 'cat-file', '-e', 'origin/main:' + path],
                                    capture_output=True).returncode == 0
            if not ok and norm(bt) not in corpus_all:
                miss(n, 'path not found: ' + bt)
        elif norm(bt) not in corpus_all:
            miss(n, 'words in backticks not in the ruling files, drafts or plan: `%s`' % bt[:70])
    if re.search(r'/home/|/tmp/', line):
        miss(n, 'a machine path')

if got != WANT:
    miss('?', 'row numbers are %s, wanted %s' % (got, WANT))

# LR467: his message whole, and the SPINE line exact
row = {int(re.match(r'\| LR(\d+)', l).group(1)): l for l in lines if re.match(r'\| LR(\d+)', l)}
if 467 in row:
    if '"' + his['m45'] + '"' not in row[467]:
        miss(467, 'Brandon\'s message is not whole, letter for letter')
    for must in ('(as widened by LR473)', '(Read with LR474 for the cases MW1 to MW9 left open.)',
                 'every attack that can hurt the knight from more than one length away shows its mark before it lands'):
        if must not in row[467]:
            miss(467, 'missing: ' + must)
    if 'every attack that can hurt the knight from more than one length away shows its mark before it lands' not in norm(show('game-plan/SPINE.md')):
        miss(467, 'the SPINE line is not in game-plan/SPINE.md at origin/main')
if 471 in row and 'the sentences, old and new, card by card, are in `research/round7/lead/g23/RULING-WIDTHS.md`, sections WD4 to WD13' not in row[471].replace('The sentences', 'the sentences'):
    miss(471, 'missing the sentence that says where the card lines are')

# the worked-out counts: each phrase must stand in its row
for n, phrase in COUNTS:
    if n in row and phrase in row[n]:
        notes.append('LR%d: worked-out count, see READING.md: %s' % (n, phrase[:90]))
    else:
        miss(n, 'worked-out count listed in the check is not in the row: ' + phrase[:90])
# LR469: the three lists of picks hold 45, 3 and 6 numbers, and together every pick from 1 to 54 once
if 469 in row:
    r = row[469]
    def lst(a, b):
        m = re.search(re.escape(a) + r'([\d, and]+?)' + re.escape(b), r)
        return [int(x) for x in re.findall(r'\d+', m.group(1))] if m else []
    l1 = lst('(45 picks): ', '. Confirmed with one change each')
    l2 = lst('(3 picks): ', '. Changed or closed')
    l3 = lst('(6 picks): ', '. The words of picks')
    if (len(l1), len(l2), len(l3)) != (45, 3, 6) or sorted(l1 + l2 + l3) != list(range(1, 55)):
        miss(469, 'the three lists of picks are %d, %d and %d long or do not hold 1 to 54 once each' % (len(l1), len(l2), len(l3)))
    kp = open(os.path.join(LEAD, 'KIT-RULINGS-2.md'), encoding='utf-8').read()
    m = re.search(r'Confirmed as they stand, and now rulings: ([\d, ]+)\.', kp)
    if not m or [int(x) for x in re.findall(r'\d+', m.group(1))] != l1:
        miss(469, 'the list of picks confirmed as they stand differs from the ruling file')
    for mm in re.finditer(r'\((\d+)\) KP(\d+)', r):
        if mm.group(1) != mm.group(2):
            miss(469, 'point (%s) is not pick KP%s' % (mm.group(1), mm.group(2)))
for x in notes:
    print('NOTE ' + x)
for x in misses:
    print('MISS ' + x)
print('%d rows, %d misses, %d worked-out numbers noted' % (len(got), len(misses), len(notes)))
sys.exit(1 if misses else 0)
