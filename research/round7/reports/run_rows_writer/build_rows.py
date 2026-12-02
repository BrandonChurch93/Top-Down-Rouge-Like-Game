#!/usr/bin/env python3
"""Builds rows.md from the row sources in src/ (one block per row: @@ LR<n>, @P, @R, @W).
Lines of a cell are joined with one space. Standard library only."""
import glob, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
FILES = {
    'R': 'game-plan/SCREENS-run.md', 'T': 'game-plan/GAME-PLAN-text.md',
    'X': 'game-plan/GAME-PLAN-exact-rules.md', 'L': 'game-plan/LEAD-RULINGS.md',
    'S': 'game-plan/GAME-PLAN-settings.md', 'B': 'game-plan/BALANCE.md',
    'BF': 'game-plan/BALANCE-feel.md', 'SY': 'game-plan/GAME-PLAN-systems.md',
    'CAT': 'game-plan/GAME-PLAN-catalogue.md', 'R5': 'references/drafts/round-5/README.md',
    'RUL3': 'research/round7/lead/RULINGS-3.md', 'RUL4': 'research/round7/lead/RULINGS-4.md',
    'RUL5': 'research/round7/lead/RULINGS-5.md', 'K': 'research/round7/lead/KIT-RULINGS.md',
    'G': 'research/round7/lead/KIT-GAP-RULINGS.md', 'D': 'research/round7/lead/DECISIONS-SECOND-PASS.md',
    'U': 'research/round7/reports/rulings_drafter_screens/rows.md',
    'DK': 'research/round7/compose/dk/README.md',
}
OPEN = ("STATED by Project Planner in the sixth file of rulings, Nov 30, 2026, 11:23 AM MT "
        "(`research/round7/lead/RULINGS-6.md`, Part 2, R{n}), answering question {n} of the 44 open questions "
        "of the run screens, numbered as in the run list builder's draft answers of 3:20 AM MT, Nov 30 "
        "(`research/round7/compose/list/answers_run_draft.md`, row {n}).")
DRAFT = ("The draft's grounds, with the draft's own labels (its quotes were checked by script against the plan "
         "at commit `90f4974`, and its line numbers are of that commit):")
LEADLINES = "The line numbers in the Ruling cell are the lead's, read on `origin/main` at `beaeda0`."
PRAC = ("Practice R{n}, STATED by the practice reader (`research/round7/reports/run_practice_reader/practice.md`, "
        "R{n}, read 3:07 to 3:17 AM MT, Nov 30, 2026); the labels that follow are the reader's own.")
NOCOMP = "Vampire Survivors and Survivor.io: UNKNOWN, not looked for."
END = "PROPOSAL of Project Planner."

def expand(t):
    t = re.sub(r'\{OPEN:(\d+)\}', lambda m: OPEN.format(n=m.group(1)), t)
    t = re.sub(r'\{PRAC:(\d+)\}', lambda m: PRAC.format(n=m.group(1)), t)
    t = t.replace('{DRAFT}', DRAFT).replace('{LEADLINES}', LEADLINES)
    t = t.replace('{NOCOMP}', NOCOMP).replace('{END}', END)
    t = re.sub(r'\[\[([A-Z0-9]+)\]\]', lambda m: '`' + FILES[m.group(1)] + '`', t)
    return t

def cell(lines):
    t = ' '.join(l.strip() for l in lines if l.strip())
    t = expand(t)
    t = re.sub(r'\s+', ' ', t).strip()
    return t

rows = {}
for path in sorted(glob.glob(os.path.join(HERE, 'src', '*.txt'))):
    cur, part = None, None
    for line in open(path, encoding='utf-8').read().split('\n'):
        if line.startswith('@@ '):
            cur = line[3:].strip(); assert cur not in rows, cur
            rows[cur] = {'P': [], 'R': [], 'W': []}; part = None
        elif line.strip() in ('@P', '@R', '@W'):
            part = line.strip()[1]
        elif cur and part:
            rows[cur][part].append(line)

out, bad = [], 0
for name in sorted(rows, key=lambda s: int(s[2:])):
    cells = [name] + [cell(rows[name][k]) for k in 'PRW']
    for c in cells:
        if '|' in c or '\n' in c or not c or '{' in re.sub(r'`[^`]*`', '', c) and re.search(r'\{(OPEN|PRAC|DRAFT|END|NOCOMP|LEADLINES)', c) or '[[' in c:
            print('BAD CELL in', name, ':', c[:80]); bad += 1
    out.append('| ' + ' | '.join(cells) + ' |')
open(os.path.join(HERE, 'rows.md'), 'w', encoding='utf-8').write('\n'.join(out) + '\n')
print(len(out), 'rows written;', bad, 'bad cells')
sys.exit(1 if bad else 0)
