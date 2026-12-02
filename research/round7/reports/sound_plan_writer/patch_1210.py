#!/usr/bin/env python3
"""patch_1210.py: the second lot of sound_numbers_checker (12:05 PM) and the reader's sheet of 12:07 PM.
Run once; kept for the record."""
import json, re, csv
def patch(p, pairs):
    s = open(p, encoding='utf-8').read()
    for a, b in pairs:
        assert a in s, (p, a[:70])
        s = s.replace(a, b, 1)
    open(p, 'w', encoding='utf-8').write(s)

# rates.json: the shortest loop
r = json.load(open('rates.json', encoding='utf-8'))
r['proposals']['loop_min_s'] = 4
r['proposals']['loop_min_reason'] = 'PROPOSAL of Project Planner (CHECK-TASK.md, point 7): every loop is at least 4 s long. A shorter loop is heard as a rhythm. A loop that plays for a shorter time is cut by code. A sound that code repeats step by step is a one-shot.'
json.dump(r, open('rates.json', 'w', encoding='utf-8'), indent=1)

patch('build.py', [
# also.txt: a cue that a row uses beside its own
("    # rows that make no cue of their own and use the cues of other rows\n    uses = {}\n",
 "    # rows that use a cue of the writer beside their own (src/also.txt: ROWS | ADD:key or rows | why)\n    also = {}\n    for where, line in read_lines('also.txt'):\n        a = [x.strip() for x in line.split('|')]\n        try:\n            for key in parse_rows(a[0]):\n                also.setdefault(key, []).append((parse_rows(a[1]), a[2] if len(a) > 2 else ''))\n                if key not in readers:\n                    lint.append('COVER   %s names a row that is not there: %s' % (where, key))\n        except ValueError as e:\n            lint.append('SRC     %s: %s' % (where, e))\n\n    # rows that make no cue of their own and use the cues of other rows\n    uses = {}\n"),
("        cov.append({'thing': r['event'], 'kind': 'event', 'group': r['group'], 'plan_ref': r['plan_ref'],\n",
 "        for targets, awhy in also.get(key, []):\n            extra = [c for t in targets for c in used.get(t, []) if c not in cids.split('; ')]\n            if not extra and not any(c in cids.split('; ') for t in targets for c in used.get(t, [])):\n                lint.append('COVER   also.txt: %s names rows that have no cue' % key)\n            if extra:\n                cids = '; '.join([x for x in cids.split('; ') if x] + extra)\n                note = (note + '; ' if note else '') + 'also: ' + awhy\n        cov.append({'thing': r['event'], 'kind': 'event', 'group': r['group'], 'plan_ref': r['plan_ref'],\n"),
# the shortest loop
("            cue['length_s'] = fmt_s(L)\n",
 "            lmin = RATES['proposals'].get('loop_min_s')\n            if lmin and cue['loop'] == 'loop' and not is_music and L < lmin:\n                L = float(lmin)\n            cue['length_s'] = fmt_s(L)\n"),
])
s = open('build.py', encoding='utf-8').read()
if 'RATES = ' not in s:
    a = "def parse_rows("
    s = s.replace(a, "RATES = json.load(open(os.path.join(HERE, 'rates.json'), encoding='utf-8'))\n\n\n" + a, 1)
    if '\nimport json' not in s and 'import json' not in s.split('def ')[0]:
        s = s.replace('import ', 'import json\nimport ', 1)
    open('build.py', 'w', encoding='utf-8').write(s)

# also.txt: the eight fall-back strike sounds of the lords, by the lord (the element of its land)
rows = list(csv.DictReader(open('snap/LRD.tsv' if __import__('os').path.exists('snap/LRD.tsv') else '../lord_sound_reader/events.tsv', encoding='utf-8'), delimiter='\t'))
order, bylord = [], {}
for x in rows:
    if not x['event'].endswith(': strike'):
        continue
    m = re.search(r'heading `#+ [A-Z]\d+\. [^,`]*, ([^`]*)`', x['plan_ref'])
    lord = m.group(1).strip() if m else '?'
    if lord not in order:
        order.append(lord)
    bylord.setdefault(lord, []).append(x['row'])
