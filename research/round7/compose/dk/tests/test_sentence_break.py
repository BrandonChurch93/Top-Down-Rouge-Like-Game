"""P2-57 (RULINGS-G2, G2R-13 Part 2): dk.measure.sentence_break. No browser: the breaker here is the one test_measure
and test_pair_last prove against Chromium. Run: nice python3 -B -m dk.tests.test_sentence_break
With --browser (one Chromium run; through the slot wrapper: bash <lead>/g2/slot.sh python3 -B -m dk.tests.test_sentence_break --browser)
every glued string is drawn by Chromium in its room and the lines it makes are compared with the lines said."""
import re, sys
from dk import measure as m, strings as s


def main():
    bad = []; n = hit = byw = 0; cases = []
    def ck(ok, what):
        if not ok: bad.append(what)
    f = lambda t, w, sz=16: m.sentence_break(t, 'small_bold', sz, w)
    ck(f('Short. Fits.', 300) is None, 'one line: no break')
    ck(f('No sentence end here at all in these words', 200) is None, 'no sentence end: the breaker stands')
    r = f('One. Two words here. And a third sentence that is long.', 280)
    ck(r and r['lines'] == ['One. Two words here.', 'And a third sentence that is long.'], f'three sentences: the end nearest the middle ({r and r["lines"]})')
    r = f('Skip is free. Reroll, Banish and Hold use charges.', 320)
    ck(r and r['lines'][0] == 'Skip is free.' and not r['by_width'], 'a short first sentence: only the glue breaks there')
    ck(f('Skip is free. Reroll, Banish and Hold use charges.', 200) is None, 'the second part does not hold one line: the breaker stands')
    for k in s.keys():                                   # every string of the plan with a sentence end inside, in rooms of 150 to 360 pt
        if s.get(k)['kind'] != 'text': continue
        t = s.longest(k)
        if not re.search(r'[.?!] ', t): continue
        for st, sz in (('small_bold', 16), ('small', 12), ('small_bold', 20), ('small_bold', 30)):
            for w in range(150, 601, 30):
                n += 1; r = m.sentence_break(t, st, sz, w)
                if r is None: continue
                hit += 1; byw += r['by_width']; cases.append(dict(key=k, text=r['glued'], style=st, size=sz, width=w, lines=r['lines'], widths=r['widths']))
                got = [x.replace(m.NBSP, ' ') for x in m.wrap(r['glued'], st, sz, w)]
                got2 = [x.replace(m.NBSP, ' ') for x in m.wrap(r['glued'], st, sz, w, pair_last=True)]
                ck(got == r['lines'] and got2 == r['lines'], f'{k} {st} {sz} in {w}: the glued words break as {got}, said {r["lines"]}')
                ck(not m._over(max(r['widths']), w) and r['room'] <= w, f'{k} {st} {sz} in {w}: a line is wider than the room')
                ck(' '.join(r['lines']) == ' '.join(t.split()) and r['glued'].replace(m.NBSP, ' ') == ' '.join(t.split()), f'{k}: the words changed')
                ck(re.search(r'[.?!]["”’)]?$', r['lines'][0]) is not None, f'{k}: the first line does not end a sentence')
                ck(len(m.wrap(t, st, sz, w)) == 2, f'{k} in {w}: a break offered where the breaker does not make two lines')
                if r['by_width']: ck(m.wrap(t, st, sz, r['room']) == r['lines'], f'{k} {st} {sz}: by_width, but a box of {r["room"]} does not break there')
    if '--browser' in sys.argv:
        from dk.tests import chromium
        res, ver, _f = chromium.draw(cases, 3, tmp='/tmp/dk_sentence_break_check.html'); differ = 0; worst = 0.0
        for r, c in zip(res, cases):
            theirs = [re.sub(' +', ' ', l[0].strip(' ').replace(m.NBSP, ' ')) for l in r['lines']]
            if theirs != c['lines']:
                differ += 1; bad.append(f'Chromium breaks {c["key"]} {c["style"]} {c["size"]:g} in {c["width"]:g} as {theirs}; said {c["lines"]}'); continue
            worst = max([worst] + [abs(l[1] - m.width(x, c['style'], c['size'])) for l, x in zip(r['lines'], c['text'].split(' '))]); ck(all(l[1] <= w + 0.05 for l, w in zip(r['lines'], c['widths'])), f'{c["key"]}: Chromium draws a line wider than said')
        print(f'Chromium {ver}: {len(cases)} glued strings drawn; breaks that differ {differ}; largest difference in a line\'s width {worst:.3f} pt')
    print(f'sentence_break: {n} cases (strings of the plan with a sentence end inside, 4 sizes, rooms 150 to 600 pt); a break at a sentence end in {hit}, '
          f'by width alone in {byw}, by the glue only in {hit - byw}; wrong {len(bad)}')
    for b in bad[:20]: print('  FAIL', b)
    print('PASS' if not bad else 'FAIL'); return 1 if bad else 0


if __name__ == '__main__': sys.exit(main())
