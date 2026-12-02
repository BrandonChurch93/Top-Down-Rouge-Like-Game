"""The lead's mail of 12:54 AM MT, Dec 2, 2026: an element may carry `"longest_key": "<key>"`, and the lint's `--longest`
fills the element's blanks with that key's bound, in order, in the place of its own key's bound.

    python3 -B -m dk.tests.test_longest_key          (no Chromium; exit 1 on a miss)

The case it was asked for: the gold block. `run.chest.gold` holds a chest's gold, four digits by its own bound (the
lead's mail of 12:51 AM MT, Dec 2, 2026); the same block shows a run's total where the caller names `run.hud.gold`,
five digits. Made layouts with the block's own style and size; every word and every bound comes from dk/strings.py.
"""
import json, os, sys, tempfile
from dk import measure as m, strings

KEY = 'run.chest.gold'; OTHER = 'run.hud.gold'; ST = 'number_gold'; SIZE = 56


def el(w, **kw):
    return dict(name='gold amount', box=[0, 0, round(w, 2), 88], style=ST, size=SIZE, scales=False, text_key=KEY, vars={strings.used(KEY)[0]: '0'}, **kw)


def run(L, longest=True):
    with tempfile.NamedTemporaryFile('w', suffix='.json', delete=False) as f: json.dump(L, f)
    try: return m.fit_layout(f.name, text_scales=[1], longest=longest, quiet=True)
    finally: os.remove(f.name)


def main():
    bad = []; n = 0
    def want(what, got, exp):
        nonlocal n; n += 1
        if got != exp: bad.append(f'{what}: got {got}, want {exp}')
    lay = lambda *els: dict(shape='computer', elements=[dict(name='gold block', box=[0, 0, 1920, 100], children=list(els))])
    own = strings.longest(KEY); kl = strings.key_longest(OTHER); mine = strings.used(KEY)
    want('the chest key has one blank and a bound of its own', (len(mine), bool(strings.key_longest(KEY))), (1, True))
    # the lead's mail of 3:05 AM MT, Dec 2, 2026, point 8: a deed's task line takes the deed's own target, not the largest count of all
    import re as _re
    deeds = [k for k in strings.keys() if _re.fullmatch(r'achievement\.[a-z0-9_]+\.task', k) and '{count}' in strings.get(k)['text']]
    want('each deed with a count has a bound of its own target', [bool(strings.key_longest(k)) and strings.longest(k) == strings.goal(k.split('.')[1]) for k in deeds], [True] * len(deeds))
    want('there are deeds with a count, and their targets differ', (len(deeds) > 1, len({strings.key_longest(k)['cases'][0]['count'] for k in deeds}) > 1), (True, True))
    want('the named key has a bound of one value', (bool(kl), [len(c) for c in kl['cases']] if kl else None), (True, [1]))
    far = strings.longest(KEY, **{mine[0]: list(kl['cases'][0].values())[0]})
    want('longest_as: the chest key with the bound of the named key', m.longest_as(KEY, OTHER, ST, SIZE), (far, None))
    want('longest_as: the chest key with its own bound is its own longest', m.longest_as(KEY, KEY, ST, SIZE), (own, None))
    want('the named bound is wider than the chest\'s own', m.width(far, ST, SIZE) > m.width(own, ST, SIZE), True)
    w_own = m.width(own, ST, SIZE) + 1; w_far = m.width(far, ST, SIZE) + 1
    want('no key named, a box for the chest\'s own bound: no miss', run(lay(el(w_own)))['misses'], [])
    r = run(lay(el(w_own, longest_key=OTHER)))
    want('the key named, a box for the chest\'s own bound: a miss with the longest values', [(x['what'], x['words']) for x in r['misses']], [('longest values', far)])
    want('the key named, a box for the named bound: no miss', run(lay(el(w_far, longest_key=OTHER)))['misses'], [])
    r = run(lay(el(w_own, longest_key=OTHER)), longest=False)
    want('the key named, no --longest: a line to look at, no miss', (len(r['misses']), len([x for x in r['warns'] if x['what'] == 'longest values'])), (0, 1))
    r = run(lay(el(w_far, longest_key='run.hud.health')))
    want('a named key whose bound gives another count of values: a miss', [(x['what'], 'the counts must be the same' in x['why']) for x in r['misses']], [('rule', True)])
    r = run(lay(el(w_far, longest_key='run.hud.clock')))
    want('a named key with no bound of its own: a miss', [(x['what'], 'has no bound of its own' in x['why']) for x in r['misses']], [('rule', True)])
    r = run(lay(el(w_far, longest_key='run.no.such.key')))
    want('a named key that is not in the text file: a miss', [(x['what'], 'unknown key' in x['why']) for x in r['misses']], [('drawn', True)])
    e = el(w_far, longest_key=OTHER); del e['text_key'], e['vars']; e['text'] = own
    want('the key named on an element with no "text_key": a miss', [(x['what'], 'with a "text_key" only' in x['why']) for x in run(lay(e))['misses']], [('rule', True)])
    print(f'{n} checks; `{KEY}` longest `{own}` ({m.width(own, ST, SIZE):.1f} px at {ST} {SIZE}), with "longest_key": "{OTHER}" `{far}` ({m.width(far, ST, SIZE):.1f} px): ' + ('PASS' if not bad else f'{len(bad)} MISSES'))
    for b in bad[:12]: print('   MISS', b[:500])
    return 1 if bad else 0


if __name__ == '__main__':
    sys.exit(main())
