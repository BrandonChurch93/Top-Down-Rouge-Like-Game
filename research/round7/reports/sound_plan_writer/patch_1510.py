#!/usr/bin/env python3
"""patch_1510.py: ruling SND-29 of Project Planner (3:09 PM). Run once after patch_1500.py.
The repo's style check (research/round5/audit-scripts/style_check.py) allows no bullet under a bullet and no bullet under
a numbered point. Seven lines of the frame were such. Section 3: the two lines of the budget lose their indent. 11.2,
point 14: its five bullets are folded into the point, word for word. No word of meaning and no number changes.
The test is added to render.py (the same one line) and lay.py runs style_check.py itself on the laid SOUND.md."""
import re
def patch(p, pairs):
    s = open(p, encoding='utf-8').read()
    for a, b in pairs:
        assert s.count(a) == 1, (p, s.count(a), a[:70])
        s = s.replace(a, b)
    open(p, 'w', encoding='utf-8').write(s)

# the frame
p = 'SOUND.frame.md'
L = open(p, encoding='utf-8').read().split('\n')
nest = [i for i, l in enumerate(L) if re.match(r'^\s+([-*]|\d+\.)\s', l)]
assert len(nest) == 7, nest
a, b = nest[0], nest[1]
assert b == a + 1 and L[a - 1].endswith('line 2 is decided by you:') and L[a].startswith('  - Line 1,') and L[b].startswith('  - Line 2,')
L[a - 1] = L[a - 1][:-1] + '.'
L[a] = L[a][2:]
L[b] = L[b][2:]
five = nest[2:]
assert five == list(range(five[0], five[0] + 5)) and L[five[0] - 1].startswith('14. ') and L[five[0] - 1].endswith('and no credit:')
for i in five:
    assert L[i].startswith('    - ') and L[i].endswith('.'), L[i][:40]
L[five[0] - 1] = L[five[0] - 1][:-1] + '. ' + ' '.join(L[i][6:] for i in five)
del L[five[0]:five[0] + 5]
assert not [l for l in L if re.match(r'^\s+([-*]|\d+\.)\s', l)]
open(p, 'w', encoding='utf-8').write('\n'.join(L))

# the test, in the check of render.py, in the words of the repo's script
patch('render.py', [
("        if 'PENDING' in line:\n",
 "        if re.match(r'^\\s+([-*]|\\d+\\.)\\s', line):\n"
 "            faults.append('line %d: a bullet under a bullet or under a numbered point' % i)\n"
 "        if 'PENDING' in line:\n"),
])
# the repo's own script, run by lay.py on the laid file
patch('lay.py', [
("w('')\nw('4. Faults: %d' % len(faults))\n",
 "w('')\n"
 "w('3a. The style check of the repo on game-plan/SOUND.md of this lay (ruling SND-29)')\n"
 "sc = os.environ.get('STYLE_CHECK', os.path.join(os.sep + 'tmp', 'dk_integrate', 'research', 'round5', 'audit-scripts', 'style_check.py'))\n"
 "if os.path.exists(sc):\n"
 "    p = subprocess.run([sys.executable, sc, os.path.join(gp, 'SOUND.md')], capture_output=True, text=True)\n"
 "    w('     research/round5/audit-scripts/style_check.py exits %d' % p.returncode)\n"
 "    for x in p.stdout.strip().split('\\n')[1:8]:\n"
 "        w('     ' + x.strip()[:160])\n"
 "    if p.returncode:\n"
 "        faults.append('style_check.py exits %d on game-plan/SOUND.md' % p.returncode)\n"
 "else:\n"
 "    w('     style_check.py was not found; the same test for a bullet under a bullet is in render.py')\n"
 "    faults.append('style_check.py was not found')\n"
 "w('')\nw('4. Faults: %d' % len(faults))\n"),
("'rulings/SND-28.received.txt',", "'rulings/SND-28.received.txt', 'rulings/SND-29.received.txt',"),
])
patch('notes.py', [
("and the clause on rights in the bullet on the store film. No list, no script result and no figure changed.",
 "and the clause on rights in the bullet on the store film. No list, no script result and no figure changed. "
 "Ruling SND-29 of Project Planner, 3:09 PM (`patch_1510.py`; the mail is whole in `rulings/SND-29.received.txt`): the repo's style check (`research/round5/audit-scripts/style_check.py`) allows no bullet under a bullet "
 "and no bullet under a numbered point, and the writer's lint had not tested it. Seven lines of the frame were such: the two lines of the budget in section 3 lost their indent, and the five bullets of point 14 in 11.2 were folded into the point, word for word. "
 "The test now stands in the check of `render.py`, and `lay.py` runs the repo's script on the laid file and counts a fault if it does not exit 0."),
])
