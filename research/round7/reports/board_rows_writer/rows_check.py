#!/usr/bin/env python3
"""Checks rows.md (LR459 to LR466 and LR472) against the ruling files it was written from.
Python 3 standard library only. Exit 0 only if every check holds. Prints each miss with the row's number."""
import json, os, re, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
R7 = os.path.dirname(HERE)                      # .../dk_decisions/round7
LEAD = os.path.join(R7, 'lead')
REPO = '/home/user/workspace/tdr_r6'            # read only; one path at a time, by name
COMPOSE = '/home/user/workspace/dk_compose'
WANT = [459, 460, 461, 462, 463, 464, 465, 466, 472]
GIVEN = ['RULINGS-6.md', 'RULINGS-7.md', 'g23/RULING-BOARDS-2.md', 'g23/RULING-BOARDS-3.md',
         'g23/RULING-BOARDS-4.md', 'g23/RULING-BOARDS-5.md', 'g23/RULING-BOARDS-6.md',
         'g23/RULING-BOARDS-7.md', 'g23/MARKS-ORDER-ref-chat.md', 'g23/RULING-M5b.md',
         'g2/RULINGS-G2.md', 'g23/RULING-PART8.md']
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
words = json.load(open(os.path.join(LEAD, 'integrate2', 'his_words_nov30.json'), encoding='utf-8'))

misses = []
def miss(n, what):
    misses.append('LR%s: %s' % (n, what))

lines = open(os.path.join(HERE, 'rows.md'), encoding='utf-8').read().split('\n')
if lines and lines[-1] == '':
    lines = lines[:-1]
got = []
notes = []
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
            elif path.startswith('research/round7/compose/'):
                local = os.path.join(COMPOSE, path[len('research/round7/compose/'):])
                ok = os.path.exists(local)
            elif re.match(r'(game-plan|references|prompts|research)/', path):
                r = subprocess.run(['git', '-C', REPO, 'cat-file', '-e', 'origin/main:' + path.rstrip('/')],
                                   stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
                ok = (r.returncode == 0)
            else:
                ok = None   # a short file name, given as the ruling gives it
                if norm(bt) not in corpus:
                    miss(n, 'file name in backticks not in the ruling files: ' + bt)
            if ok is False:
                notes.append('LR%s: cited file not found on this machine or on origin/main: %s' % (n, path))
        else:
            if norm(bt) not in corpus:
                miss(n, 'name in backticks not in the ruling files: ' + bt)
    # the machine's own paths never stand in a row
    if '/home/user' in line or '/tmp/' in line:
        miss(n, 'a path on this machine')
    # Brandon's two messages on the title word, whole, in LR459
    if n == '459':
        for k in ('m43', 'm44'):
            if '"' + words[k] + '"' not in line:
                miss(n, 'Brandon\'s message %s is not quoted whole and exactly' % k)

if got != WANT:
    miss('-', 'row numbers are %s, wanted %s' % (got, WANT))

print('rows read: %d (%s)' % (len(got), ', '.join('LR%d' % g for g in got)))
print('ruling files read: %d' % len(GIVEN))
for x in notes:
    print('NOTE ' + x)
if misses:
    print('MISSES: %d' % len(misses))
    for x in misses:
        print('MISS ' + x)
    sys.exit(1)
print('MISSES: 0')
print('ALL CHECKS HOLD')
