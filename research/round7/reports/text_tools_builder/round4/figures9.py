"""FIGURES-r4.tsv and FIGURES-r4.md: every text of round 4's layouts on two lines or more that ends a line, as the pair lays it today, on a figure
before the word it counts (the lead, 8:30 AM MT, Dec 2, 2026, point 2, for P2C-194 (e) (34); asked row by row at 8:47 AM MT). From the records of
turn5.py (no render). The test: the word is a figure (digits, with or without a sign, a comma, a point or a percent sign); no mark stands after it;
the next word is not one of the thirteen. lines by the rule: the text laid again as the lint calls the breaker, with the figure counted as a little
word; they are taken where no line ends on such a figure, the count of lines is not more, no line is wider than the room and no more lines end on a
little word than today; else none holds and the lines stand. The pair is not touched: the figure is told to the breaker for this run alone.
argv: the out folder, the clock's time, the turn's two times."""
import sys, json, re, os, collections, itertools
sys.path.insert(0, '/home/user/workspace/dk_compose'); sys.path.insert(0, '/home/user/workspace/dk_decisions/round7/lead/farm')
from dk import measure as m, strings
import collect_known as ck
LAY = '/home/user/workspace/dk_decisions/round7/lead/farm/r4/layouts'; OUT, NOW, T0, T1 = sys.argv[1:5]; C = collections.Counter
SCREEN = {mod: name for _, name, mods in ck.SCREENS for mod in mods}
def norm(t): return (t or '').replace('\u00a0', ' ').replace('\u2060', '')
src = open('count6.py', encoding='utf-8').read(); exec(src[src.index('def seen(d, who):'):src.index('for s in (100, 125, 150):')])          # seen(), as the table's count has it
FIG = re.compile(r'[+\-\u2212]?\d+(?:[.,]\d+)*%?'); bare = lambda w: re.sub(r'^\W+|\W+$', '', w.replace('\u2060', '').split('\u00a0')[0]).lower()
def figs(tok): return {i for i in range(len(tok) - 1) if FIG.fullmatch(tok[i].replace('\u2060', '')) and bare(tok[i + 1]) not in m.LITTLE}
def fig_ends(lines): return [i for i in range(len(lines) - 1) if FIG.fullmatch(lines[i].split(' ')[-1].replace('\u2060', '')) and bare(lines[i + 1].split(' ')[0]) not in m.LITTLE]
TAB = [l.rstrip('\n').split('\t') for l in open(os.path.join(OUT, 'SENTENCES-r4.tsv'), encoding='utf-8')]; HEAD = TAB[0]; at = collections.defaultdict(list)
for i, r in enumerate(TAB[1:], 2): at[tuple(r[:5]) + (r[15],)].append((i, r[5]))
rows = []; n = C()
for s in (100, 125, 150):
    R = json.load(open('t5_%d.json' % s))['rec']; cache = {}
    for k, v in R.items():
        f = k.split('|')[0]; mod, stem = f.split('/')[1], f.split('/')[2][:-5]; L = v['lines']; t = v['text']
        if len(L) < 2 or not v['a'] or not fig_ends(L): continue
        if f not in cache:
            d = json.load(open(os.path.join(LAY, 't%d' % s, mod, stem + '.json'))); els = collections.defaultdict(list)
            def walk(e):
                els[e.get('name')].append(e)
                for c in e.get('children', []): walk(c)
            for e in d['elements']: walk(e)
            cache[f] = (d, els)
        d, els = cache[f]; dr = []
        for e in els.get(v['name'], []):
            try: dr.append(strings.fill(e['text_key'], **(e.get('vars') or {})) if e.get('text_key') else strings.names.name(e['name_id']) if 'name_id' in e else str(e.get('text')))
            except Exception: pass
        drawn = any(norm(x) == norm(t) for x in dr); shape = d['shape']; assert stem.endswith('_' + shape), stem; moment = stem[:-len(shape) - 1]
        style, size, room, kw = v['a'][:4]; plain = v['a'][4:] == ['lw']; W = lambda x: m.width(x, style, size, kw.get('weight'), kw.get('tracking_em'))
        lay = lambda: m.wrap(t, style, size, room, kw.get('weight'), kw.get('tracking_em'), kw.get('pair_last', False)) if plain else [l for l, _ in m.broken(t, style, size, room, v['how'], **kw)[1]]
        Ln = [norm(l) for l in L]; again = [norm(l) for l in lay()]; n['the lines laid again are the record\'s lines: ' + ('yes' if again == Ln else 'no')] += 1
        tok = re.split('[ \n]', t); fi = figs(tok); fg = {tok[i] for i in fi}; free = [i for i in fig_ends(L) if norm(L[i]).split(' ')[-1] in fg]; n['a figure of the text stands also where the test does not bind it'] += int(any(tok[i] in fg for i in range(len(tok) - 1) if i not in fi))
        if not free:          # every such figure is joined by a no-break space to the word before it (`rank 5`): it counts that word
            i = fig_ends(L)[0]; b4 = norm(L[i]).split(' '); assert any('\u00a0' in x and FIG.fullmatch(x.replace('\u2060', '').split('\u00a0')[-1]) for x in tok), k; tl = at.get((mod, moment, shape, '%d%%' % s, v['key'] or v['name'] or '', v['who']), [])
            rows.append([mod, moment, shape, '%d%%' % s, v['key'] or v['name'] or '', 'figure', ' / '.join(Ln), 'drawn' if drawn else 'longest only', seen(d, v['who']) if drawn else 'longest only', SCREEN.get(mod, ''), round(room, 1), v['elines'] or 1,
                         ' / '.join(Ln), 'not the fault: the figure counts the word before it', 'the figure `%s` after `%s`, joined to it by a no-break space in the text, before `%s`; the test by the letters takes it' % (b4[-1], b4[-2], norm(L[i + 1]).split(' ')[0])
                         + ''.join('; line %d of SENTENCES-r4.tsv (%s)' % x for x in tl), v['who']])
            n['joined'] += 1; n['in table'] += int(bool(tl)); continue
        orig = m.ends_little; m.ends_little = lambda line: orig(line) or line.split(' ')[-1] in fg
        try: raw = lay()
        finally: m.ends_little = orig
        new = [norm(l) for l in raw]; lit = lambda ls: sum(1 for l in ls[:-1] if m.ends_little(l))
        ok = not fig_ends(raw) and len(new) <= len(L) and not any(m._over(W(l), room) for l in raw) and lit(raw) <= lit(L) and new != Ln
        why = '' if ok else 'the lines laid again are the same' if new == Ln else 'a line still ends on the figure' if fig_ends(raw) else 'a line more' if len(new) > len(L) else 'a line wider than the room' if any(m._over(W(l), room) for l in raw) else 'a little word more at a line\'s end'
        way = None
        if not ok and '\n' not in t:          # by hand: every break at a blank into the same count of lines; a way holds if no line is wider than the room and no line but the last ends on a little word or on a bound figure
            best = None
            for cut in itertools.combinations(range(1, len(tok)), len(L) - 1):
                b = (0,) + cut + (len(tok),); ls = [' '.join(tok[b[j]:b[j + 1]]) for j in range(len(b) - 1)]
                if any(m.ends_little(tok[c - 1]) or (c - 1) in fi for c in cut): continue
                ws = [W(l) for l in ls]
                if any(m._over(x, room) for x in ws): continue
                if best is None or max(ws) - min(ws) < best[0]: best = (max(ws) - min(ws), ls)
            way = [norm(l) for l in best[1]] if best else None
        n['none: a way holds the width, the breaker does not lay it' if way else 'none: no way holds the width' if not ok and '\n' not in t else 'none: a forced line end, not tried' if not ok else 'ok2'] += 1
        i = free[0]; key = (mod, moment, shape, '%d%%' % s, v['key'] or v['name'] or '', v['who']); tl = at.get(key, [])
        note = 'the figure `%s` before `%s`' % (norm(L[i]).split(' ')[-1], norm(L[i + 1]).split(' ')[0]) + ('; laid by the plain wrap, which knows no line rule' if plain else '') + ('' if ok else '; the breaker with the rule: ' + why + (' (' + ' / '.join(new) + ')' if new != Ln else '') + ('; a way that holds the width: ' + ' / '.join(way) if way else '; no way without it holds the width, each break into %d lines tried' % len(L))) \
            + (''.join('; line %d of SENTENCES-r4.tsv (%s)' % x for x in tl))
        rows.append([mod, moment, shape, '%d%%' % s, v['key'] or v['name'] or '', 'figure', ' / '.join(Ln), 'drawn' if drawn else 'longest only', seen(d, v['who']) if drawn else 'longest only', SCREEN.get(mod, ''), round(room, 1), v['elines'] or 1,
                     ' / '.join(new if ok else Ln), 'no line more' if ok else 'a way holds the width, the breaker does not lay it' if way else 'none holds at the same count of lines', note, v['who']])
        n['ok' if ok else 'none'] += 1; n['why: ' + why] += int(not ok); n['plain'] += int(plain); n['in table'] += int(bool(tl))
