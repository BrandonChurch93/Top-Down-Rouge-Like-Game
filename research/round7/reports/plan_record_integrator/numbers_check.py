#!/usr/bin/env python3
"""Numbers check of the plan record integrator.

For each edit of edits.json: every number in `new` (with its unit where it has one: L, s,
px, pt, degrees, %), every clock time, every date, every number written as a word (two to
twenty, the tens, third to tenth), every LR number and every name in code marks must stand
in the edit's `old` or in the source lines the edit names (ruling file and line span); a
name in code marks may instead be a file or folder that stands in the base copy.
What does not is printed with the edit's id; READING.md explains each one left over.

    python3 numbers_check.py --base <base copy of the repo> > numbers_check.txt

Sources named by key in edits.json: the ruling files under lead/, the lead's task file,
COMMON.md and LEAD-ANSWERS.md, his_words_sections.md and clock_A3.txt beside this script, and plan files of the
base copy (PLANB, LRB, SYSB, SMENUS). Python 3 standard library only.
"""
import argparse
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
LEAD = '/home/user/workspace/dk_decisions/round7/lead/'
SRC = {
    'HIS': os.path.join(HERE, 'his_words_sections.md'),
    'CLOCK': os.path.join(HERE, 'clock_A3.txt'),
    'TASK': LEAD + 'integrate2/TASK-plan_record_integrator.md',
    'COMMON': LEAD + 'integrate2/COMMON.md',
    'ANSWERS': LEAD + 'integrate2/LEAD-ANSWERS.md',
    'R6': LEAD + 'RULINGS-6.md',
    'R7': LEAD + 'RULINGS-7.md',
    'KIT2': LEAD + 'KIT-RULINGS-2.md',
    'G2': LEAD + 'g2/RULINGS-G2.md',
    'G_RULING': LEAD + 'g23/RULING.md',
    'G_D': LEAD + 'g23/RULING-D.md',
    'G_B2': LEAD + 'g23/RULING-BOARDS-2.md',
    'G_B3': LEAD + 'g23/RULING-BOARDS-3.md',
    'G_B4': LEAD + 'g23/RULING-BOARDS-4.md',
    'G_B5': LEAD + 'g23/RULING-BOARDS-5.md',
    'G_B6': LEAD + 'g23/RULING-BOARDS-6.md',
    'G_B7': LEAD + 'g23/RULING-BOARDS-7.md',
    'G_ORDER': LEAD + 'g23/MARKS-ORDER-ref-chat.md',
    'G_M5B': LEAD + 'g23/RULING-M5b.md',
    'G_WHO': LEAD + 'g23/RULING-MARKS-WHO.md',
    'G_WIDTHS': LEAD + 'g23/RULING-WIDTHS.md',
    'G_P8': LEAD + 'g23/RULING-PART8.md',
}
BASE = {'PLANB': 'PLAN.md', 'LRB': 'game-plan/LEAD-RULINGS.md', 'SYSB': 'game-plan/GAME-PLAN-systems.md',
        'SMENUS': 'game-plan/SCREENS-menus.md'}

WORDS = {'two': 2, 'three': 3, 'four': 4, 'five': 5, 'six': 6, 'seven': 7, 'eight': 8, 'nine': 9, 'ten': 10,
         'eleven': 11, 'twelve': 12, 'thirteen': 13, 'fourteen': 14, 'fifteen': 15, 'sixteen': 16, 'seventeen': 17,
         'eighteen': 18, 'nineteen': 19, 'twenty': 20, 'thirty': 30, 'forty': 40, 'fifty': 50, 'sixty': 60,
         'seventy': 70, 'eighty': 80, 'ninety': 90,
         'third': 3, 'fourth': 4, 'fifth': 5, 'sixth': 6, 'seventh': 7, 'eighth': 8, 'ninth': 9, 'tenth': 10}

TIME = re.compile(r'(?<![\w:.])(\d{1,2}:\d{2}) ?([AP]M)\b')
DATE = re.compile(r'\b(Nov \d{1,2})(?:, (\d{4}))?')
LRN = re.compile(r'\bLR(\d+)\b')
# what follows an LR number as its points: (4), (2a), (14) point 2, (1), (7) and (9)
POINTS = re.compile(r'(\bLR\d+)((?:(?:,| and| to)? \((?:\d+[a-z]?|[a-z])\)(?: point \d+)?)+)')
CODE = re.compile(r'(?<![\w.])[A-Za-z#_][A-Za-z_]*\d[\w.#-]*')
NUM = re.compile(r'(?<![\w.,:#-])(\d{1,3}(?:,\d{3})+|\d+)(\.\d+)?(?: ?(L2|L\b|s\b|px\b|pt\b|degrees\b|%|percent\b))?(?![\w]|\.\d|:\d)')
TICK = re.compile(r'`([^`\n]+)`')


