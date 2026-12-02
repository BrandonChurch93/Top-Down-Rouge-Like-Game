#!/usr/bin/env python3
"""Adds section 12 to references/SHEETS-PLAN.md, after section 11, once.

    python3 append_section12.py --root <copy of the repo>

The section's words are section12.md beside this script: a heading and a lead-in worded by
the assembler, then the 17 lines of part 1 of the sheets plan integrator's FOR-OTHERS.md,
letter for letter (checked here against that file when it can be read).
A second run sees the heading and changes nothing. Standard library only.
"""
import argparse, pathlib, sys
HERE = pathlib.Path(__file__).resolve().parent
SRC = pathlib.Path('/home/user/workspace/dk_decisions/round7/sheets_plan_integrator/FOR-OTHERS.md')

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--root', required=True); a = ap.parse_args()
    p = pathlib.Path(a.root) / 'references' / 'SHEETS-PLAN.md'
    t = p.read_text(encoding='utf-8')
    sec = (HERE / 'section12.md').read_text(encoding='utf-8')
    lines = sec.rstrip('\n').split('\n')
    items = lines[4:]
    if len(items) != 17 or any(not l.startswith('%d. ' % (i + 1)) for i, l in enumerate(items)):
        print('REFUSED: section12.md does not hold 17 numbered lines'); return 1
    if SRC.is_file():
        if SRC.read_text(encoding='utf-8').split('\n')[6:23] != items:
            print('REFUSED: the 17 lines differ from FOR-OTHERS.md lines 7 to 23'); return 1
        print('the 17 lines equal FOR-OTHERS.md lines 7 to 23, letter for letter')
    if '\n## 12. ' in t:
        if sec in t:
            print('section 12 already stands, letter for letter; nothing changed'); return 0
        print('REFUSED: a section 12 stands in other words'); return 1
    heads = [l for l in t.split('\n') if l.startswith('## ')]
    if not heads[-1].startswith('## 11. ') or not t.endswith('\n') or t.endswith('\n\n'):
        print('REFUSED: section 11 is not the last section, or the file does not end with one line break'); return 1
    before = t.count('\n')
    out = t + '\n' + sec
    p.write_text(out, encoding='utf-8')
    print('references/SHEETS-PLAN.md: section 12 added; lines %d before, %d after' % (before, out.count('\n')))
    return 0

if __name__ == '__main__':
    sys.exit(main())
