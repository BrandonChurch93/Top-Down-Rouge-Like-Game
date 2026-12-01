"""P2C-71 (STATED dk_decisions/round7/lead/g2/RULINGS-G2.md): a box a ruling sizes to its own words is marked
`"own_words": true` on its text element; `--longest` does not put the longest values into it and checks it against
the words the layout gives; the mark needs a "note" that names the ruling.

    python3 -B -m dk.tests.test_own_words          (no Chromium; exit 1 on a miss)

Made layouts (a plaque as wide as its own name, at the size and style the World map's computer layout uses), and,
where it is there, the real `layouts/world_map/realm_save_b_computer.json` with its plaque names marked in memory.
"""
import contextlib, io, json, os, sys, tempfile
from dk import measure as m, strings

KEY = 'menu.map.land_name'; ST = 'item_name'; SIZE = 32


def name_el(land, w=None, **kw):
    w = w if w is not None else round(m.width(land, ST, SIZE) + 1, 2)
    return dict(name='name ' + land, box=[0, 0, w, 73], style=ST, size=SIZE, scales=False, text_key=KEY, vars=dict(land_caps=land), **kw)


def run(L, longest=True, cli=False):
    with tempfile.NamedTemporaryFile('w', suffix='.json', delete=False) as f: json.dump(L, f)
    try:
        if cli:
            buf = io.StringIO()
            with contextlib.redirect_stdout(buf): code = m.main(['--fit-layout', f.name, '--longest'])
            return code, buf.getvalue()
        return m.fit_layout(f.name, text_scales=[1], longest=longest, quiet=True)
    finally: os.remove(f.name)


def main():
    bad = []; n = 0
    def want(what, got, exp):
        nonlocal n; n += 1
        if got != exp: bad.append(f'{what}: got {got}, want {exp}')
    lay = lambda *els: dict(shape='computer', elements=[dict(name='lands', box=[0, 0, 1920, 100], children=list(els))])
    note = 'as wide as its own name: RULINGS-G2 P2C-50 (b)'
    long_ = strings.longest(KEY); short = 'BLIGHTED MIRE'
    want('the longest land name is not the short one', long_ != short and m.width(long_, ST, SIZE) > m.width(short, ST, SIZE), True)
    r = run(lay(name_el(short)))
    want('no mark: --longest puts the longest name in and misses', [x['what'] for x in r['misses']], ['longest values'])
    want('no mark: nothing listed', r['own_words'], [])
    r = run(lay(name_el(short)), longest=False)
    want('no mark, no --longest: a line to look at, no miss', (len(r['misses']), len([x for x in r['warns'] if x['what'] == 'longest values'])), (0, 1))
    r = run(lay(name_el(short, own_words=True, note=note)))
    want('marked with its ruling: no miss', r['misses'], [])
    want('marked: no line to look at for the longest values', [x for x in r['warns'] if x['what'] == 'longest values'], [])
    want('marked: listed by layout and name', [(d['element'], d['words'], d['ruling']) for d in r['own_words']], [('lands > name ' + short, short, 'RULINGS-G2, P2C-50 (b)')])
    r = run(lay(name_el(short, own_words=True)))
    want('marked with no note: a miss', [x['what'] for x in r['misses']], ['rule'])
    r = run(lay(name_el(short, own_words=True, note='the writer thinks it looks better')))
    want('marked with a note that names no ruling: a miss', [x['what'] for x in r['misses']], ['rule'])
    r = run(lay(name_el(short, own_words=False, note=note)))
    want('"own_words": false is the same as no mark: the longest name is put in', ([x['what'] for x in r['misses']], r['own_words']), (['longest values'], []))
    r = run(lay(name_el(short, own_words='yes', note=note)))
    want('a value that is not true or false is a miss (and the longest name is still put in)', sorted(x['what'] for x in r['misses']), ['longest values', 'rule'])
    r = run(lay(name_el(short, w=round(m.width(short, ST, SIZE) - 2, 2), own_words=True, note=note)))
    want('marked, but its own words do not fit: a miss as drawn', [x['what'] for x in r['misses']], ['drawn'])
    r = run(lay(name_el(long_, own_words=True, note=note)))
    want('the land with the longest name holds it', r['misses'], [])
    code, out = run(lay(name_el(short, own_words=True, note=note), name_el('ASHEN CITADEL', own_words=True, note=note)), cli=True)
    want('the run\'s report: exit 0, the count, a line for each box', (code, 'Boxes marked "own_words"' in out and ': 2 in 1 layout' in out, out.count('  OWN: ')), (0, True, 2))
    real = os.path.join(m.ROOT, 'layouts', 'world_map', 'realm_save_b_computer.json'); seen = 'the file is not there'
    if os.path.exists(real):
        with open(real, encoding='utf-8') as f: L = json.load(f)
        before = run(L); k = 0
        def mark(e):
            nonlocal k
            if isinstance(e, dict):
                if e.get('text_key') == KEY and str(e.get('name', '')).startswith('name LA') and m.OWN_WORDS not in e: e[m.OWN_WORDS] = True; e['note'] = (e.get('note', '') + ' ' + note).strip(); k += 1
                for c in e.get('children', []) or []: mark(c)
        for e in L['elements']: mark(e)
        after = run(L); nb = len([x for x in before['misses'] if x['what'] == 'longest values']); na = len([x for x in after['misses'] if x['what'] == 'longest values'])
        seen = f'{os.path.relpath(real, m.ROOT)}: misses with the longest values {nb} as it stands, {na} with its {k} plaque names marked here in memory ({len(before["own_words"])} marked in the file itself)'
        if k: want('the real World map layout, its plaque names marked in memory: misses with the longest values', na, 0)
        want('the real layout: other misses do not move', len(after['misses']) - na, len(before['misses']) - nb)
    print(f'{n} checks; {seen}: ' + ('PASS' if not bad else f'{len(bad)} MISSES'))
    for b in bad[:12]: print('   MISS', b[:500])
    return 1 if bad else 0


if __name__ == '__main__':
    sys.exit(main())
