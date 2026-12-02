"""G2R-13 point 11 and point 41 without a browser: measure.size_at's cap and measure.glue_last's rule.

    python3 -B -m dk.tests.test_grow_cap          (no Chromium; exit 1 on a miss)

The cap table is given to measure in memory here, as rules.json will carry it ("text_grow_max"), so the test holds
before and after the tool builder adds the key. The numbers are STATED in RULINGS-G2.md, G2R-13 Part 1 point 11, and for the computer in the third corrections list,
point 17 (b): body is 30 there since G2R-13a, so the cap is 7.5 and 15 px. A last line says whether the live rules.json
carries this table; a key that lags is a LOOK line here, not a miss (the key is the tool builder's).
"""
import sys
from dk import measure as m

CAPS = {'upright_phone': [4, 8], 'sideways_phone': [4, 8], 'ipad': [5, 10], 'computer': [7.5, 15]}
BODY = {'upright_phone': 16, 'sideways_phone': 16, 'ipad': 20, 'computer': 30}      # body's size on each shape; its gain is the cap


def main():
    miss = []
    def eq(what, got, want):
        if got != want and not (isinstance(got, float) and isinstance(want, (int, float)) and abs(got - want) < 1e-9): miss.append(f'{what}: got {got!r}, want {want!r}')
    grow = next(s for s in m.styles() if m.scales(s)); fixed = next(s for s in m.styles() if not m.scales(s))
    real = m._rules
    try:
        # 1. no table in rules.json and no cap given: a text grows by the whole factor, as before
        m._rules = lambda: {k: v for k, v in real().items() if k != m.GROW_KEY}
        eq('no cap 150%', m.size_at(grow, 22, 1.5), 33.0); eq('no cap, shape named', m.size_at(grow, 22, 1.5, shape='upright_phone'), 33.0)
        eq('grow_cap without the table', m.grow_cap('upright_phone', 1.5), None)
        # 2. the cap given as an argument (the library's call)
        eq('grow_max 8 on 22', m.size_at(grow, 22, 1.5, grow_max=8), 30); eq('grow_max 4 on 22', m.size_at(grow, 22, 1.25, grow_max=4), 26)
        eq('grow_max 8 on 12 (gain 6, under the cap)', m.size_at(grow, 12, 1.5, grow_max=8), 18.0); eq('at 100%', m.size_at(grow, 22, 1, grow_max=8), 22)
        eq('a style that does not grow', m.size_at(fixed, 28, 1.5, grow_max=8), 28); eq('element says it does not grow', m.size_at(grow, 28, 1.5, element_scales=False, grow_max=8), 28)
        # 3. the cap read from rules.json by the shape's name
        m._rules = lambda: dict(real(), **{m.GROW_KEY: CAPS})
        for shape, (c125, c150) in CAPS.items():
            b = BODY[shape]
            eq(f'{shape} cap 125%', m.grow_cap(shape, 1.25), c125); eq(f'{shape} cap 150%', m.grow_cap(shape, 1.5), c150)
            eq(f'{shape} body 125%', m.size_at(grow, b, 1.25, shape=shape), b * 1.25); eq(f'{shape} body 150%', m.size_at(grow, b, 1.5, shape=shape), b * 1.5)
            eq(f'{shape} twice body 125%', m.size_at(grow, 2 * b, 1.25, shape=shape), 2 * b + c125); eq(f'{shape} twice body 150%', m.size_at(grow, 2 * b, 1.5, shape=shape), 2 * b + c150)
            eq(f'{shape} half body 150%', m.size_at(grow, b / 2, 1.5, shape=shape), b * 0.75)
        eq('a shape the table does not name', m.size_at(grow, 40, 1.5, shape='no_such_shape'), 60.0); eq('grow_max wins over shape', m.size_at(grow, 40, 1.5, grow_max=3, shape='ipad'), 43)
    finally: m._rules = real
    # 4. point 41: the last two words are glued where they fit the room together, and only there
    N = m.NBSP
    eq('glue', m.glue_last('Reset to defaults', 'item_name', 16, 200), 'Reset to' + N + 'defaults'); eq('one word', m.glue_last('Defaults', 'item_name', 16, 200), 'Defaults')
    eq('pair wider than the room', m.glue_last('Extraordinarily unbreakable', 'item_name', 16, 100), 'Extraordinarily unbreakable')
    eq('a dash by itself', m.glue_last('north \u2013 south', 'small', 13, 200), 'north' + N + '\u2013' + N + 'south'); eq('a dash by itself, three too wide', m.glue_last('north \u2013 south', 'small', 13, 60), 'north \u2013 south')
    eq('a figure with a minus', m.glue_last('Cost of it -5', 'small', 13, 200), 'Cost of it' + N + '-5')
    # P2C-114 (a), P2C-117 (a): two words joined by a no-break space count as two words for the last line
    sb = 'Survival bonus, 3' + N + 'quarters'; ach = 'Win all 80 levels. \u2022' + N + '3' + N + 'of' + N + '80'; rc = 'Saved' + N + 'time 04:30'
    for w in (140, 160, 190, 400):
        eq(f'a last word with a no-break space is left alone at {w}', m.glue_last(sb, 'small', 16, w), sb); eq(f'the count after a dot is left alone at {w}', m.glue_last(ach, 'small', 16, w), ach)
    one = m.width(sb.replace(N, ' '), 'small', 16); first = m.width('Survival bonus,', 'small', 16)
    for w in range(int(first) + 2, int(one), 4): eq(f'survival bonus breaks after the comma at {w}', m.wrap(sb, 'small', 16, w, pair_last=True), ['Survival bonus,', '3 quarters'])
    eq('survival bonus on one line where it holds', m.wrap(sb, 'small', 16, int(one) + 3, pair_last=True), ['Survival bonus, 3 quarters'])
    eq('the sentence stays whole and the count stands alone', m.wrap(ach, 'small', 16, 182, pair_last=True), ['Win all 80 levels.', '3 of 80'])
    eq('a no-break space before the last word does not stop the glue', m.glue_last(rc, 'small_bold', 20, 400), 'Saved' + N + 'time' + N + '04:30')
    for w in (100, 120, 150): eq(f'saved time breaks only before the clock at {w}', m.wrap(rc, 'small_bold', 20, w, pair_last=True), ['Saved time', '04:30'])
    t = 'It cannot be resumed. Your gold and unlocks stay as they are.'; n = 0
    for w in range(60, 330, 3):
        a = m.wrap(t, 'small', 16, w); b = m.wrap(t, 'small', 16, w, pair_last=True); wb = m.line_widths(t, 'small', 16, w, pair_last=True)
        eq(f'same words at {w}', ' '.join(b), t)
        if len(b) > 1 and ' ' not in b[-1] and m.width(' '.join(t.split()[-2:]), 'small', 16) <= w: miss.append(f'last word alone at {w}: {b}')
        if a != b:
            n += 1
            if ' ' in a[-1]: miss.append(f'the rule moved a break it had no call to at {w}: {a} -> {b}')
            if len(b) > len(a) + 1: miss.append(f'more than one line gained at {w}')
        if max(wb) > w + m.EPS and max(m.line_widths(t, 'small', 16, w)) <= w + m.EPS: miss.append(f'the rule made a line too wide at {w}')
        eq(f'fit agrees at {w}', m.fit(t, 'small', 16, w, lines=len(b), pair_last=True), max(wb) <= w + m.EPS); eq(f'lines agrees at {w}', m.lines(t, 'small', 16, w, pair_last=True), len(b))
    if not n: miss.append('the rule changed no break in 90 widths: the test proves nothing')
    eq('no-break space is as wide as a space', m.width('a' + N + 'b', 'small', 16), m.width('a b', 'small', 16))
    for s in m.styles(): eq(f'no-break space in the font of {s}', m.missing(N, s), m.missing(' ', s))
    # 5. P2C-143 (s), item 100: rules.json "pair_last_word" says which paragraphs pair. true: the centred ones (as before, to the letter); "all": every one; false or absent: none
    for rule, al, want in ((True, 'center', True), (True, 'left', False), (True, 'right', False), ('all', 'center', True), ('all', 'left', True), ('all', 'right', True),
                           (False, 'center', False), (False, 'left', False), (None, 'center', False), (None, 'left', False)):
        eq(f'pairs_last({rule!r}, {al!r})', m.pairs_last(rule, al), want)
        if rule != 'all': eq(f'pairs_last({rule!r}, {al!r}) is the test the lint made before', m.pairs_last(rule, al), bool(rule) and al == 'center')
    eq('pairs_last with no align is the centred answer', (m.pairs_last(True), m.pairs_last('all'), m.pairs_last(False)), (True, True, False))
    eq('the switch is true or "all" in the live rules.json', m._rules().get(m.PAIR_KEY) in (True, 'all'), True)
    print(f'size_at caps on {len(CAPS)} shapes, glue_last on 90 widths ({n} with a break moved): ' + ('PASS' if not miss else f'{len(miss)} MISSES'))
    live = m._rules().get(m.GROW_KEY)
    print('rules.json carries the ruled table' if live == CAPS else f'LOOK: rules.json\'s "{m.GROW_KEY}" is {live}; the ruled table is {CAPS}')
    for x in miss[:20]: print('   MISS', x)
    return 1 if miss else 0


if __name__ == '__main__':
    sys.exit(main())