el = ['steel', 'wood', 'water', 'sand', 'ice', 'fire', 'thorn', 'light']
assert len(order) == 8 and '?' not in order, order
with open('src/also.txt', 'w', encoding='utf-8') as f:
    f.write('# ROWS | a cue they use beside their own | why   (written by patch_1210.py)\n')
    for i, lord in enumerate(order):
        f.write('LRD:%s | ADD:lord_fallback_%s | the strikes of %s fall back to this sound until their own strike sound (should) is made (lead, 11:18 AM); by the lord, the element of its land\n' % (','.join(bylord[lord]), el[i], lord))
print(list(zip(order, el)), sum(len(v) for v in bylord.values()))

E = open('src/edits.txt', encoding='utf-8').read().split('\n')
E = [l for l in E if l and not l.startswith(('RID:11 |', 'ELB:94 |'))]
E += [
"RID:11 | takes=6 | tier=could | name=Ground under the feet, by land (six thin loops, one a ground, made last) | when=A thin layer under the gallop loop that changes with the land ridden. The six takes in order: 1 land 1; 2 lands 2 and 7; 3 land 3; 4 land 4; 5 land 5; 6 lands 6 and 8 | sl=A light layer of the ground itself under running feet, one take for each of six grounds in this order: grass and flagstone; forest litter and moss; wet bog; loose sand; crusted snow; bare hard stone. Quiet, dry and close, even so it can repeat. No footfall of its own, no voice, no music. | why=lead, 11:22 AM: counted as six loops; the six grounds are a PROPOSAL of the writer (the numbers checker, 12:05 PM: six takes need six named surfaces)",
"MNU:1 | len=0.1 | why=the numbers checker, 12:05 PM: no length under 0.1 s (CHECK-TASK.md point 7); it is generated at 0.5 s and trimmed, so the credits do not change",
"MNU:7 | len=0.1 | why=the numbers checker, 12:05 PM: no length under 0.1 s (CHECK-TASK.md point 7); it is generated at 0.5 s and trimmed, so the credits do not change",
"MNU:23 | takes=1 | why=a purchase carries meaning, so one take and no change in code (SOUND.md 5.9; WRITER-TASK.md, a purchase is named among the sounds that carry meaning; the numbers checker, 12:05 PM)",
"MNU:24 | takes=1 | why=a purchase carries meaning, so one take and no change in code (SOUND.md 5.9; the numbers checker, 12:05 PM)",
]
open('src/edits.txt', 'w', encoding='utf-8').write('\n'.join(E) + '\n')
U = open('src/uses.txt', encoding='utf-8').read().rstrip('\n').split('\n')
U += [
"ELB:668 | ELB:188 | the checker's row adds no new sound: the take of the vine pull is played twice, the second lower in code (the elite and boss reader, 12:07 PM)",
"ELB:670 | ELB:195 | the checker's row adds no new sound: the take of the cap pop is played here (the elite and boss reader, 12:07 PM)",
"ELB:678 | ELB:198 | the checker's row adds no new sound: the disappearing wingbeats, played twice (the elite and boss reader, 12:07 PM)",
"ELB:686 | ENM:40 | the checker's row adds no new sound: the Hook wind-up of the regular Briar Thrall, lower in code (the elite and boss reader, 12:07 PM)",
"ELB:688 | ENM:45 | the checker's row adds no new sound: the Cut-in wind-up of the regular Dire Wolf, lower in code (the elite and boss reader, 12:07 PM)",
"ELB:689 | ENM:50 | the checker's row adds no new sound: the Shield Shove wind-up of the regular Barkskin Treant, lower in code (the elite and boss reader, 12:07 PM)",
"ELB:702 | ELB:541 | the checker's row adds no new sound: the family sound of the Runner's gate unbarring (the elite and boss reader, 12:07 PM)",
]
open('src/uses.txt', 'w', encoding='utf-8').write('\n'.join(U) + '\n')
print('patched')
