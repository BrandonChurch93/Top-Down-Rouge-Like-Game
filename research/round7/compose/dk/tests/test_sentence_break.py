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
                hit += 1; byw += r['by_width']; cases.append(dict(key=k, text=r['glued'], style=st, size=sz, width=w, lines=r['lines'], widths=r['widths'], sentence=True))
                got = [x.replace(m.NBSP, ' ') for x in m.wrap(r['glued'], st, sz, w)]
                got2 = [x.replace(m.NBSP, ' ') for x in m.wrap(r['glued'], st, sz, w, pair_last=True)]
                ck(got == r['lines'] and got2 == r['lines'], f'{k} {st} {sz} in {w}: the glued words break as {got}, said {r["lines"]}')
                ck(not m._over(max(r['widths']), w) and r['room'] <= w, f'{k} {st} {sz} in {w}: a line is wider than the room')
                tt = m._clean(t).replace(m.NBSP, ' '); drop = '\n' in r['glued']          # P2C-61 (g): a separator dot after the sentence end is not drawn at the break
                ck((' '.join(r['lines']) == tt and r['glued'].replace(m.NBSP, ' ') == tt) if not drop else (re.sub(' [\u2022\u00b7] ', ' ', tt, count=1) == ' '.join(r['lines']) == r['glued'].replace(m.NBSP, ' ').replace('\n', ' ') and re.search('[.?!] [\u2022\u00b7] ', tt)), f'{k}: the words changed')
                ck(re.search(r'[.?!]["”’)]?$', r['lines'][0]) is not None, f'{k}: the first line does not end a sentence')
                ck(len(m.wrap(t, st, sz, w)) == 2, f'{k} in {w}: a break offered where the breaker does not make two lines')
                if r['by_width']: ck(m.wrap(t, st, sz, r['room']) == r['lines'], f'{k} {st} {sz}: by_width, but a box of {r["room"]} does not break there')
    # "break": "hl" (P2C-31): the found line with every weapon's name, and made-up cases
    nh = 0
    for nm in s.values('weapon') + ['Censer', 'Horn of the Long Winter']:
        t = s.fill('run.found.banner', weapon=nm); head = t[:-len(nm) - 1]
        for st, sz in (('small_bold', 16), ('small_bold', 20), ('small_bold', 24), ('small_bold', 30)):
            for w in (150, 200, 265, 335, 420, 600):
                for pl in (False, True):
                    nh += 1; g, lines = m.broken(t, st, sz, w, 'hl', hl=[nm], pair_last=pl)
                    want = m.wrap(head, st, sz, w, pair_last=pl) + m.wrap(nm, st, sz, w)
                    ck([l for l, _ in lines] == want and g.count('\n') == 1 and g.replace(m.NBSP, ' ').replace('\n', ' ') == t, f'hl {nm} {st} {sz} in {w}: {[l for l, _ in lines]}, wanted {want}')
                    if not pl: cases.append(dict(key='run.found.banner', text=g, style=st, size=sz, width=w, lines=[l for l, _ in lines], widths=[x for _, x in lines]))
    g, lines = m.broken('A weapon can be found on this level: Censer', 'small_bold', 20, 265, 'hl', hl=['Censer'])
    ck([l for l, _ in lines] == ['A weapon can be found on', 'this level:', 'Censer'], f'the lessons writer\'s example: {[l for l, _ in lines]}')
    ck(m.broken('No such word at the end', 'small_bold', 16, 100, 'hl', hl=['word'])[0] == 'No such word at the end', 'hl not at the end: the breaker stands')
    ck([l for l, _ in m.broken('Short. Fits.', 'small_bold', 16, 300, 'sentence')[1]] == ['Short. Fits.'], 'broken(sentence) on one line')
    # "break": "dot" (RULINGS-G2 P2C-50 (f)): the place line with every land, the mount line and the achievement line with their own cases, made-up cases
    nd_ = 0; dots = [s.fill('menu.map.lock_place', land=x) for x in s.values('land')] + [s.longest(k, **c) for k in ('menu.loadout.mount_line', 'menu.store.achievement_task') for c in s.key_longest(k)['cases']]
    dots += ['One \u2022 Two \u2022 Three \u2022 Four words here', 'One \u00b7 Two', 'Ends with a dot \u2022', 'No dot in these words at all']
    for t in dots:
        t = ' '.join(t.split()); parts = re.split(' [\u2022\u00b7] ', t)
        for st, sz in (('small_bold', 16), ('small_bold', 20), ('small_bold', 30)):
            for w in (60, 100, 150, 182, 216, 312, 478, 900):
                for pl in (False, True):
                    nd_ += 1; g, lines = m.broken(t, st, sz, w, 'dot', pair_last=pl); what = f'dot {t!r} {st} {sz} in {w} pair {pl}: {g!r}'
                    one = m.wrap(t, st, sz, w, pair_last=pl); rows = g.split('\n'); fits = lambda x: len(m.wrap(x, st, sz, w)) == 1 and not m._over(m.width(x, st, sz), w)
                    if fits(t) or len(parts) == 1:
                        ck(g.replace(m.NBSP, ' ') == t and [l for l, _ in lines] == one, what + ': one line or no dot, the breaker stands'); continue
                    ck(re.split('\n| [\u2022\u00b7] ', g.replace(m.NBSP, ' ')) == parts, what + ': the words changed')
                    ck(len(rows) > 1, what + ': no line ends at a dot')
                    ck(all(fits(r.replace(m.NBSP, ' ')) for r in rows if re.search(' [\u2022\u00b7] ', r)), what + ': a row with a dot does not hold one line')
                    ck(all(not fits(a.replace(m.NBSP, ' ') + ' \u2022 ' + re.split(' [\u2022\u00b7] ', b.replace(m.NBSP, ' '))[0]) for a, b in zip(rows, rows[1:])), what + ': a line ends at a dot though the next part holds')
                    ck([l for l, _ in lines] == [x for r in rows for x in m.wrap(r.replace(m.NBSP, ' '), st, sz, w, pair_last=pl)], what + ': the lines said are not the rows\' lines')
                    ck(not any(l.startswith(('\u2022', '\u00b7')) or l.endswith((' \u2022', ' \u00b7')) for l, _ in lines) or t.endswith('\u2022'), what + ': a line starts or ends with a dot')
                    if not pl: cases.append(dict(key='break dot', text=g, style=st, size=sz, width=w, lines=[l for l, _ in lines], widths=[x for _, x in lines]))
    g, lines = m.broken('Borderland Keep \u2022 Level 10', 'small_bold', 16, 150, 'dot')
    ck(g == 'Borderland Keep\nLevel 10' and [l for l, _ in lines] == ['Borderland Keep', 'Level 10'], f'the ruling\'s example: {g!r}')
    ck(m.broken('Borderland Keep \u2022 Level 10', 'small_bold', 16, 216, 'dot')[0] == 'Borderland Keep \u2022 Level 10', 'it holds one line: the dot stays')
    # RULINGS-G2 P2C-61 (g), for every string: a line never begins or ends with the separator dot; where the wrap falls at it the dot is not drawn
    SEP = '[ \u00a0][\u2022\u00b7][ \u00a0]'; ng = cut_ = 0; N = m.NBSP
    plain_ = dots + [f"{c['goal']} \u2022{N}{d}{N}of{N}{c['count']}" for c in s.key_longest('menu.store.achievement_task')['cases'] for d in ('0', c['count'])]
    plain_ += [s.fill('menu.main.land_line', land=x, level='10') for x in s.values('land')] + [s.fill('menu.codex.found_where', land=x, level='10') for x in s.values('land')]
    plain_ += ['\u2022 A list mark starts these words', 'These words end with a mark \u2022', f'Glued{N}\u2022{N}both sides and more words', 'Half-way \u2022 well-made things', 'a \u2022 b']
    def ref(t, st_, sz, w):          # the rule again, written another way: the breaker's lines, cut at the first line that ends or begins with a separator dot, then the rest laid anew
        raw = m._wrap(t, st_, sz, w)
        for i in range(len(raw) - 1):
            a_, b_ = raw[i][0], raw[i + 1][0]; head = ' '.join(l for l, _ in raw[:i + 1]); tail = ' '.join(l for l, _ in raw[i + 1:])
            if re.search('.[ \u00a0][\u2022\u00b7]$', a_): return [head[:-2]] + ref(tail, st_, sz, w)
            if b_ in ('\u2022', '\u00b7') and i + 2 < len(raw): return [head] + ref(' '.join(l for l, _ in raw[i + 2:]), st_, sz, w)          # the dot alone on a line
            if re.match('[\u2022\u00b7][ \u00a0].', b_): return [head] + ref(tail[2:], st_, sz, w)
        return [t]
    for t in plain_:
        t = m._clean(t); parts = re.split(SEP, t)
        for st, sz in (('small_bold', 16), ('small_bold', 20), ('small', 12), ('small_bold', 30)):
            st_ = m._style(st, None, None)
            for w in (40, 60, 100, 135, 150, 182, 216, 290, 312, 478, 900):
                for pl in (False, True):
                    ng += 1; g, lines = m.broken(t, st, sz, w, None, pair_last=pl); what = f'P2C-61 (g) {t!r} {st} {sz} in {w} pair {pl}: {g!r}'
                    rows = g.split('\n'); cut_ += len(rows) > 1
                    ck(re.split('\n|' + SEP, g.replace(N, ' ')) == re.split('\n|' + SEP, t.replace(N, ' ')), what + ': the words changed')
                    inner = [l for l, _ in lines][(1 if t[:1] in '\u2022\u00b7' else 0):(len(lines) - 1 if t[-1:] in '\u2022\u00b7' else len(lines))]          # a dot that starts or ends the whole text is no separator: its line is left alone
                    ck(not any(l[:1] in '\u2022\u00b7' or l[-1:] in '\u2022\u00b7' for l in inner), what + ': a line begins or ends with the dot')
                    ck([l for l, _ in lines] == [l.replace(N, ' ') for r in rows for l, _ in m._wrap(r, st_, sz, w)], what + ': the lines said are not the rows\' lines')
                    ck(m.wrap(t, st, sz, w, pair_last=pl) == ([l for l, _ in lines] if pl else [l for r in rows for l, _ in m._wrap(r, st_, sz, w)]) and m.line_widths(t, st, sz, w, pair_last=pl) == [x for _, x in lines], what + ': wrap() or line_widths() says other lines')
                    if len(m._wrap(t, st_, sz, w)) == 1: ck(g.replace(N, ' ') == t.replace(N, ' ') and (pl or g == t), what + ': one line, yet touched')
                    if not pl:
                        if '-' not in t: ck(rows == ref(t, st_, sz, w), what + f': the rule written the other way gives {ref(t, st_, sz, w)}')
                        cases.append(dict(key='P2C-61 (g)', text=g, style=st, size=sz, width=w, lines=[l for l, _ in lines], widths=[x for _, x in lines]))
    g, lines = m.broken(f'Win all 80 levels. \u2022{N}3{N}of{N}80', 'small_bold', 16, 182, None)
    ck(g == f'Win all 80 levels.\n3{N}of{N}80' and [l for l, _ in lines] == ['Win all 80 levels.', '3 of 80'], f'the Codex writer\'s case with P2C-61 (f)\'s value: {g!r}')
    ck(m.wrap('Borderland Keep \u2022 Level 10', 'small_bold', 16, 150) == ['Borderland Keep', 'Level 10'] and m.wrap('Borderland Keep \u2022 Level 10', 'small_bold', 16, 135) == ['Borderland Keep', 'Level 10'], 'the dot at a line\'s end (150) and at its start (135)')
    ck(m.wrap('\u2022 A list mark starts these words', 'small_bold', 16, 100)[0].startswith('\u2022'), 'a dot that starts the text is no separator')
    # the lint judges the key (found by the lessons writer, 3:44 AM MT, Dec 1, 2026: fit_layout could not read a layout with "break")
    import glob, json, os, shutil, tempfile
    d = tempfile.mkdtemp(prefix='tt_lint_'); nl = 0
    try:
        for p in sorted(glob.glob(os.path.join(m.ROOT, 'layouts', 'found_banner', '*.json'))):
            with open(p, encoding='utf-8') as fh: L = json.load(fh)
            hits = []
            def walk(el):
                if isinstance(el, dict):
                    if el.get('text_key') == 'run.found.banner': hits.append(el)
                    for c in el.get('children', []) or []: walk(c)
            for e in L.get('elements', []): walk(e)
            q = os.path.join(d, os.path.basename(p))
            def lint(**ch):
                el = hits[0]; old = dict(el); el.update(ch)
                with open(q, 'w', encoding='utf-8') as fh: json.dump(L, fh)
                el.clear(); el.update(old)
                return [x for x in m.fit_layout(q, [1], longest=True, quiet=True)['misses'] if x['element'].endswith(str(old.get('name')))]
            if not hits: ck(False, f'{p}: no run.found.banner to test the lint on'); continue
            el = hits[0]; drawn = s.fill('run.found.banner', **el['vars']); long_ = m.widest_fill('run.found.banner', el['style'], el['size'])[0]
            for how in ('hl', 'sentence', 'dot'):
                nl += 1
                try: lint(**{'break': how})
                except Exception as e: ck(False, f'lint, {os.path.basename(p)}, "break": "{how}": {e}'); continue
                w = 150.0; box = [el['box'][0], el['box'][1], w, 2000.0]; kw = dict(pair_last=False)
                nd = len(m.broken(drawn, el['style'], el['size'], w, how, hl=el.get('hl'), **kw)[1])
                tail = long_[len('A weapon can be found on this level: '):]
                nlong = len(m.broken(long_, el['style'], el['size'], w, how, hl=[tail], **kw)[1])
                r = lint(**{'break': how, 'box': box, 'lines': nd - 1, 'align': 'left', 'scales': False})
                ck(len(r) == 1 and r[0]['what'] == 'drawn' and r[0]['lines_used'] == nd, f'lint, {os.path.basename(p)}, "{how}", one line short: {[(x["what"], x.get("lines_used")) for x in r]}, wanted drawn {nd}')
                r = lint(**{'break': how, 'box': box, 'lines': nd, 'align': 'left', 'scales': False})
                ck(nlong > nd and len(r) == 1 and r[0]['what'] == 'longest values' and r[0]['lines_used'] == nlong, f'lint, {os.path.basename(p)}, "{how}", the longest name: {[(x["what"], x.get("lines_used")) for x in r]}, wanted longest values {nlong} (drawn {nd})')
                r = lint(**{'break': how, 'box': box, 'lines': nlong, 'align': 'left', 'scales': False})
                ck(r == [], f'lint, {os.path.basename(p)}, "{how}", room for all: {[(x["what"], x.get("lines_used")) for x in r]}')
    finally: shutil.rmtree(d, ignore_errors=True)
    print(f'the lint with "break": {nl} runs, the four layouts of the found banner by the three values (run with the key, one line short, the longest name, room for all)')
    if '--browser' in sys.argv:
        from dk.tests import chromium
        res, ver, _f = chromium.draw(cases, 3, tmp='/tmp/dk_sentence_break_check.html'); differ = 0; worst = 0.0
        for r, c in zip(res, cases):
            theirs = [re.sub(' +', ' ', l[0].replace('\n', '').strip(' ').replace(m.NBSP, ' ')) for l in r['lines']]          # the range reads the line feed of a forced line end at the end of its line
            if theirs != c['lines']:
                differ += 1; bad.append(f'Chromium breaks {c["key"]} {c["style"]} {c["size"]:g} in {c["width"]:g} as {theirs}; said {c["lines"]}'); continue
            # a `sentence` case says for each line the wider of the line plain and glued (sentence_break), and the browser draws it glued: compared with the glued line's own width.
            # Every other case carries the widths of the lines as laid (the no-key cases of P2C-61 (g) are not glued, so the words of the text are not its lines)
            if c.get('sentence') and '\n' not in c['text']: worst = max([worst] + [abs(l[1] - m.width(x, c['style'], c['size'])) for l, x in zip(r['lines'], c['text'].split(' '))])
            else: worst = max([worst] + [abs(l[1] - w) for l, w in zip(r['lines'], c['widths'])])
            ck(all(l[1] <= w + 0.05 for l, w in zip(r['lines'], c['widths'])), f'{c["key"]}: Chromium draws a line wider than said')
        print(f'Chromium {ver}: {len(cases)} glued strings drawn; breaks that differ {differ}; largest difference in a line\'s width {worst:.3f} pt')
    print(f'P2C-61 (g), no key: {ng} cases ({len(plain_)} lines, 4 sizes, 11 rooms, pairing on and off); a dot gave way to a line end in {cut_}')
    print(f'break "dot": {nd_} cases ({len(dots)} lines: the place line of every land, the mount line, the achievement line, made-up; 3 sizes, 8 rooms, pairing on and off)')
    print(f'break "hl": {nh} cases of the found line (every weapon name, 4 sizes, 6 rooms, pairing on and off)')
    print(f'sentence_break: {n} cases (strings of the plan with a sentence end inside, 4 sizes, rooms 150 to 600 pt); a break at a sentence end in {hit}, '
          f'by width alone in {byw}, by the glue only in {hit - byw}; wrong {len(bad)}')
    for b in bad[:20]: print('  FAIL', b)
    print('PASS' if not bad else 'FAIL'); return 1 if bad else 0


if __name__ == '__main__': sys.exit(main())
