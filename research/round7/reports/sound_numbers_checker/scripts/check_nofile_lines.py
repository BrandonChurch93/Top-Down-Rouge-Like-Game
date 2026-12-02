#!/usr/bin/env python3
"""check_nofile_lines.py <folder> <outdir>: the line numbers of SOUND.md that have no file name before them on their
line (ruling SND-18 point 5 of Project Planner, Dec 2, 2026). For each: which file it is a line of, whether that file is
byte for byte the same in the older copy and the plan as pushed, and whether the line holds what SOUND.md says of it.
  - in a table row: the file is the boss card of the land named nearest before the number in the row (`(LAn)`), or of
    the land in the first column where the row begins with a land number; boss-cards/LAn-*.md.
  - in text: a file named after the number (`line N of `file``) is taken; else the number is listed for the hand.
Writes plan_lines_nofile.tsv. Checker's own script; reads only."""
import sys, os, re, glob, collections
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import sections, plancopy
folder, outdir = sys.argv[1], sys.argv[2]
md = sections.load_md(folder); secs = sections.sections(md)
def sec_of(i):
    for k, t, a, b in secs:
        if a <= i <= b:
            return k
    return ''
FILE = re.compile(r'(?<![\w/.-])((?:[\w.-]+/)*[\w.-]+\.(?:md|txt|json|tsv|py))(?![\w])')
LNS = re.compile(r'\blines? (\d+(?:(?:, | and |, and | to |-| or )\d+)*)')
NEW, OLD = plancopy.NEW, plancopy.OLD
def card(n):
    g = glob.glob(os.path.join(NEW, 'game-plan', 'boss-cards', 'LA%s-*.md' % n))
    return os.path.relpath(g[0], NEW) if len(g) == 1 else ''
def find_file(name):
    for root, ds, fs in os.walk(NEW):
        if os.path.basename(name) in fs and os.path.join(root, os.path.basename(name)).endswith(name):
            return os.path.relpath(os.path.join(root, os.path.basename(name)), NEW)
    return ''
def same(rel):
    a, b = os.path.join(OLD, rel), os.path.join(NEW, rel)
    if not os.path.isfile(a):
        return 'not in the older copy'
    return 'byte for byte the same' if open(a, 'rb').read() == open(b, 'rb').read() else 'DIFFERS between the copies'
_cache = {}
def lines_of(rel):
    if rel not in _cache:
        _cache[rel] = open(os.path.join(NEW, rel), encoding='utf-8').read().split('\n')
    return _cache[rel]
rows = []
for i, l in enumerate(md, 1):
    fm = FILE.search(l); first = fm.start() if fm else len(l)
    for m in LNS.finditer(l[:first]):
        nums = [int(x) for x in re.findall(r'\d+', m.group(1))]
        if re.search(r' to |-', m.group(1)) and len(nums) == 2:
            nums = list(range(nums[0], nums[1] + 1)) if nums[1] - nums[0] < 40 else nums
        table = l.startswith('|')
        pre = l[:m.start()]; post = l[m.end():]
        rel = ''; how = ''
        if table:
            la = re.findall(r'\(LA(\d)\)', pre)
            cells = [c.strip() for c in l.strip().strip('|').split('|')]
            if la:
                rel = card(la[-1]); how = 'the card of the land named nearest before the number: (LA%s)' % la[-1]
            elif re.fullmatch(r'\d', cells[0]):
                rel = card(cells[0]); how = 'the card of the land in the first column: %s' % cells[0]
        else:
            fa = re.match(r' of `([^`]+\.md)`', post)
            if fa:
                rel = find_file(fa.group(1)); how = 'the file named straight after the number'
        # what SOUND.md says of the line
        qa = re.match(r'[:,]? ?`([^`]+)`', post)
        for n in nums:
            want = ''; verdict = ''; there = ''
            if not rel:
                verdict = 'no plan file: for the hand'
                # Line 1 and line 2 of the proposed budget (effects; music) are not lines of a file
                if not table and str(n) in ('1', '2') and re.search(r'\b[Ll]ine [12]\b', m.group(0)) and not re.search(r'\.md', l):
                    verdict = 'no plan file: a line of the proposed budget (line 1 effects, line 2 music), not a line of a file'
                rows.append((i, sec_of(i), 'table row' if table else 'text', n, '', '', '', verdict, (pre[-90:] + m.group(0) + post[:60])))
                continue
            ln = lines_of(rel)
            if n > len(ln):
                verdict = 'FAULT: the file has no such line'
            else:
                there = ln[n - 1]
                if qa and len(nums) == 1:
                    want = 'holds the words in code marks after the number: ' + qa.group(1)[:80]
                    verdict = 'the words stand at the line' if qa.group(1) in there else 'FAULT: the words do not stand at the line'
                elif re.search(r'entry key \d+ \($', pre):
                    want = 'is the Entry line of a body'
                    verdict = 'the line is an Entry line' if there.lstrip('- ').startswith('Entry') else 'FAULT: not an Entry line'
                elif re.search(r'Flinch $', pre):
                    want = 'is a Flinch line of a body'
                    verdict = 'the line holds Flinch' if 'Flinch' in there else 'FAULT: no Flinch at the line'
                else:
                    want = '(nothing to hold it against by script)'
                    verdict = 'the line is there; its words for the hand'
            rows.append((i, sec_of(i), 'table row' if table else 'text', n, rel, same(rel), how, verdict, (pre[-90:] + m.group(0) + post[:60]) + ' || ' + want + ' || AT THE LINE: ' + there[:160]))
os.makedirs(outdir, exist_ok=True)
cl = lambda s: str(s).replace('\t', ' ').replace('\n', ' ')
with open(os.path.join(outdir, 'plan_lines_nofile.tsv'), 'w', encoding='utf-8') as fh:
    fh.write('sound_md_line\tsection\tin\tline_named\tfile\tfile_in_both_copies\thow_the_file_was_found\tverdict\tcontext_and_the_line\n')
    for r in rows:
        fh.write('\t'.join(cl(x) for x in r) + '\n')
print('line numbers with no file name before them: %d (table rows %d, text %d)' % (len(rows), sum(1 for r in rows if r[2] == 'table row'), sum(1 for r in rows if r[2] == 'text')))
for k, v in sorted(collections.Counter((r[2], r[4] or '(no plan file)', r[5]) for r in rows).items()):
    print('  %-9s %-48s %-28s %d' % (k[0], k[1], k[2], v))
for k, v in sorted(collections.Counter((r[2], r[7]) for r in rows).items()):
    print('  %-9s %-60s %d' % (k[0], k[1], v))
for r in rows:
    if r[7].startswith('FAULT') or r[2] == 'text':
        print(('  SOUND.md line %d: %s | %s | %s' % (r[0], r[7], r[4], r[8]))[:330])
