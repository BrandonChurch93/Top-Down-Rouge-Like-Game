#!/usr/bin/env python3
"""Build the whole P2C-193 body from part 1 (a to v), part 2 (w to bk) and the last point (bl).
Usage: build_193.py <file with the text of (bl)>   -> drafts/P2C-193.md"""
import sys, os, re
D = os.path.dirname(os.path.abspath(__file__))
p1 = open(os.path.join(D, 'P2C-193-part1.orig.md'), encoding='utf-8').read().rstrip('\n').split('\n')
p2 = open(os.path.join(D, 'P2C-193-part2.md'), encoding='utf-8').read().rstrip('\n').split('\n')
bl = open(sys.argv[1], encoding='utf-8').read().strip()
assert len(p1) == 23 and len(p2) == 41, (len(p1), len(p2))


def sub(lines, tag, old, new, count=1):
    for i, l in enumerate(lines):
        if l.startswith(tag):
            assert l.count(old) == count, (tag, old[:50], l.count(old))
            lines[i] = l.replace(old, new); return
    raise SystemExit('no line ' + tag)


def app(lines, tag, more):
    for i, l in enumerate(lines):
        if l.startswith(tag): lines[i] = l.rstrip() + ' ' + more; return
    raise SystemExit('no line ' + tag)


def put(lines, tag, whole):
    for i, l in enumerate(lines):
        if l.startswith(tag): lines[i] = whole; return
    raise SystemExit('no line ' + tag)


# ---- the head
sub(p1, 'P2C-193 ({TIME}).', "and my answers to the twenty writers' reports on round 1 (rows LR511, LR489, LR491 to LR510, LR512, LR517;",
    "my answers to the twenty writers' reports on round 1 and on round 2, stamp 23 and releases 5 and 6 as ordered, the sliver rule, the words, the K record and the seam rules for the cutter (rows LR511, LR489, LR491 to LR510, LR512, LR517, LR430;")
sub(p1, 'P2C-193 ({TIME}).', "beside the Round 6 reference UI32-3). PROPOSAL of Project Planner.",
    "beside the Round 6 reference UI32-3; what I opened on round 2's set and as single looks is named in each point from (w) on). PROPOSAL of Project Planner. Points (a) to (v) stand as of 8:00 PM MT and points (w) to (bl) as of the hold; where a later point amends an earlier one, both say so.")
# ---- part 1
app(p1, '- (e) ', "Amended by (ac): the tail's bound is the height of the row the top would cut, not the last row's.")
put(p1, '- (g) ', "- (g) Ending (LR510). The Credits' legend stands on the library's dark ground on all three of its grounds: the painting, the menu's dim and the run's dim. A legend that lies over a painting takes that ground, dimmed or not (ai): a dim is no panel, and what lies under it changes with the land. Seen by me on `out/credits/from_settings_paused_computer.webp`: the plain words `Esc` and `BACK` lie on the dimmed floor, where the World map's legend stands on a dark plate of its own. My word of 7:45 PM MT, that the two dimmed moments keep the plain legend, has fallen with the rule of 9:31 PM MT; the Ending writer builds it for round 3 (`screens/credits.py`, `ground=`).")
app(p1, '- (o) ', "Amended by (ak): the horseshoe takes the line's ink, not the badge's gold.")
# ---- part 2
sub(p2, '- (ag) ', "STATED by the Unicode report on line breaking (UAX 14, revision 57 for Unicode 18, dated 2026-09-01, https://www.unicode.org/reports/tr14/): rule LB12a was changed there to forbid a break between a dash of class BA and a no-break space;",
    "STATED by the Unicode report on line breaking (UAX 14, revision 57 for Unicode 18.0.0, dated 2026-09-01, https://www.unicode.org/reports/tr14/; read again by me before this ruling was laid): its Modifications say `Changed rule LB12a to disallow a break between BA and GL, e.g., between EN DASH and NO-BREAK SPACE.`, so a break between a dash of class BA and a no-break space is forbidden from that revision on;")
sub(p2, '- (ai) ', "the menu dim is no panel.", "the menu dim is no panel; the Credits follow it (g).")
sub(p2, '- (bf) ', "(the largest, 1029 by 1022 px; the least height,",
    "(the largest, 1029 by 1022 px, on the upright phone at 150%: 343 by 340.5 pt at 3 px a pt, `abandon_confirm/abandon_upright_phone`, MEASURED by me on the collator's table of round 2; my mail of 11:07 PM MT named the computer for it and is corrected to the tool builder at 11:38 PM MT; the least height,")
sub(p2, '- (bk) ', "Until `icon.tick.dark` (ay): the gold tick on a full gold bar.",
    "The tick on a full gold bar is left off until release 5 brings `icon.tick.dark` (ay), so it is no stand-in once the hold is over.")
out = p1 + p2 + [bl]
txt = '\n'.join(out) + '\n'
assert txt.count('{TIME}') == 1 and txt.startswith('P2C-193 ({TIME}).')
for bad in ('\u2014', '\u2013', '\u201c', '\u201d'):
    assert bad not in txt, 'bad character ' + repr(bad)
n = txt.count('"')
print('lines', len(out), 'characters', len(txt), 'double quotes', n)
if n:
    for i, l in enumerate(out):
        for m in re.finditer('"', l): print('  quote in line', i + 1, l[max(0, m.start() - 50):m.start() + 50])
tags = [re.match(r'- \(([a-z]+)\)', l).group(1) for l in out[1:]]
want = [chr(97 + i) for i in range(26)] + ['a' + chr(97 + i) for i in range(26)] + ['b' + chr(97 + i) for i in range(12)]
assert tags == want, [(a, b) for a, b in zip(tags, want) if a != b][:3]
open(os.path.join(D, 'P2C-193.md'), 'w', encoding='utf-8').write(txt)
print('written', os.path.join(D, 'P2C-193.md'))