def tokens(text, strip_ticks):
    """Sets of what a text states: times, dates, LR numbers, numbers with unit, number words."""
    out = {'time': set(), 'date': set(), 'lr': set(), 'num': set(), 'word': set(), 'tick': set()}
    for m in TICK.finditer(text):
        out['tick'].add(m.group(1))
    if strip_ticks:
        text = TICK.sub(' ', text)
    for m in TIME.finditer(text):
        out['time'].add(m.group(1) + ' ' + m.group(2))
    text = TIME.sub(' ', text)
    for m in DATE.finditer(text):
        out['date'].add(m.group(1))
        if m.group(2):
            out['date'].add(m.group(2))
    text = DATE.sub(' ', text)
    for m in LRN.finditer(text):
        out['lr'].add(m.group(1))
    text = POINTS.sub(' ', text)
    text = LRN.sub(' ', text)
    text = CODE.sub(' ', text)
    for m in NUM.finditer(text):
        val = float(m.group(1).replace(',', '') + (m.group(2) or ''))
        unit = (m.group(3) or '').replace('percent', '%')
        out['num'].add((val, unit, m.group(0).strip()))
    for w in re.findall(r'[A-Za-z]+', text):
        if w.lower() in WORDS:
            out['word'].add(w.lower())
    return out


def lines_of(path, a, b):
    ls = open(path, encoding='utf-8').read().split('\n')
    return '\n'.join(ls[a - 1:b])


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--base', required=True, help='the base copy of the repo (never edited)')
    a = ap.parse_args()
    edits = json.load(open(os.path.join(HERE, 'edits.json'), encoding='utf-8'))
    left = 0
    checked = 0
    print('numbers_check: %d edits. For each: what its new string states, and what of that stands neither in its old string nor in its source lines.' % len(edits))
    print()
    for e in edits:
        src_text = e['old'] + '\n' + e['ruling']
        names = []
        for key, s, t in e['sources']:
            path = SRC.get(key) or os.path.join(a.base, BASE[key])
            src_text += '\n' + lines_of(path, s, t)
            names.append('%s %d-%d' % (key, s, t))
        new = tokens(e['new'], True)
        src = tokens(src_text, False)
        miss = []
        for t in sorted(new['time']):
            if t not in src['time']:
                miss.append('time ' + t)
        for d in sorted(new['date']):
            if d not in src['date']:
                miss.append('date ' + d)
        for n in sorted(new['lr'], key=int):
            if n not in src['lr']:
                miss.append('LR' + n)
        src_vals = {(v, u) for v, u, _ in src['num']}
        src_any = {v for v, u, _ in src['num']}
        src_wordvals = {WORDS[w] for w in src['word']}
        for v, u, shown in sorted(new['num']):
            if (v, u) in src_vals:
                continue
            if u == '' and (v in src_any or v in src_wordvals):
                continue
            miss.append('number ' + shown + (' (the source has it with another unit or none)' if v in src_any else ''))
        for w in sorted(new['word']):
            if w not in src['word'] and float(WORDS[w]) not in src_any:
                miss.append('number word ' + w)
        for name in sorted(new['tick']):
            # a name in code marks is found in old or source, or is a file or folder of the base copy
            if name not in src_text and not os.path.exists(os.path.join(a.base, name)):
                miss.append('name in code marks `' + name + '`')
        n_checked = sum(len(new[k]) for k in new)
        checked += n_checked
        left += len(miss)
        print('%s  %s  (%s)' % (e['id'], e['file'], e['ruling']))
        print('   sources: ' + ', '.join(names))
        print('   stated in new: %d times, %d dates, %d LR numbers, %d numbers, %d number words, %d names in code marks' % (
            len(new['time']), len(new['date']), len(new['lr']), len(new['num']), len(new['word']), len(new['tick'])))
        if miss:
            for m in miss:
                print('   NOT IN OLD OR SOURCE: ' + m)
        else:
            print('   all found')
    print()
    print('Total: %d things checked in %d edits; %d not found in old or source (each explained in READING.md).' % (checked, len(edits), left))
    return 0


if __name__ == '__main__':
    sys.exit(main())
