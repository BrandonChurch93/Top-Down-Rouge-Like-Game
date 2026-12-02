#!/usr/bin/env python3
"""patch_1205.py: the faults of sound_numbers_checker, 12:00 PM. Run once; kept for the record."""
import re
def patch(p, pairs):
    s = open(p, encoding='utf-8').read()
    for a, b in pairs:
        assert a in s, (p, a[:70])
        s = s.replace(a, b, 1)
    open(p, 'w', encoding='utf-8').write(s)

# budget.py: the scopes table, the two measured calls, the second cut as a file
patch('budget.py', [
("    w('   A cap below the proposed number stops the list where the running total meets it.')\n",
"""    w('   A number below the whole list is not spent by running down ORDER.tsv until it is used up. The list is')
    w('   first cut to the tiers that the number pays for (part 6): the calls whose tier column is in those tiers, in')
    w('   the same order, with their reserve. The first batch is made whole under any number; its calls outside the')
    w('   tiers paid for come out of the reserve.')
    w('   %-22s %6s %10s %9s %12s | %s' % ('the number pays for', 'calls', 'credits', 'reserve', 'rounded up', 'first-batch calls outside these tiers'))
    scopes = []
    for nm, ts in (('must', ['must']), ('must and should', ['must', 'should']), ('all three tiers', TIERS)):
        inn = [o for o in order if o['tier'] in ts]
        outb = [o for o in order if o['tier'] not in ts and o['stage'] == nm0]
        cin = sum(o['credits'] for o in inn)
        sc = {'name': nm, 'calls': len(inn), 'credits': cr(cin), 'reserve': cr(cin * rs), 'rounded': round_up(cin * (1 + rs)),
              'batch_calls_outside': len(outb), 'batch_credits_outside': cr(sum(o['credits'] for o in outb))}
        scopes.append(sc)
        w('   %-22s %6d %10d %9d %12d | %d calls, %d credits' % (nm, sc['calls'], sc['credits'], sc['reserve'], sc['rounded'], sc['batch_calls_outside'], sc['batch_credits_outside']))
    first_batch['scopes'] = scopes
"""),
("    w('   that is charged. PROPOSAL: the first paid call is measured, rates.json is corrected and')\n    w('   this script is run again before the second call.')\n",
 "    w('   that is charged. PROPOSAL: the first two paid calls are measured (one must sound of one second and one')\n    w('   ambience bed), rates.json is corrected and this script is run again before the third call.')\n"),
("    groupb['second_cut'] = second_cut\n",
 "    groupb['second_cut'] = second_cut\n    write_tsv(os.path.join(HERE, 'SECOND-CUT.tsv'), ['id', 'name', 'tier', 'takes', 'credits', 'why'],\n              [{'id': r['id'], 'name': r['name'], 'tier': r['tier'], 'takes': r['takes_n'], 'credits': cr(r['one'] * r['takes_n']),\n                'why': 'a Dread form sound beyond the first' if r['id'] in cutd else 'a giant sound outside its giant-only move'} for r in cutrows])\n"),
("named, not applied:", "named, not applied; the cues are listed in SECOND-CUT.tsv:"),
])

patch('SOUND.frame.md', [
("a cue heard very often has up to five different takes so that it does not sound repeated.",
 "a cue heard very often has up to five different takes so that it does not sound repeated (two rows that are sets of surfaces under one name have six and seven, section 5.2)."),
("Credits are spent in that order, so a smaller number cuts `could` first, then `should`.",
 "A smaller number cuts `could` first, then `should`: the list is cut to the tiers the number pays for before the first call (section 10.2)."),
("{{= tk(3) }} have 3, {{= tk(5) }} have 5.", "{{= tk(3) }} have 3, {{= tk(4) }} have 4, {{= tk(5) }} have 5, {{= tk(6) }} has 6 and {{= tk(7) }} has 7."),
("- A cap below the proposed number stops the list where the running total meets it, so `could` is cut first, then `should`.",
 """- The first batch stands before all of it (10.4). It is the first minute of play, so {{= B['first_batch']['by_tier']['should'] }} of its {{= B['first_batch']['calls'] }} calls are `should` sounds that a player hears in that minute.
- A number below the whole list is not spent by running down this order until it is used up. PROPOSAL: the list is first cut to the tiers that the number pays for (9.5), `could` first and then `should`, and that shorter list is spent in the same order with its own reserve. MEASURED (computed by `budget.py`, `BUDGET.txt` part 9): {{= '; '.join('a number for %s buys %s calls, %s credits, and a reserve of %s' % (x['name'], n(x['calls']), n(x['credits']), n(x['reserve'])) for x in B['first_batch']['scopes']) }}. The first batch is made whole under any number: under a number for `must` alone its {{= B['first_batch']['scopes'][0]['batch_calls_outside'] }} calls of tier `should` ({{= n(B['first_batch']['scopes'][0]['batch_credits_outside']) }} credits) come out of the reserve."""),
("5. The six gaps of 11.2.", "5. The gaps of 11.2."),
("- The rows of the readers that were left out, each with its reason (MEASURED from `coverage.tsv`):",
 "- The rows of the readers that were left out, each with its reason (MEASURED from `coverage.tsv`: {{= C['coverage_all']['left_out'] }} things are left out, the {{= len([r for r in cov if r['note'].startswith('left out') and r['kind'] == 'event']) }} events of this table and the {{= len([r for r in cov if r['note'].startswith('left out') and r['kind'] != 'event']) }} named members that stand under them):"),
])
s = open('SOUND.frame.md', encoding='utf-8').read()
use = "{{= n(C['coverage_all']['things'] - C['coverage_all']['by_rule'] - C['coverage_all']['left_out'] - C['coverage_all']['no_cue']) }} use a sound, {{= C['coverage_all']['by_rule'] }} are answered by a rule of play with no sound file, {{= C['coverage_all']['left_out'] }} are left out on purpose and {{= C['coverage_all']['no_cue'] }} have no answer"
a = "{{= n(C['coverage_all']['things']) }} things, {{= C['coverage_all']['no_cue'] }} with no sound (section 8)."
assert a in s; s = s.replace(a, "{{= n(C['coverage_all']['things']) }} things; " + use + " (section 8).", 1)
a = "{{= C['coverage_all']['no_cue'] }} with no sound; {{= C['coverage_all']['left_out'] }} left out on purpose, listed in section 11."
assert a in s; s = s.replace(a, use + ". The things left out are in section 11.1.", 1)
open('SOUND.frame.md', 'w', encoding='utf-8').write(s)
print('patched')
