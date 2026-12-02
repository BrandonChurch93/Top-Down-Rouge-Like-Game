"""The word joiner (U+2060) after a dash that a no-break space follows (the lead's mail of 10:22 PM MT, Dec 1, 2026, point 5).
strings.fill puts it there; dk/measure.py counts it: no width, no line end beside it.
No browser: python3 -B -m dk.tests.test_joiner
With --browser (one Chromium run; through the slot wrapper: bash <lead>/g2/slot.sh python3 -B -m dk.tests.test_joiner --browser):
in every style the browser draws the words with the joiner as wide as without it, the same dots of the picture (no box, no
mark), breaks them where dk/measure.py says, and never ends a line between the dash and the no-break space."""
import sys

from dk import measure as m, strings as S

WJ, NB = '\u2060', '\u00a0'
bad = []
def ck(ok, what):
    if not ok: bad.append(what)

DASHES = '-\u2010\u2012\u2013\u2014'
def main():
    for d in DASHES:
        ck(S.joiner('a ' + d + NB + 'of' + NB + '3') == 'a ' + d + WJ + NB + 'of' + NB + '3', f'joiner after U+{ord(d):04X}')
        ck(S.joiner('a ' + d + ' of 3') == 'a ' + d + ' of 3', f'no joiner where a plain blank follows U+{ord(d):04X}')
        ck(S.joiner(S.joiner('a ' + d + NB + 'b')) == S.joiner('a ' + d + NB + 'b'), 'joiner twice is joiner once')
    ck(S.joiner('3' + NB + 'of' + NB + '176') == '3' + NB + 'of' + NB + '176', 'no dash: untouched')
    t = S.fill('menu.store.achievement_task', goal='Beat Castellan Vane', done='\u2013', count=176)
    ck('\u2013' + WJ + NB + 'of' + NB + '176' in t, f'fill lays the joiner: {t!r}')
    ck(WJ not in S.fill('menu.store.achievement_task', goal='Beat Castellan Vane', done=3, count=176), 'a figure takes no joiner')
    words = [t, 'Kill 100,000 foes \u2022' + NB + '\u2013' + WJ + NB + 'of' + NB + '100,000', 'left -' + WJ + NB + 'of' + NB + '5 here', 'a \u2014' + WJ + NB + 'b c d e']
    cases = []; n = 0
    for st in m.styles():
        for size in (12, 16, 24):
            for w in words:
                ck(abs(m.width(w, st, size) - m.width(w.replace(WJ, ''), st, size)) < 1e-9, f'{st} {size}: the joiner has a width in dk/measure.py')
                ck(m.missing(w, st) == m.missing(w.replace(WJ, ''), st), f'{st}: the joiner counted as a missing character')
                one = m.width(w, st, size)
                for room in sorted({round(one * f, 1) for f in (0.35, 0.5, 0.62, 0.75, 0.9, 0.98, 1.02)}):
                    got = m.wrap(w, st, size, room); n += 1
                    for l in got[:-1]: ck(l[-1] not in DASHES + WJ, f'{st} {size} {room}: a line ends at the dash: {got}')
                    for l in got[1:]: ck(l[0] not in WJ + NB, f'{st} {size} {room}: a line begins inside the group: {got}')
                    ck([l.replace(WJ, '') for l in got] == m.wrap(w.replace(WJ, ''), st, size, room) or any(l[-1] in DASHES for l in m.wrap(w.replace(WJ, ''), st, size, room)[:-1]),
                       f'{st} {size} {room}: the joiner turns lines that did not end at the dash')
                    raw = m._wrap(m._clean(w), m._style(st), size, room)          # the breaker alone: what the browser does with these words and no help (wrap() takes the separator dot away at a line end, P2C-61 (g))
                    for l, _w in raw[:-1]: ck(l[-1] not in DASHES + WJ, f'{st} {size} {room}: the breaker ends a line at the dash: {raw}')
                    if size == 16: cases.append(dict(text=w, style=st, size=size, width=room, lines=[l for l, _w in raw], widths=[x for _l, x in raw]))
    print(f'strings.joiner and dk/measure.py: {len(words)} strings, {len(m.styles())} styles, 3 sizes, {n} wraps')
    if '--browser' in sys.argv: browser(words, cases)
    for b in bad[:20]: print('FAIL', b)
    print('PASS' if not bad else f'{len(bad)} FAIL'); return 1 if bad else 0


