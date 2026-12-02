#!/usr/bin/env python3
"""patch_1315.py: ruling SND-17 of Project Planner (1:07 PM), point 1, on a PROPOSAL of the numbers checker
(1:01 PM): every take of a set of surfaces (the rows of SETS.tsv: B001, M010) is a first take. It is bought in the
stage of the first takes of its tier, straight after its first one. A set is never bought in part: where a number
between two tiers runs out inside a set, the cut falls before the set's first take.
Run once after patch_1310.py. Moves lines of ORDER.tsv and the calls by stage; no total, no tier, no figure of 9.5
and no line of the first batch changes."""
def patch(p, pairs):
    s = open(p, encoding='utf-8').read()
    for a, b in pairs:
        assert s.count(a) == 1, (p, s.count(a), a[:70])
        s = s.replace(a, b)
    open(p, 'w', encoding='utf-8').write(s)
patch('budget.py', [
("        for r in beds_first([r for r in firsts if r['tier'] == t and r['id'] not in fb_ids]):\n            add(nm, r, 1)\n",
 "        # a set of surfaces (SETS.tsv) whose first take stands in the first batch: the rest of it leads the stage\n"
 "        for r in beds_first([r for r in firsts if r['tier'] == t and r['id'] in fb_ids and r['id'] in set_ids]):\n"
 "            for k in range(2, r['takes_n'] + 1):\n"
 "                add(nm, r, k)\n"
 "        for r in beds_first([r for r in firsts if r['tier'] == t and r['id'] not in fb_ids]):\n            add(nm, r, 1)\n"
 "            # each take of a set is the only take of its surface, so it is a first take: straight after the first\n"
 "            if r['id'] in set_ids:\n"
 "                for k in range(2, r['takes_n'] + 1):\n"
 "                    add(nm, r, k)\n"),
("    max_takes = max(r.get('take0', 0) + r['takes_n'] for r in sfx)\n",
 "    max_takes = max(r.get('take0', 0) + r['takes_n'] for r in sfx if r['id'] not in set_ids)\n"),
("            for r in beds_first([r for r in sfx if r['tier'] == t and r.get('take0', 0) < k <= r.get('take0', 0) + r['takes_n'] and not (k == 1)]):\n",
 "            for r in beds_first([r for r in sfx if r['tier'] == t and r['id'] not in set_ids and r.get('take0', 0) < k <= r.get('take0', 0) + r['takes_n'] and not (k == 1)]):\n"),
("    w('   Takes are counted here in the tier in which a take is bought: takes 4 and up of a must cue are bought')\n",
 "    w('   Each take of a set is the only take of its surface, so it is a first take: in the order of part 9 every take')\n"
 "    w('   of a set stands with the first takes of its tier, straight after its first one. A set is never bought in part.')\n"
 "    w('   Takes are counted here in the tier in which a take is bought: takes 4 and up of a must cue are bought')\n"),
])
patch('cut.py', [
("    got, b = [], 0\n    if nxt:\n        for o in order:\n            if o['tier'] == nxt and o['stage'] == 'first take, ' + nxt:\n"
 "                if (b + int(o['credits'])) * (1 + rs) <= left + 1e-9:\n                    got.append(o)\n                    b += int(o['credits'])\n"
 "                else:\n                    break\n",
 "    got, b = [], 0\n    if nxt:\n"
 "        # the first takes of the next tier in the order of the list. A row with more than one line in that stage is a\n"
 "        # set of surfaces: it is bought whole or not at all, and the cut falls before its first take\n"
 "        cand = [o for o in order if o['tier'] == nxt and o['stage'] == 'first take, ' + nxt]\n"
 "        groups = []\n"
 "        for o in cand:\n"
 "            if groups and groups[-1][0]['id'] == o['id']:\n"
 "                groups[-1].append(o)\n"
 "            else:\n"
 "                groups.append([o])\n"
 "        for g in groups:\n"
 "            c = sum(int(o['credits']) for o in g)\n"
 "            if (b + c) * (1 + rs) <= left + 1e-9:\n"
 "                got.extend(g)\n"
 "                b += c\n"
 "            else:\n"
 "                break\n"),
("            'next_tier': nxt, 'next_calls': len(got), 'next_credits': b,",
 "            'next_tier': nxt, 'next_calls': len(got), 'next_sounds': len(set(o['id'] for o in got)), 'next_credits': b,"),
("        s += '; the %s left buy the first takes of %s `%s` sounds in the order of the list (%s credits, reserve %s)' % (\n"
 "            n(c['left']), n(c['next_calls']), c['next_tier'], n(c['next_credits']), n(c['next_reserve']))\n",
 "        s += '; the %s left buy the first takes of %s `%s` sounds in the order of the list (%s%s credits, reserve %s)' % (\n"
 "            n(c['left']), n(c['next_sounds']), c['next_tier'],\n"
 "            ('%s calls, a set of surfaces whole, ' % n(c['next_calls'])) if c['next_calls'] != c['next_sounds'] else '',\n"
 "            n(c['next_credits']), n(c['next_reserve']))\n"),
])
SETLINE = ("- A set of surfaces (the rows of `SETS.tsv`: B001, seven walls; M010, six grounds) is bought whole in the tier of its row. Each take is the only take of its surface, so it is a first take and not a further take: "
           "every take of a set is bought in the stage of the first takes of its tier, straight after its first one (ruling of Project Planner, Dec 2, 1:07 PM, on a PROPOSAL of the numbers checker). "
           "")
patch('SOUND.frame.md', [
("- After every sound has its first take, the sounds heard most often get their further takes, the second first.",
 SETLINE + "\n- After every sound has its first take, the sounds heard most often get their further takes, the second first."),
("with their reserve at the same share of a quarter (9.3). The generating script computes",
 "with their reserve at the same share of a quarter (9.3). A set of surfaces is never bought in part: where the number runs out inside a set, the cut falls before the set's first take. The generating script computes"),
("an example only and not a proposed number: {{= B['cut_example']['words'] }}.",
 "an example only and not a proposed number: {{= B['cut_example']['words'] }}. The example does not move by the rule for sets, since no set stands in `should`."),
("(the second up to take {{= B['max_takes'] }})", "(the second up to take {{= B['max_takes'] }}, and the takes of the two sets of surfaces after their first)"),
])
