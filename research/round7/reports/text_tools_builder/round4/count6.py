"""SENTENCES-r4.tsv: the two counts on round 4's layouts, one line a text, from the records of turn5.py (no render). argv: the out file.
sentence: a text of two or three sentences on two lines or more in which a sentence starts inside a line. Lore is out: it runs as prose,
whatever its count of sentences (the lead, 7:41 AM MT, Dec 2, 2026, ruling 2); lore is an element named `lore` or a key with the part `lore`.
A task with its count after the separator dot is in: the count is laid as a sentence of its own, without its dot (ruling 3).
one word: a text of four words or more on two lines with one word alone on a line where a more even break at a blank holds the width, the
line rule allows it (its first line ends on no little word) and the word alone is not a whole sentence (the lead, 7:28 AM MT, point 3).
A text of three words is out: the pairing of P2C-194 (e) (10) governs it (the lead, 7:41 AM MT, ruling 1); its count is kept in the tallies.
name first: a text on two lines or more in which a break parts one of the five names of two words, where the break after the name holds
the width (the lead, 7:50 AM MT, point 2). Its lines by the rule are the lines the live breaker lays with the name bound by the joiner, called as the lint calls it
(the same lines as the records of turn5.py on a text file with the names bound, run 7:52 to 7:53 AM MT, Dec 2, 2026).
icon beside: a drawn text on two lines or more in an element with an icon beside its words, where the breaker's lines (the lint's, with
the pairing of P2C-194 (e) (10), the turn and the sentence break) are not the lines the plain break gives in the same room. The compose
tool gives such a text no room (compose.py, text_html: room_w=None if icon), so the browser breaks it by itself and the picture shows
the plain lines (the lead, 8:05 AM MT, point 2). The tool's own measures beside the picture are read for the count of lines and the width."""
import sys, json, re, os, collections
sys.path.insert(0, '/home/user/workspace/dk_compose'); sys.path.insert(0, '/home/user/workspace/dk_decisions/round7/lead/farm')
from dk import measure as m, strings
import collect_known as ck
LAY = '/home/user/workspace/dk_decisions/round7/lead/farm/r4/layouts'; OUT = sys.argv[1]
SCREEN = {mod: name for _, name, mods in ck.SCREENS for mod in mods}
MID = re.compile(r'[.?!]["\u201d\u2019)]? \S'); ENDS = re.compile(r'[.?!]["\u201d\u2019)]?$'); DOT = re.compile('^[\u2022\u00b7][ \u00a0]')
def norm(t): return (t or '').replace('\u00a0', ' ').replace('\u2060', '')
rows = []; n = collections.Counter(); T3 = set(); NOHOLD = []; NOHOLD2 = []; PATHS = collections.Counter()
MOUT = '/home/user/workspace/dk_compose/out'; MC = {}
FIVE = ('attack speed', 'mount speed', 'chest luck', 'first clear', 'touch stick')
# a stat's name of two words before its figure, read from the rows card.stat.* and card.relic.* of the text file (the lead, 8:17 AM MT, point 3 (b))
STAT = sorted({x.group(1).replace('\u00a0', ' ').lower() for l in open(os.path.join(os.environ['DK_REPO'], 'game-plan/GAME-PLAN-text.md'), encoding='utf-8') for x in [re.match(r'\| `card\.(?:stat|relic)\.[a-z_.]+` \| `([A-Z][A-Za-z\'-]*[ \u00a0][a-z][a-z\'-]*) [+-]\{', l)] if x})
NAMES = FIVE + tuple(x for x in STAT if x not in FIVE); NAME = re.compile('|'.join(NAMES), re.I)
# a stat's name of three words before its figure (the lead, 8:30 AM MT, point 1), read from the same rows
STAT3 = sorted({x.group(1).replace('\u00a0', ' ').lower() for l in open(os.path.join(os.environ['DK_REPO'], 'game-plan/GAME-PLAN-text.md'), encoding='utf-8') for x in [re.match(r'\| `card\.(?:stat|relic)\.[a-z_.]+` \| `([A-Z][A-Za-z\'-]*(?:[ \u00a0][a-z][a-z\'-]*){2}) [+-]\{', l)] if x})
NAME3 = re.compile('|'.join(x.replace(' ', '[ \n]') for x in STAT3), re.I); NAME3T = re.compile('|'.join(STAT3), re.I); NOHOLD3 = []
# a figure before the word it counts (the lead, 8:30 AM MT, point 2, for P2C-194 (e) (34)): the word is a figure, no mark stands after it, the next word is not one of the thirteen
FIG = re.compile(r'[+\-\u2212]?\d+(?:[.,]\d+)*%?'); bare = lambda w: re.sub(r'^\W+|\W+$', '', w.replace('\u2060', '').split('\u00a0')[0]).lower()
def figs(tok): return {i for i in range(len(tok) - 1) if FIG.fullmatch(tok[i].replace('\u2060', '')) and bare(tok[i + 1]) not in m.LITTLE}
def fig_ends(lines):
    """The lines but the last that end on a figure before the word it counts."""
    return [i for i in range(len(lines) - 1) if FIG.fullmatch(lines[i].split(' ')[-1].replace('\u2060', '')) and bare(lines[i + 1].split(' ')[0]) not in m.LITTLE]
