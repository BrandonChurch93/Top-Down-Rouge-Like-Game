"""G2R-13 point 41 (no last word alone on the last line of a centred paragraph): proves that Chromium breaks the
words measure.glue_last() gives it exactly as measure.wrap(..., pair_last=True) says.

    bash <lead>/g2/slot.sh python3 -B -m dk.tests.test_pair_last          (one Chromium run; through the slot wrapper)

Every key of the text file with two words or more, its blanks at their longest, in its own style, at its room's
width and at 0.6 and 0.45 of it, at Text size 100% and 150%; and made-up hard cases. Exit 1 if a break differs.
"""
import re, sys
from dk import measure, strings
from dk.tests import chromium

HARD = ['Reset to defaults', 'Extraordinarily unbreakable', 'a b', 'one two three four five six seven eight nine ten', 'Paid in gold: +999,999',
        'well-known half-truth', 'Horn of the Long Winter', 'Black and white dye, quartered', 'Press any key, or Esc to cancel', 'It is so. No? Yes',
        'Not during a run. Open Settings from the main menu.', 'A weapon can be found on this level: Horn of the Long Winter', 'x', 'two words',
        'Damage per pool -100%', 'Gold \u2014 more', 'north \u2013 south', 'well - known', 'Cost of it -5', 'Why? no', 'gold\u2014 silver', 'ten \u2014silver', 'a long-drawn sigh', 'half - 5']


def main(argv):
    cases = []
    for k in strings.keys():
        r = strings.get(k)
        if r['kind'] != 'text' or not r['room']: continue
        t = strings.longest(k)
        if ' ' not in t.strip(): continue
        w, size, _n = r['room']; st = measure.style_for(t, size, r['text'], key=k)
        for sc in (1, 1.5):
            for f in (1, 0.6, 0.45): cases.append(dict(key=k, plain=t, style=st, size=size * sc, width=round(w * f, 2)))
    n_plan = len(cases)
    for t in HARD:
        for st in ('item_name', 'small', 'button_on_gold'):
            for w in (40, 75, 120, 200): cases.append(dict(key='(made up)', plain=t, style=st, size=13, width=w))
    for c in cases: c['text'] = measure.broken(c['plain'], c['style'], c['size'], c['width'], None, pair_last=True)[0]          # the words as the tool gives them: glue_last's, and P2C-61 (g)'s forced line end at a separator dot
    res, ver, _fonts = chromium.draw(cases, 3, tmp='/tmp/dk_pair_last_check.html')
    diffs = []; changed = 0; glued = 0; alone_before = 0; alone_after = 0; worst = 0.0; many = 0; worst_c = None
    for r, c in zip(res, cases):
        mine = measure.wrap(c['plain'], c['style'], c['size'], c['width'], pair_last=True)
        theirs = [re.sub(' +', ' ', l[0].replace('\n', '').strip(' ').replace(measure.NBSP, ' ')) for l in r['lines']]      # a no-break space at a line's start is kept: it is drawn
        old = measure.wrap(c['plain'], c['style'], c['size'], c['width'])
        glued += c['text'] != measure._clean(c['plain']); changed += mine != old
        if len(old) > 1:
            many += 1; alone_before += ' ' not in old[-1]; alone_after += ' ' not in mine[-1]
        if mine != theirs: diffs.append((c, mine, theirs)); continue
        for l, w in zip(r['lines'], measure.line_widths(c['plain'], c['style'], c['size'], c['width'], pair_last=True)):
            if abs(l[1] - w) > worst: worst = abs(l[1] - w); worst_c = (c['plain'], c['style'], c['size'], c['width'], l, round(w, 3))
    print(f'Chromium {ver}; {len(cases)} paragraphs ({n_plan} from the text file, {len(cases) - n_plan} made up); {many} take two lines or more')
    print(f'the last two words are glued in {glued}; the rule moves a break in {changed}')
    print(f'last word alone on the last line: {alone_before} without the rule, {alone_after} with it (those left: the last two words are wider than the room)')
    print(f'breaks that differ between Chromium and measure.wrap(pair_last=True): {len(diffs)}; largest difference in a line\'s width {worst:.3f} pt')
    print(f'   that line: {worst_c}')
    for c, mine, theirs in diffs[:8]: print(f'   DIFFERS  {c["key"]} `{c["plain"]}` in {c["style"]} {c["size"]:g} pt, {c["width"]:g} wide: measure {mine}; Chromium {theirs}')
    print('PASS' if not diffs else f'MISS: {len(diffs)} differ')
    return 0 if not diffs else 1


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
