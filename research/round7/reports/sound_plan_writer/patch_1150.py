#!/usr/bin/env python3
"""patch_1150.py: the faults and changes of Project Planner's mail of 11:42 AM, in budget.py,
render.py, counts.py, build.py and rates.json. Run once; kept for the record."""
import json, re

def patch(p, pairs):
    s = open(p, encoding='utf-8').read()
    for a, b in pairs:
        assert a in s, (p, a[:70])
        s = s.replace(a, b, 1)
    open(p, 'w', encoding='utf-8').write(s)

patch('budget.py', [
 # the 545 items counted as the reader counts them
 ("""        if e['group'] != 'B' or not e['plan_says_sound'].startswith('yes'):
            continue
        c = cuerow.get('ELB:' + e['row'])
        if e['note'].startswith('kind own'):
            n_items = 1
            own_items += 1
        elif e['note'].startswith('kind shared'):
            n_items = len([m for m in e['members'].split(';') if m.strip()])
            shared_items += n_items
        else:
            continue
""",
  """        if e['group'] != 'B':
            continue
        c = cuerow.get('ELB:' + e['row'])
        if e['note'].startswith('kind own'):
            if e['plan_says_sound'].strip() == 'no':
                continue        # a row the reader added; no item of a card stands behind it
            n_items = 1
            own_items += 1
        elif e['note'].startswith('kind shared'):
            # an item stands in members as: item (Card, LAx); a bare card is: Card (LAx)
            n_items = len([m for m in e['members'].split(';') if re.search(r'\\(.+, LA\\d\\)$', m.strip())])
            shared_items += n_items
        else:
            continue
        if not n_items:
            continue
"""),
 ("import json, math, os, sys", "import json, math, os, re, sys"),
 # one function for the first takes and the further takes
 ("'sfx_first_takes': cr(sum(r['one'] for r in sfx)), 'sfx_more_takes': cr(sum(r['one'] * (r['takes_n'] - 1) for r in sfx)),",
  "'sfx_first_takes': cr(block(sfx)[4]), 'sfx_more_takes': cr(block(sfx)[5]), 'max_takes': max_takes, 'first_batch': first_batch,"),
 ("    w('   first takes = one take of every cue; more takes = the second and third different takes')",
  "    w('   first takes = one take of every cue; more takes = every further take, from the second to the last,')"),
 ("""    for t in TIERS:
        nm = 'first take, %s' % t
        stage_names.append(nm)
        for r in beds_first([r for r in sfx if r['tier'] == t and not r.get('extra')]):
            add(nm, r, 1)
    for k in (2, 3, 4, 5, 6):
""",
  """    # the first batch: every sound of the first minute of a run in land 1, and one sound of
    # each group that has none among them (lead, 11:42 AM). Rows named in src/first_batch.txt.
    fb_ids, fb_why = [], {}
    for where, line in read_lines('first_batch.txt'):
        k, _, why = line.partition('|')
        c = cuerow.get(k.strip())
        if c is None:
            raise SystemExit('first_batch.txt: no cue for ' + k)
        if c['id'] not in fb_ids:
            fb_ids.append(c['id'])
            fb_why[c['id']] = why.strip()
    firsts = [r for r in sfx if not r.get('extra')]
    have = set(r['group'] for r in firsts if r['id'] in fb_ids)
    for g in GROUP_ORDER:
        if g in have:
            continue
        cand = [r for r in firsts if r['group'] == g]
        if not cand:
            continue
        cand.sort(key=lambda r: (TIERS.index(r['tier']), 0 if 'LA1' in r['name'] else 1, r['id']))
        fb_ids.append(cand[0]['id'])
        fb_why[cand[0]['id']] = 'one sound of group %s, which has none in the first minute' % g
    nm0 = 'first batch: the first minute of play in land 1'
    stage_names.append(nm0)
    for r in beds_first([r for r in firsts if r['id'] in fb_ids]):
        add(nm0, r, 1)
    first_batch = {'calls': len(fb_ids), 'credits': cr(sum(r['one'] for r in firsts if r['id'] in fb_ids)),
                   'ids': fb_ids, 'why': fb_why,
                   'by_tier': {t: len([r for r in firsts if r['id'] in fb_ids and r['tier'] == t]) for t in TIERS}}
    for t in TIERS:
        nm = 'first take, %s' % t
        stage_names.append(nm)
        for r in beds_first([r for r in firsts if r['tier'] == t and r['id'] not in fb_ids]):
            add(nm, r, 1)
    max_takes = max(r.get('take0', 0) + r['takes_n'] for r in sfx)
    for k in range(2, max_takes + 1):
"""),
 ("            nm = 'take %d of the frequent sounds, %s' % (k, t)", "            nm = 'take %d, %s' % (k, t)"),
 ("    w('   Inside every stage the ambience beds come first, then the groups in the order of the list.')",
  "    w('   The first batch is %d calls and %d credits: every sound of the first minute of a run in land 1 and one' % (first_batch['calls'], first_batch['credits']))\n    w('   sound of each group that has none among them. Nothing else is made until Brandon has said that the character is right.')\n    w('   Inside every stage the ambience beds come first, then the groups in the order of the list.')"),
])
s = open('budget.py', encoding='utf-8').read()
# note under table 2
a = "   of the sounds heard most often (the takes column of cues.tsv).')"
assert a in s
s = s.replace(a, a + "\n    w('   Takes are counted here in the tier in which a take is bought: takes 4 and up of a must cue are bought')\n    w('   in should. COUNTS.txt table 1 counts every take in the tier of its cue. Both are right.')", 1)
if 'def read_lines' not in s and 'read_lines' not in open('lib.py').read():
    s = s.replace("def fact(rates, key):", '''def read_lines(name):
    out = []
    p = os.path.join(HERE, 'src', name)
    for i, l in enumerate(open(p, encoding='utf-8'), 1):
        l = l.strip()
        if l and not l.startswith('#'):
            out.append(('%s line %d' % (name, i), l))
    return out


def fact(rates, key):''', 1)
open('budget.py', 'w', encoding='utf-8').write(s)

# rates.json: the price of each plan
R = json.load(open('rates.json'))
R['plans_price_usd_per_month'] = {'label': 'STATED, read by Project Planner; context only', 'page': 'https://elevenlabs.io/pricing',
                                  'read': '2026-12-02', 'Starter': 6, 'Creator': 22, 'Pro': 99, 'Scale': 299}
json.dump(R, open('rates.json', 'w'), indent=1)

patch('render.py', [
 ("        out = ['| Plan | Credits a month | The proposed number for sound effects as a share of one month | With the music generated too |', '|---|---:|---:|---:|']",
  "        pp = R['plans_price_usd_per_month']\n        out = ['| Plan | Price a month | Credits a month | The proposed number for sound effects as a share of one month | With the music generated too |', '|---|---:|---:|---:|---:|']"),
 ("            out.append('| %s | %s | %s | %s |' % (plan, n(pc[plan]), '%.0f%%' % a, 'UNKNOWN' if b is None else '%.0f%%' % b))",
  "            out.append('| %s | $%s | %s | %s | %s |' % (plan, pp[plan], n(pc[plan]), '%.0f%%' % a, 'UNKNOWN' if b is None else '%.0f%%' % b))"),
])
patch('build.py', [("lint.append('CUE     %s (%s): takes is %r'", "lint.append('CUE     %s (%s): takes is %r'")])
print('patched')