FIGROWS = []
def seen(d, who):
    """Is the element inside every clipping parent, after that parent's scroll (vis4.py)? -> whole, part, no."""
    names = who.split(' > '); res = []
    def walk(e, ox, oy, chain, clips):
        b = e.get('box') or [0, 0, 0, 0]; ax, ay = ox + b[0], oy + b[1]; ch = chain + [e.get('name')]
        if ch[-len(names):] == names: res.append(([ax, ay, b[2], b[3]], clips))
        cl = clips; nx, ny = ax, ay
        if e.get('clip'): cl = clips + [(e['clip'], [ax, ay, b[2], b[3]])]; ny = ay - float(e.get('scroll', 0)); nx = ax - float(e.get('scroll_x', 0))
        for c in e.get('children', []): walk(c, nx, ny, ch, cl)
    for e in d['elements']: walk(e, 0, 0, [], [])
    out = set()
    for (x, y, w, h), clips in res:
        vis = 'whole'
        for ax_, (cx, cy, cw, chh) in clips:
            if ax_ in ('y', True, 'both', 'xy'):
                if y + h <= cy or y >= cy + chh: vis = 'no'
                elif (y < cy - 0.5 or y + h > cy + chh + 0.5) and vis != 'no': vis = 'part'
            if ax_ in ('x', True, 'both', 'xy'):
                if x + w <= cx or x >= cx + cw: vis = 'no'
                elif (x < cx - 0.5 or x + w > cx + cw + 0.5) and vis != 'no': vis = 'part'
        out.add(vis)
    return next((v for v in ('whole', 'part', 'no') if v in out), 'not found')