rows.sort(key=lambda r: (r[0], r[1], r[2], r[3], r[4], r[15]))
with open(os.path.join(OUT, 'FIGURES-r4.tsv'), 'w', encoding='utf-8') as fh:
    fh.write('\t'.join(HEAD) + '\n')
    for r in rows: assert len(r) == 16 and not any('\t' in str(x) or '\n' in str(x) for x in r), r; fh.write('\t'.join(str(x) for x in r) + '\n')
bs = lambda rr: ' | '.join(str(sum(1 for r in rr if r[3] == z)) for z in ('100%', '125%', '150%')); q = lambda x: '`' + x.replace(' / ', '` / `') + '`'
OK = [r for r in rows if r[13] == 'no line more']; JO = [r for r in rows if r[13].startswith('not the fault')]; NO = [r for r in rows if r[13].startswith('none holds')]; WAY = [r for r in rows if r[13].startswith('a way holds')]; INT = [r for r in rows if 'of SENTENCES-r4.tsv' in r[14]]; view = C(r[8] for r in rows)
lk = sorted({(int(a), b) for r in INT for a, b in re.findall(r'line (\d+) of SENTENCES-r4.tsv \(([a-z ]+)\)', r[14])}); lines = [a for a, _ in lk]; kinds = C(b for _, b in lk)
top = lambda rr, c, k=6: '; '.join('%s %d' % (q(x), y) for x, y in C(r[c] for r in rr).most_common(k)) + ('' if len(set(r[c] for r in rr)) <= k else '; %d more' % (len(set(r[c] for r in rr)) - k))
md = '''# The texts that end a line on a figure before the word it counts, round 4

Text tools builder, %s (clock read). Asked by the lead at 8:47 AM MT. MEASURED by me on round 4's layouts (`research/round7/lead/farm/r4/layouts/`, the three sizes), from the breaker's records of a turn without drawing (%s to %s MT), with `dk/measure.py` %s. The rows: `FIGURES-r4.tsv`, the columns of `SENTENCES-r4.tsv`, the kind `figure`. Made by `round4/figures9.py`. The table of sentences is not touched.

- The test (PROPOSAL of Project Planner for P2C-194 (e) (34), his mail of 8:30 AM MT): the word is a figure (digits, with or without a sign, a comma, a point or a percent sign); no mark stands after it; the next word is not one of the thirteen.
- The count: %d texts on two lines or more end a line so, as the pair lays them today (%s by Text size), in %d layouts, of %d keys or elements and %d strings. By module: %s.
- Ugly: %d of them are no fault (%s). The figure counts the word before it and the text file joins the two by a no-break space; the test by the letters alone takes them, since the next word is not one of the thirteen. The most: %s. PROPOSAL, mine: a figure that a no-break space joins to the word before it is out of the test, as a little word so joined is (`carry on`). That leaves %d (%s).
- In view (all %d): %d are drawn and in view whole, %d in part, %d are drawn and out of view (inside a clipping parent's scroll, read from the boxes), %d are longest values alone.
- The rule lays other lines at the same count of lines in %d (%s): the text laid again as the lint calls the breaker, the figure counted as a little word; no line more, none wider than the room, no more little words at a line's end. The most: %s.
- None holds in %d (%s); their lines stand. Tried by hand: every break at a blank into the same count of lines; none is without a line wider than the room, a little word or such a figure at a line's end. The most: %s.
- For the lead to rule, %d (%s): a way holds the width, and the breaker with the rule does not lay it (%s). The pairing of the last two words, a name whole, a sentence's start or the even break stands before it in the breaker's order; I did not look which. By the rule's words (where no way without it holds the width at the same count of lines) these would turn. The most, with the way in the row's note: %s.
- Rows of `SENTENCES-r4.tsv` already: %d texts (%s), on %d lines of that table (%s). Their lines by the rule there are each sentence from a new line; here the text is laid as it stands today, so the two columns can differ. The table's own 29 rows of the 8:30 AM MT count are sentences laid from a new line, another measure than this one.
- A check: the lines laid again without the rule are the record's lines in %d of %d. Rows laid by the plain wrap, which knows no line rule: %d.
''' % (NOW, T0, T1, __import__('hashlib').md5(open(m.__file__, 'rb').read()).hexdigest(), len(rows), bs(rows), len({tuple(r[:4]) for r in rows}), len({r[4] for r in rows}), len({r[6] for r in rows}),
       ', '.join('`%s` %d' % x for x in sorted(C(r[0] for r in rows).items())), len(JO), bs(JO), top(JO, 6, 3) if JO else 'none', len(rows) - len(JO), bs([r for r in rows if r not in JO]), len(rows), view['whole'], view['part'], view['no'], view['longest only'], len(OK), bs(OK), top([[r[6] + '\x00' + r[12]] for r in OK], 0, 4).replace('\x00', '` to `') if OK else 'none',
       len(NO), bs(NO), top(NO, 6, 4) if NO else 'none', len(WAY), bs(WAY), ', '.join('%s %d' % (k[5:], c) for k, c in sorted(C('why: ' + r[14].split('the breaker with the rule: ')[1].split(';')[0].split(' (')[0] for r in WAY).items())), top(WAY, 6, 5) if WAY else 'none',
       len(INT), bs(INT), len(lines), ', '.join('`%s` %d' % x for x in sorted(kinds.items())), n["the lines laid again are the record's lines: yes"], len(rows), n['plain'])
assert sum(view.values()) == len(rows) == len(OK) + len(NO) + len(JO) + len(WAY) and not n['none: a forced line end, not tried'] and not view.get('not found')
for bad in ('\u2014', '!', '/home/', '/tmp/', 'scrape', 'crawl', '"', '\u201c', '*', '%%', '%('): assert bad not in md, bad
open(os.path.join(OUT, 'FIGURES-r4.md'), 'w', encoding='utf-8').write(md)
print(len(rows), bs(rows), dict(n), dict(view), 'lines', lines[:40])