def browser(words, cases):
    import hashlib, os
    from playwright.sync_api import sync_playwright
    from dk.tests import chromium
    # one line each, with the joiner and without, in a row of its own 60 px tall: the widths and the dots of the picture
    ones = [dict(text=x, style=st, size=16) for st in m.styles() for w in words for x in (w, w.replace(WJ, ''))]
    res, ver, _f = chromium.draw(ones + cases, 3, tmp='/tmp/dk_joiner_check.html')
    worst = 0.0; own = 0.0; nw = 0
    for i in range(0, len(ones), 2):
        a, b = res[i]['w'], res[i + 1]['w']; nw += 1; own = max(own, abs(a - b)); worst = max(worst, abs(a - m.width(ones[i]['text'], ones[i]['style'], 16)))
        ck(abs(a - b) < 1e-6, f'{ones[i]["style"]}: Chromium draws the words {a - b:+.4f} pt wider with the joiner ({ones[i]["text"]!r})')
    differ = 0
    for r, c in zip(res[len(ones):], cases):
        theirs = [l[0].strip(' ') for l in r['lines']]
        if theirs != c['lines']: differ += 1; ck(False, f'Chromium breaks {c["style"]} in {c["width"]:g} as {theirs}; said {c["lines"]}')
        else: worst = max([worst] + [abs(l[1] - x) for l, x in zip(r['lines'], c['widths'])])
        for l in theirs[:-1]: ck(l[-1] not in DASHES + WJ, f'Chromium ends a line at the dash: {c["style"]} {c["width"]:g} {theirs}')
    print(f'Chromium {ver}: {nw} pairs of one line at 16 px, the joiner\'s width (with it less without it, the largest of all) {own:.6f} pt; {len(cases)} wrapped, breaks that differ from dk/measure.py {differ}; largest difference in a line\'s width, Chromium against dk/measure.py {worst:.4f} pt')
    # the dots of the picture: the same words with the joiner and without, drawn in boxes of one size at whole px, read back as PNG in memory
    S_ = __import__('json').load(open(m.STYLES_FILE)); d = os.path.dirname(m.STYLES_FILE); css = ''
    for fam, f in S_['fonts'].items(): css += f"@font-face {{ font-family: F_{fam}; src: url('file://{os.path.join(d, f['file'])}'); font-weight: {f.get('weights', '400')}; }}\n"
    css += f"body {{ margin:0; background:#fff; color:#000; font-feature-settings:{S_.get('features', 'normal')}; }} div {{ height:40px; width:900px; overflow:hidden; white-space:nowrap; line-height:40px; }}\n"
    import html as H
    body = ''
    for i, c in enumerate(ones):
        st = m._style(c['style']); body += f'<div id="d{i}" style="font-family:F_{st["font"]};font-weight:{st["weight"]};font-size:24px;letter-spacing:{st.get("tracking_em", 0)}em">{H.escape(c["text"])}</div>\n'
    tmp = '/tmp/dk_joiner_look.html'; open(tmp, 'w', encoding='utf-8').write(f'<!doctype html><html><head><meta charset="utf-8"><style>{css}</style></head><body>{body}</body></html>')
    same = 0; ink = 0
    with sync_playwright() as pw:
        exe = chromium.find_chrome(); a = ['--allow-file-access-from-files']
        br = pw.chromium.launch(executable_path=exe, args=a) if exe else pw.chromium.launch(args=a)
        pg = br.new_page(viewport=dict(width=1000, height=1000), device_scale_factor=2)
        pg.goto('file://' + tmp); pg.evaluate('document.fonts.ready'); pg.wait_for_timeout(300)
        blank = None
        for i in range(0, len(ones), 2):
            pa = pg.locator(f'#d{i}').screenshot(); pb = pg.locator(f'#d{i + 1}').screenshot()
            if hashlib.md5(pa).digest() == hashlib.md5(pb).digest(): same += 1
            else: ck(False, f'{ones[i]["style"]}: the picture with the joiner is not the picture without it ({ones[i]["text"]!r})')
            ink += len(pa) > 600          # a row with words in it is no blank row
        br.close()
    os.remove(tmp)
    ck(ink == len(ones) // 2, f'{len(ones) // 2 - ink} rows drew nothing: the proof would be empty')
    print(f'the dots of the picture: {len(ones) // 2} pairs at 24 px, {same} the same with the joiner and without (no box, no mark)')


if __name__ == '__main__': sys.exit(main())