for s in (100, 125, 150):
    R = json.load(open('t5_%d.json' % s))['rec']; cache = {}
    for k, v in R.items():
        f = k.split('|')[0]; mod, stem = f.split('/')[1], f.split('/')[2][:-5]; L = v['lines']; t = v['text']
        if len(L) < 2 or not v['a']: continue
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
        style, size, room, kw = v['a'][:4]; st = m._style(style, kw.get('weight'), kw.get('tracking_em')); W = lambda x: m.width(x, style, size, kw.get('weight'), kw.get('tracking_em'))
        ends = [x.end() for x in m._SENT.finditer(t) if t[x.end() + 1:]]; ns = len(ends) + 1; el = v['elines'] or 1
        base = [mod, moment, shape, '%d%%' % s, v['key'] or v['name'] or '', None, ' / '.join(L), 'drawn' if drawn else 'longest only', None, SCREEN.get(mod, ''), round(room, 1), el]
        def put(kind, by_rule, cost, note):
            r = list(base); r[5] = kind; r[8] = seen(d, v['who']) if drawn else 'longest only'; rows.append(r + [by_rule, cost, note, v['who']])
        def whole(p):
            """One sentence by the breaker whole, as measure.by_sentence lays a part: the even break, else the turn (the line rule, names whole, the order of the trials), else the breaker's lines; the last two words together."""
            e = m._even(p, st, size, room, True); t = None if e else m._turn(p, st, size, room, True); r = (e or t or m._lay(p, st, size, room, True))[1]
            if any(m.ends_little(l) for l, _ in r[:-1]): PATHS['even' if e else 'turn' if t else 'lay'] += 1          # which trial left a little word at a line's end
            if fig_ends([l for l, _ in r]):          # the figure is one fault with the little words; where no way without it holds the width at the same count of lines, the lines stand
                tok = p.split(' '); fg = {tok[i] for i in figs(tok)}; assert fg and not any(tok[i] in fg for i in range(len(tok) - 1) if i not in figs(tok)), p
                orig = m.ends_little; m.ends_little = lambda line: orig(line) or line.split(' ')[-1] in fg
                try:
                    e = m._even(p, st, size, room, True); t2 = None if e else m._turn(p, st, size, room, True); r2 = (e or t2 or m._lay(p, st, size, room, True))[1]
                finally: m.ends_little = orig
                ok = not fig_ends([l for l, _ in r2]) and len(r2) <= len(r) and not any(m._over(wd, room) for _, wd in r2) and not any(m.ends_little(l) for l, _ in r2[:-1])
                n['a sentence ends a line on a figure before its word: ' + ('turned' if ok else 'no way holds at the same count of lines, the lines stand'), s] += 1
                FIGROWS.append([mod, moment, shape, '%d%%' % s, v['key'], ' / '.join(norm(l) for l, _ in r), ' / '.join(norm(l) for l, _ in r2), ok])
                if ok: r = r2
            return r
        lore = (v['name'] or '') == 'lore' or 'lore' in (v['key'] or '').split('.')
        if lore and ns >= 2: n['lore of two sentences or more on two lines or more', s] += 1; n['lore of two or three sentences in which a sentence starts inside a line', s] += int(ns in (2, 3) and any(MID.search(l) for l in L))
        if ns in (2, 3) and not lore:
            n['two or three sentences on two lines or more', s] += 1
            if any(MID.search(l) for l in L):
                i = 0; parts = []
                for x in ends: parts.append(t[i:x]); i = x + 1
                parts.append(t[i:]); dot = any(DOT.match(p) for p in parts); ls = []
                for p in parts: ls += whole(DOT.sub('', p))
                fits = not any(m._over(wd, room) for _, wd in ls); nf = len(ls)
                cost = 'a word is wider than the room' if not fits else 'no line more' if nf <= len(L) else 'inside the element\'s lines' if nf <= el else '%d more than the element\'s lines' % (nf - max(el, len(L)))
                put('sentence', ' / '.join(norm(l) for l, _ in ls), cost, ('%d sentences' % ns) + ('; the last part is a count after the separator dot' if dot else ''))
        if drawn and any(e.get('icon') for e in els.get(v['name'], [])):
            assert v['a'][4:] != ['lw'] and kw.get('even') is True and kw.get('pair_last') is True and v['how'] == 'sentence', (k, v['how'], kw)          # the lint's lines here are the breaker's whole lines
            n['drawn texts on two lines or more with an icon beside the words', s] += 1; pln = [norm(l) for l, _ in m._lay(t, st, size, room, False)[1]]
            if pln != [norm(l) for l in L]:
                mp = os.path.join(MOUT, mod, stem + ('' if s == 100 else '_t%d' % s) + '_measures.json')
                if mp not in MC: MC[mp] = json.load(open(mp))['texts'] if os.path.exists(mp) else None
                T = [x for x in (MC[mp] or []) if x.get('name') == v['name'] and norm(x.get('text')) == norm(t)]; wp = max(W(l) for l in pln)
                ok = 'no measures' if not T else 'yes' if all(x['lines_used'] == len(pln) and abs(x['box'][2] - wp) <= 1.5 for x in T) else 'no'
                n['icon beside: the tool\'s measures of the picture agree with the plain lines: ' + ok, s] += 1
                put('icon beside', ' / '.join(norm(l) for l in L), 'no line more' if len(L) <= len(pln) else '%d lines for the picture\'s %d' % (len(L), len(pln)),
                    'the picture shows the plain lines: ' + ' / '.join(pln) + '; the tool\'s measures agree: ' + ok)
        n['a figure before its word ends a line, as the pair lays the text', s] += int(bool(fig_ends(L)))
        n3 = [x.group(0).replace('\n', ' ') for x in NAME3.finditer('\n'.join(L)) if '\n' in x.group(0)]
        if n3:
            n['a break parts a stat\'s name of three words before its figure', s] += 1; tb = NAME3T.sub(lambda x: x.group(0).replace(' ', '\u00a0'), t.replace('\u00a0', ' ') if NAME3T.search(t) is None else t)
            jl = m.wrap(tb, *v['a'][:3], v['a'][3].get('weight'), v['a'][3].get('tracking_em'), v['a'][3].get('pair_last', False)) if v['a'][4:] == ['lw'] else [l for l, _ in m.broken(tb, style, size, room, v['how'], **kw)[1]]
            lj = [norm(l) for l in jl]; assert '\u00a0' in tb and not any('\n' in x.group(0) for x in NAME3.finditer('\n'.join(lj))), (k, lj); wj = [W(l) for l in jl]
            if any(m._over(x, room) for x in wj) or len(lj) > len(L):
                n['a break parts a stat\'s name of three words and the break after the name does not hold the width or costs a line', s] += 1
                NOHOLD3.append([mod, moment, shape, '%d%%' % s, v['key'], ' / '.join(L), ' / '.join(lj), round(room, 1), [round(x, 1) for x in wj], len(t.split(' ')), el])
            else: put('name first', ' / '.join(lj), 'no line more', '%d words; the name `%s` bound by the joiner; a stat\'s name of three words before its figure' % (len(t.split(' ')), n3[0]))
        nm = [L[i].split(' ')[-1] + ' ' + L[i + 1].split(' ')[0] for i in range(len(L) - 1) if NAME.fullmatch(L[i].split(' ')[-1] + ' ' + L[i + 1].split(' ')[0])]
        if nm:
            five = nm[0].lower() in FIVE; n['a break parts one of the five names' if five else 'a break parts a stat\'s name of two words before its figure', s] += 1; tb = NAME.sub(lambda x: x.group(0).replace(' ', '\u00a0'), t)
            jl = m.wrap(tb, *v['a'][:3], v['a'][3].get('weight'), v['a'][3].get('tracking_em'), v['a'][3].get('pair_last', False)) if v['a'][4:] == ['lw'] else [l for l, _ in m.broken(tb, style, size, room, v['how'], **kw)[1]]
            lj = [norm(l) for l in jl]; assert '\u00a0' in tb and not any(NAME.fullmatch(lj[i].split(' ')[-1] + ' ' + lj[i + 1].split(' ')[0]) for i in range(len(lj) - 1)), (k, lj)
            wj = [W(l) for l in jl]
            if any(m._over(x, room) for x in wj) or len(lj) > max(el, len(L)):
                n['a break parts one of the five names and the break after the name does not hold the width' if five else 'a break parts a stat\'s name and the break after the name does not hold the width', s] += 1
                (NOHOLD if five else NOHOLD2).append([mod, moment, shape, '%d%%' % s, v['key'], ' / '.join(L), ' / '.join(lj), round(room, 1), [round(x, 1) for x in wj], len(t.split(' ')), el])
            else:
                put('name first', ' / '.join(lj), 'no line more' if len(lj) <= len(L) else 'inside the element\'s lines', '%d words; the name `%s` bound by the joiner' % (len(t.split(' ')), nm[0]) + ('' if nm[0].lower() in FIVE else '; a stat\'s name before its figure'))
        if len(L) == 2 and any(' ' not in l for l in L):
            n['one word alone on a line of two', s] += 1; tok = t.split(' ')
            if len(tok) < 3: n['two words', s] += 1; continue
            i = next((i for i in range(1, len(tok)) if norm(' '.join(tok[:i])) == L[0] and norm(' '.join(tok[i:])) == L[1]), None)
            if i is None: n['the break is not at a blank', s] += 1; continue
            three = len(tok) == 3; n['three words', s] += int(three)
            if not three and ns >= 2 and bool(ENDS.search(L[0])): n['the word alone is a whole sentence', s] += 1; continue
            def two(j): return W(' '.join(tok[:j])), W(' '.join(tok[j:]))
            a, b = two(i); cands = []; little = 0
            for j in range(1, len(tok)):
                if j == i: continue
                x, y = two(j)
                if m._over(x, room) or m._over(y, room): continue
                if abs(x - y) >= abs(a - b) - 0.5: continue
                if m.ends_little(' '.join(tok[:j])): little += 1; continue
                cands.append((0 if 1 < j < len(tok) - 1 else 1, abs(x - y), j, x, y))
            if three and cands: T3.add(' / '.join(L))
            if three: n['three words, a more even break holds the width and the line rule allows it', s] += int(bool(cands)); n['three words, the one more even break ends a line on a little word', s] += int(not cands and bool(little)); continue
            if not cands: n['a more even break ends a line on a little word' if little else 'no more even break holds the width', s] += 1; continue
            alone, dif, j, x, y = min(cands)
            put('one word', norm(' '.join(tok[:j])) + ' / ' + norm(' '.join(tok[j:])), 'no line more', ('%d words; ' % len(tok)) + ('the more even break leaves a word alone too' if alone else 'the more even break leaves no word alone')
                + '; widths %.1f and %.1f pt, more even %.1f and %.1f pt' % (a, b, x, y))
