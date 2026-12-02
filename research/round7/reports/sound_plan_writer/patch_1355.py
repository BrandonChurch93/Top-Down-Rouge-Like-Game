#!/usr/bin/env python3
"""patch_1355.py: ruling SND-23 of Project Planner (1:51 PM). Run once after patch_1340.py.
The fault (found by Project Planner): under a number that pays for no tier whole, cut.py took the first batch out of a
reserve that was not there (python3 cut.py 3000 came to 4,960 credits of calls).
The ruling: such a number buys the first batch first, out of the number itself; what is left buys first takes of must
with their reserve; a number under the credits of the first batch buys nothing. Where a tier is paid whole nothing changes.
Changed: cut.py; the words of the rule in 10.2 of SOUND.md and in BUDGET.txt part 9; the record. No row, no take, no tier,
no total and no line of ORDER.tsv moves. The test is cut_test.py, its print CUT-TEST.txt."""
def patch(p, pairs):
    s = open(p, encoding='utf-8').read()
    for a, b in pairs:
        assert s.count(a) == 1, (p, s.count(a), a[:70])
        s = s.replace(a, b)
    open(p, 'w', encoding='utf-8').write(s)

patch('cut.py', [
('"""cut.py: cuts ORDER.tsv to a stated number of credits (SOUND.md 10.2; ruling of Project Planner, Dec 2).\n',
 '"""cut.py: cuts ORDER.tsv to a stated number of credits (SOUND.md 10.2; rulings of Project Planner, Dec 2).\n'),
("3. the first batch is made whole; its calls outside the tiers paid for come out of the reserve.\n",
 "3. where a tier is paid whole the first batch is made whole; its calls outside the tiers paid for come out of the reserve;\n"
 "4. a number that pays for no tier whole buys the first batch first, out of the number itself; what is left buys\n"
 "first takes of must as in 2;\n"
 "5. a number under the credits of the first batch buys nothing.\n"),
("    left = number - base * (1 + rs)\n",
 "    left = number - base * (1 + rs)\n"
 "    first = [o for o in order if o['stage'].startswith('first batch')]\n"
 "    fc = sum(int(o['credits']) for o in first)\n"
 "    none_whole, nothing = not paid, not paid and number < fc\n"
 "    if none_whole and not nothing:\n"
 "        left = number - fc          # rule 4: the first batch comes out of the number itself\n"),
("    if nxt:\n        # the first takes", "    if nxt and not nothing:\n        # the first takes"),
("    batch = [o for o in order if o['stage'].startswith('first batch') and o['tier'] not in paid]\n    return {",
 "    batch = [] if none_whole else [o for o in first if o['tier'] not in paid]\n"
 "    if none_whole:\n"
 "        return {'number': number, 'tiers_paid': [], 'buys_nothing': nothing, 'first_batch_calls': len(first), 'first_batch_credits': fc,\n"
 "                'left': int(round(left)), 'next_tier': nxt, 'next_calls': len(got), 'next_sounds': len(set(o['id'] for o in got)),\n"
 "                'next_credits': b, 'next_reserve': int(round(b * rs)), 'unspent': int(round(left - b * (1 + rs))),\n"
 "                'calls_whole': 0, 'credits_whole': 0, 'reserve_whole': 0, 'batch_calls_from_reserve': 0, 'batch_credits_from_reserve': 0}\n"
 "    return {"),
("    n = lambda x: format(int(x), ',')\n",
 "    n = lambda x: format(int(x), ',')\n"
 "    if c.get('buys_nothing'):\n"
 "        return ('a number of %s credits is under the credits of the first batch (%d calls, %s credits) and buys nothing: '\n"
 "                'no call is made; %s credits stay unspent' % (n(c['number']), c['first_batch_calls'], n(c['first_batch_credits']), n(c['unspent'])))\n"
 "    if not c['tiers_paid']:\n"
 "        s = ('a number of %s credits pays for no tier whole; it buys the first batch first, out of the number itself (%d calls, %s credits)'\n"
 "             % (n(c['number']), c['first_batch_calls'], n(c['first_batch_credits'])))\n"
 "        s += '; the %s left buy the first takes of %s `%s` sounds in the order of the list (%s%s credits, reserve %s)' % (\n"
 "            n(c['left']), n(c['next_sounds']), c['next_tier'],\n"
 "            ('%s calls, a set of surfaces whole, ' % n(c['next_calls'])) if c['next_calls'] != c['next_sounds'] else '',\n"
 "            n(c['next_credits']), n(c['next_reserve']))\n"
 "        return s + '; %s credits stay unspent' % n(c['unspent'])\n"),
])

patch('SOUND.frame.md', [
("The first batch is made whole under any number: under a number for `must` alone",
 "The first batch is made whole under any number that pays for a tier whole: under a number for `must` alone"),
("with their reserve at the same share of a quarter (9.3). A set of surfaces is never bought in part:",
 "with their reserve at the same share of a quarter (9.3). "
 "A number that pays for no tier whole buys the first batch first, out of the number itself ({{= B['first_batch']['calls'] }} calls, {{= n(B['first_batch']['credits']) }} credits), and what is left buys first takes of `must` in the order of the list, with their reserve of a quarter; "
 "a number under the credits of the first batch buys nothing, `cut.py` says so in its sentence and the generating script makes no call; "
 "where a tier is paid whole the calls of the first batch outside the tiers paid whole come out of the reserve (PROPOSAL of Project Planner, ruling of Dec 2, 1:51 PM). "
 "A set of surfaces is never bought in part:"),
])

patch('budget.py', [
("    w('   the same order, with their reserve. The first batch is made whole under any number; its calls outside the')\n"
 "    w('   tiers paid for come out of the reserve.')\n",
 "    w('   the same order, with their reserve. Where a tier is paid whole the first batch is made whole; its calls')\n"
 "    w('   outside the tiers paid for come out of the reserve.')\n"),
("    w('   generating script prints it before the first call. Further takes are bought after Brandon has heard first takes.')\n",
 "    w('   generating script prints it before the first call. Further takes are bought after Brandon has heard first takes.')\n"
 "    w('   A number that pays for no tier whole buys the first batch first, out of the number itself (%d calls, %d credits);' % (first_batch['calls'], first_batch['credits']))\n"
 "    w('   what is left buys first takes of must in the order of the list, with their reserve at the same share. A number')\n"
 "    w('   under the credits of the first batch buys nothing, and the generating script makes no call (PROPOSAL of Project')\n"
 "    w('   Planner, ruling of Dec 2, 1:51 PM).')\n"),
])

patch('notes.py', [
("The mails SND-15 and SND-16 are in `rulings/`, as far as the writer still holds them; each file says what is not held.",
 "The mails SND-15 and SND-16 are in `rulings/`, as far as the writer still holds them; each file says what is not held. "
 "Ruling SND-23 of Project Planner, 1:51 PM (`patch_1355.py`; the mail is whole in `rulings/SND-23.received.txt`): `cut.py` took the first batch out of a reserve that was not there when the number paid for no tier whole; the fault was found by Project Planner and not by the writer or a checker. "
 "Now such a number buys the first batch first, out of the number itself, and a number under the credits of the first batch buys nothing. The test is `cut_test.py` and its print is `CUT-TEST.txt`."),
])
patch('lay.py', [
("'rulings/SND-15.received.txt', 'rulings/SND-16.received.txt']",
 "'rulings/SND-15.received.txt', 'rulings/SND-16.received.txt', 'rulings/SND-23.received.txt',\n           'cut_test.py', 'CUT-TEST.txt']"),
])
