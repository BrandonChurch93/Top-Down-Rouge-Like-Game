#!/usr/bin/env python3
"""Build rows.md from src/batch*.txt (the rows of LR378 to LR457, M1 to M80).

Source form, one block per row:
    @@ <M number>
    P: point
    R: ruling
    W: why (without the fixed opening and without the closing words)
A cell may run over several lines; they are joined with one space.
${NAME} tokens are short names of files and fixed phrases (TOK below).
Standard library only. Usage: python3 build_rows.py
"""
import glob, os, re, sys
from string import Template

HERE = os.path.dirname(os.path.abspath(__file__))
TOK = {
    'SM': '`game-plan/SCREENS-menus.md`',
    'ST': '`game-plan/GAME-PLAN-settings.md`',
    'TX': '`game-plan/GAME-PLAN-text.md`',
    'ER': '`game-plan/GAME-PLAN-exact-rules.md`',
    'CAT': '`game-plan/GAME-PLAN-catalogue.md`',
    'LRF': '`game-plan/LEAD-RULINGS.md`',
    'KR': '`research/round7/lead/KIT-RULINGS.md`',
    'KGR': '`research/round7/lead/KIT-GAP-RULINGS.md`',
    'R3': '`research/round7/lead/RULINGS-3.md`',
    'R5': '`research/round7/lead/RULINGS-5.md`',
    'ROWS': '`research/round7/reports/rulings_drafter_screens/rows.md`',
    'README': "the layout library's README (`research/round7/compose/dk/README.md`)",
    'PR': '`research/round7/reports/menu_practice_reader/practice.md`',
    'PRN': '`research/round7/reports/menu_practice_reader/practice.md`; what follows from that file is STATED by the menu practice reader, not read by the lead',
    'D': "read by the draft's maker at 90f4974",
    'L': 'read by the lead at beaeda0',
    'UNK': 'Vampire Survivors and Survivor.io: UNKNOWN, not looked for.',
    'SIOPIX': '[Survivor.io reference pictures](https://dumbgamelab.com/ref/en/survivor-io/)',
    'VSW': 'https://vampire.survivors.wiki/w',
    'XAG': 'https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines',
    'HIG': 'https://developer.apple.com/design/human-interface-guidelines',
    'TALK': "[TalkAndroid's Survivor.io guide](https://www.talkandroid.com/24372-survivor-io-ultimate-game-guide-with-tips-2023/)",
}
OPEN = ('STATED by Project Planner in the sixth file of rulings, Nov 30, 2026, 11:48 AM MT '
        '(`research/round7/lead/RULINGS-6.md`, Part 3, {part}), answering open question {n} of the menu screens '
        'as the screen list builder drafted it at 3:21 AM MT the same day '
        '(`research/round7/compose/list/answers_menus_draft.md`, row {n}).')
CLOSE = 'PROPOSAL of Project Planner.'


def main():
    rows = {}
    for f in sorted(glob.glob(os.path.join(HERE, 'src', 'batch*.txt'))):
        cur, cell = None, None
        for line in open(f, encoding='utf-8').read().split('\n'):
            if line.startswith('@@ '):
                cur = int(line[3:].strip())
                assert cur not in rows, cur
                rows[cur] = {'P': [], 'R': [], 'W': []}
                cell = None
            elif cur and line[:3] in ('P: ', 'R: ', 'W: '):
                cell = line[0]
                rows[cur][cell].append(line[3:].strip())
            elif cur and cell and line.strip():
                rows[cur][cell].append(line.strip())
    out = []
    for m in sorted(rows):
        c = {k: Template(' '.join(v)).substitute(TOK) for k, v in rows[m].items()}
        for k in c:
            c[k] = re.sub(r'\s+', ' ', c[k]).strip()
            assert c[k], (m, k)
        why = OPEN.format(n=m, part=('M26 and M26a' if m == 26 else f'M{m}')) + ' ' + c['W'] + ' ' + CLOSE
        out.append(f"| LR{377 + m} | {c['P']} | {c['R']} | {why} |")
    open(os.path.join(HERE, 'rows.md'), 'w', encoding='utf-8').write('\n'.join(out) + '\n')
    print(f'{len(out)} rows written')


if __name__ == '__main__':
    sys.exit(main())