rank = lambda r: 0 if r[5] == 'sentence' else 3 if r[5] == 'icon beside' else 4 if r[14].endswith('of three words before its figure') else 2 if r[14].endswith('before its figure') else 1
rows.sort(key=lambda r: (rank(r), r[0], r[1], r[2], r[3], r[4]))
HEAD = ['module', 'moment', 'shape', 'Text size', 'key or element', 'kind', 'lines as the breaker lays them', 'words', 'in view', 'screen', 'room pt', "the element's lines", 'lines by the rule', 'what the rule costs', 'note', 'element']
with open(OUT, 'w', encoding='utf-8') as fh:
    fh.write('\t'.join(HEAD) + '\n')
    for r in rows: assert not any('\t' in str(x) or '\n' in str(x) for x in r), r; fh.write('\t'.join(str(x) for x in r) + '\n')
json.dump(dict(rows=rows, t3=sorted(T3), nohold=NOHOLD, nohold2=NOHOLD2, little_path=dict(PATHS), nohold3=NOHOLD3, names3=STAT3, figrows=FIGROWS, names=list(NAMES), n={'%s|%s' % k: v for k, v in n.items()}), open('c6.json', 'w'), ensure_ascii=False)
C = collections.Counter
for k in sorted({k for k, _ in n}): print(k, [n[k, s] for s in (100, 125, 150)])
print(len(rows), dict(C(r[5] for r in rows)), dict(C((r[5], r[8]) for r in rows)))
print(dict(C((r[5], r[13]) for r in rows)))
print('dot', dict(C((r[5], 'dot' in r[14]) for r in rows)))
