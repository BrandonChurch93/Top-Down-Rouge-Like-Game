"""The line rule and the capital line in every text on two lines or more (the lead's mail of 1:16 AM MT, Dec 2, 2026, point 2).

    python3 -B -m dk.tests.test_line_rule          (no Chromium; exit 1 on a miss)

Every string of the plan of three words or more, its blanks at their longest, in three faces and sizes, in rooms of
120 to 600 pt, with the pairing of the last two words on and off. broken(..., 'sentence', even=False) gives the lines
without the even break and without the two lines; even=True gives them with. What must hold:
  the count of lines is kept, no line is wider than the room, the words are the same;
  no line of one word alone that the lines without the rule do not have;
  a text the glued form takes (sentence_break) is not touched;
  a text that keeps the breaker's lines is turned as measure._turn says, and _turn gives what a second count gives
  that tries every way to set the words on those lines (the fewest words moved, then the earliest first moved word;
  the trials in order: both lines, the capital line alone, the line rule alone).
The words all come from dk/strings.py by their keys.
"""
import contextlib, io, itertools, json, os, re, sys, tempfile
from dk import measure as m, strings as s

FACES = (('small_bold', 16), ('small', 12), ('small_bold', 24))
ROOMS = range(120, 601, 40)
THIRTEEN = frozenset(('a', 'an', 'the', 'and', 'or', 'but', 'of', 'to', 'at', 'in', 'on', 'by', 'for'))
MOST = 20000          # the second count tries no more ways than this for one text


def _up(q): return next((c for c in q if c.isalnum()), '').isupper()


_cat = []
def CAT():
    """The names of the catalogue of two words or more (strings.names)."""
    if not _cat: _cat.append(sorted({str(s.names.name(i)).replace(m.NBSP, ' ').strip() for i in s.names.ids() if ' ' in str(s.names.name(i)).replace(m.NBSP, ' ').strip()}))
    return _cat[0]


def second(p, st, sz, room, pl):
    """measure._turn by another road: every way to set the words on the breaker's count of lines.
    -> ('skip', None) where it does not try (too many ways), else ('got', the lines or None)."""
    if m._DOT.search(p): return 'got', None
    words, base = m._lay(p, st, sz, room, pl); n = len(base)
    if n < 2 or '\n' in words: return 'got', None
    tok = p.split(' '); k = len(tok); s0 = []; i = 0
    for l, _ in base:
        s0.append(i); want = l.replace(m.NBSP, ' '); j = i + 1
        while j <= k and ' '.join(tok[i:j]).replace(m.NBSP, ' ') != want: j += 1
        if j > k: return 'got', None
        i = j
    if i != k or all(_up(x) for x in tok): return 'got', None
    last = lambda x: x.split(m.NBSP)[-1].replace(m.WJ, '')
    two = [i > 0 and _up(tok[i - 1]) and _up(tok[i]) and not tok[i - 1].rstrip('"\u201d\u2019)').endswith(('.', '?', '!', ',', ';', ':')) for i in range(k)]          # a comma, a semicolon or a colon closes a name as a sentence end does
    cap = list(two); flat = ' '.join(tok).replace(m.NBSP, ' '); at = [i for i, x in enumerate(tok) for _ in range(len(x) + 1)]          # a name of the catalogue is one name, with the little words inside it
    for nm in CAT():
        j = flat.find(nm)
        while j >= 0:
            e = j + len(nm)
            if (j == 0 or not flat[j - 1].isalnum()) and (e == len(flat) or not flat[e].isalnum()):
                for i in range(at[j] + 1, at[e - 1] + 1): cap[i] = True
            j = flat.find(nm, j + 1)
    lit = [i > 0 and m.NBSP not in tok[i - 1] and last(tok[i - 1]).lower() in THIRTEEN for i in range(k)]          # a little word a no-break space joins to the word before it ends no line as a little word
    if not any(cap[a] or lit[a] for a in s0[1:]): return 'got', None
    ways_n = 1
    for q in range(n - 1): ways_n = ways_n * (k - 1 - q) // (q + 1)
    if ways_n > MOST: return 'skip', None
    own = set(zip(s0, s0[1:] + [k])); line0 = {}
    for j, (a, b) in enumerate(zip(s0, s0[1:] + [k])):
        for i in range(a, b): line0[i] = j
    ways = []
    for comb in itertools.combinations(range(1, k), n - 1):
        st_ = (0,) + comb; ls = list(zip(st_, st_[1:] + (k,)))
        if not all((a, b) in own or ((b - a >= 2 or m.NBSP in tok[a]) and not m._over(m._w(' '.join(tok[a:b]), st, sz), room)) for a, b in ls): continue
        mv = [i for j, (a, b) in enumerate(ls) for i in range(a, b) if line0[i] != j]
        ways.append((len(mv), mv[0] if mv else k, st_))
    for names, little in ([(cap, True), (cap, False)] if cap != two else []) + [(two, True), (two, False), (None, True)]:
        ok = [x for x in ways if not any((names and names[a]) or (little and lit[a]) or (names is two and not little and cap[a] and lit[a] and a not in s0) for a in x[2][1:])]          # the lead's mail of 3:05 AM MT, Dec 2, 2026, point 1
        if ok:
            best = min(ok)[2]
            if list(best) == s0: return 'got', None
            ls = [' '.join(tok[a:b]) for a, b in zip(best, best[1:] + (k,))]
            if any(len(m._wrap(l, st, sz, room)) != 1 for l in ls): return 'got', None
            return 'got', ls
    return 'got', None


def main():
    bad = []; cases = []; whole_n = {}; shown_ = {}
    def ck(ok, what):
        if not ok: bad.append(what)
    ck(m.LITTLE == THIRTEEN, 'measure.LITTLE is not the thirteen words of the lead\'s mail')
    ck(m.ends_little('Buy it in the Store or') and m.ends_little('Wait for The') and not m.ends_little('fell in.') and not m.ends_little('with'), 'ends_little')
    # the lead's mail of 1:52 AM MT, Dec 2, 2026, point 4: the joined pair of `run.ctrl.lost_body` is never parted, and at a line's end its little word is not counted
    tc_ = s.text('run.ctrl.lost_body'); jn_ = [w for w in tc_.split(' ') if m.NBSP in w and m.ends_little(w.replace(m.NBSP, ' '))]; nco = nco_end = 0
    ck(len(jn_) == 1 and not m.ends_little(jn_[0] if jn_ else ''), f'run.ctrl.lost_body: no pair that a no-break space joins ends on a little word: {tc_!r}')
    if len(jn_) == 1:
        ja_, jb_ = jn_[0].split(m.NBSP)[-2:]
        for st, sz in FACES:
            for room in range(120, 601, 10):
                for pl in (False, True):
                    Lc = [l for l, _ in m.broken(tc_, st, sz, room, 'sentence', pair_last=pl, even=True)[1]]; nco += 1
                    ck(not any(x.split(' ')[-1] == ja_ and y.split(' ')[0] == jb_ for x, y in zip(Lc, Lc[1:])), f'run.ctrl.lost_body {st} {sz} in {room}: the joined pair is parted: {Lc}')
                    for i_, x in enumerate(Lc[:-1]):
                        if x.endswith(' ' + ja_ + ' ' + jb_):
                            nco_end += 1; ck(m.little_ends(Lc)[i_] and not m.little_ends(Lc, tc_)[i_], f'run.ctrl.lost_body {st} {sz} in {room}: the joined pair at a line end is counted as a little word: {Lc}')
    keys = [k for k in s.keys() if s.get(k)['kind'] == 'text' and len(s.longest(k).split()) >= 3]
    n = nturn = nbreaker = nbturn = nglue = nskip = nsecond = nkept = nname = nlit_more = ncap_more = nhy = nhy_lone = nhy_lit = nhy_cap = 0; seen = {}; keep_case = None
    lit_n = lambda ls, tx=None: sum(m.little_ends(ls, tx)); cap_n = lambda ls: sum(m.name_ends(ls))
    for k in keys:
        t = s.longest(k); p = m._clean(t)
        for st, sz in FACES:
            sty = m._style(st)
            for room in ROOMS:
                glued = m.sentence_break(t, st, sz, room)
                for pl in (False, True):
                    r0 = m.broken(t, st, sz, room, 'sentence', pair_last=pl, even=False); r1 = m.broken(t, st, sz, room, 'sentence', pair_last=pl, even=True)
                    L0 = [l for l, _ in r0[1]]; L1 = [l for l, _ in r1[1]]
                    if len(L0) < 2: ck(L1 == L0, f'{k} {st} {sz} in {room}: one line was changed'); continue
                    n += 1; tag = f'{k} {st} {sz} in {room}, pairing {pl}'
                    ck(len(L1) == len(L0), f'{tag}: the count of lines changed: {L0} -> {L1}')
                    over0 = any(m._over(x, room) for _, x in r0[1])
                    ck(over0 or not any(m._over(x, room) for _, x in r1[1]), f'{tag}: a line is wider than the room: {r1[1]}')
                    ck(r1[0].replace(m.WJ, '').replace(m.NBSP, ' ').split() == r0[0].replace(m.WJ, '').replace(m.NBSP, ' ').split(), f'{tag}: the words changed')
                    hyw = r1[0].count(m.WJ) > r0[0].count(m.WJ)          # point 7 (the lead's mail of 3:05 AM MT, Dec 2, 2026): the hyphened word of a name is kept whole, so its first word may stand alone
                    alone = not all(i < len(L0) and L0[i] == l for i, l in enumerate(L1) if ' ' not in l)
                    ck(hyw or not alone, f'{tag}: a word alone on a line that was not alone: {L0} -> {L1}')
                    if glued: nglue += 1; ck(hyw or L1 == L0, f'{tag}: a text the glued form takes was turned: {L0} -> {L1}')
                    nkept += lit_n(L1, t) > 0; nname += cap_n(L1) > 0
                    if hyw:
                        nhy += 1; nturn += 1; nhy_lone += alone; nhy_lit += lit_n(L1, t) > lit_n(L0, t); nhy_cap += cap_n(L1) > cap_n(L0)
                        ck(L1 != L0 and sum(1 for a_, b_ in zip(L1, L1[1:]) if re.search(r'[A-Za-z]-$', a_) and re.match(r'[A-Za-z]', b_)) < sum(1 for a_, b_ in zip(L0, L0[1:]) if re.search(r'[A-Za-z]-$', a_) and re.match(r'[A-Za-z]', b_)), f'{tag}: the word joiner was taken and no hyphen left a line end: {L0} -> {L1}')
                        if not pl: cases.append(dict(key=k + ' hyphen', text=r1[0], style=st, size=sz, width=room, lines=L1, widths=[x for _, x in r1[1]]))
                        continue
                    if L1 != L0:
                        nturn += 1; nlit_more += lit_n(L1, t) > lit_n(L0, t); ncap_more += cap_n(L1) > cap_n(L0)
                    if not glued and m.by_sentence(t, st, sz, room, pair_last=pl, even=False) is None:          # the breaker's lines: _turn alone acts
                        nbreaker += 1; tr = m._turn(p, sty, sz, room, pl); how, want = second(p, sty, sz, room, pl)
                        got = [l for l, _ in tr[1]] if tr else None
                        ck(L1 == ([l.replace(m.NBSP, ' ') for l in got] if got else L0), f'{tag}: broken() does not give the lines of _turn: {L1}, _turn {got}')
                        if how == 'skip': nskip += 1
                        else: nsecond += 1; ck(got == want, f'{tag}: _turn gives {got}, the second count {want} (the breaker: {L0})')
                        if got:
                            nbturn += 1
                            if not pl: cases.append(dict(key=k + ' turn', text=r1[0], style=st, size=sz, width=room, lines=L1, widths=[x for _, x in r1[1]]))
                            w_ = next((l.split(' ')[-1].lower() for l in L0[:-1] if m.ends_little(l)), '(name)')
                            if w_ not in seen: seen[w_] = (k, st, sz, room, L0, L1)
                        elif lit_n(L1, t) and pl and keep_case is None and len(L1) == 2: keep_case = (k, t, st, sz, room, L1)
    print(f'  `run.ctrl.lost_body`: the pair `{ja_} {jb_}` that a no-break space joins is parted in 0 of {nco} cases; it ends a line in {nco_end}, never counted as a little word' if len(jn_) == 1 else '')
    ck(not m.parts_name('Dread Gold-Thief on a Sand Strider,', 'Phase 3 of 3') and m.parts_name('Uses Horn of the Long', 'Winter at rank 5.') and not m.parts_name('It is open.', 'Ride on.'), 'parts_name')          # made-up lines, no key: the words are names of the catalogue and of the text file as the layouts drew them
    hw = s.names.name(s.names.find('Horn of the Long Winter')[0]) if s.names.find('Horn of the Long Winter') else ''          # the lead's mail of 1:52 AM MT, Dec 2, 2026, point 3: its own cases; the name is read from the catalogue
    ck(hw != '', 'the catalogue has no name `Horn of the Long Winter`')
    if hw:
        ck(m.name_ends([f'Uses {hw.rsplit(" ", 2)[0]}', f'{hw.split(" ", 3)[3]} at rank 5.']) == [True] and m.name_ends([f'nor {hw.split(" ")[0]}', f'{hw.split(" ", 1)[1]} can evolve this run.']) == [True] and m.name_ends([f'Uses {hw} and', f'{hw}. One weapon slot is freed.']) == [False], 'name_ends: a name of the catalogue')
        for key_, first_ in (('run.chest.choice_closes_both', f'Neither {hw} nor'), ('run.chest.choice_uses_fuse', f'Uses {hw} and')):
            tk_ = s.longest(key_); nh = 0
            if tk_.count(hw) != 2 or not tk_.startswith(first_): ck(False, f'{key_}: its longest words are not the lead\'s case: {tk_}'); continue
            for st, sz in FACES:
                for room in range(120, 601, 10):
                    L1 = [l for l, _ in m.broken(tk_, st, sz, room, 'sentence', pair_last=True, even=True)[1]]; rest_ = tk_[len(first_) + 1:]
                    if len(L1) == 2 and not m._over(m._w(first_, m._style(st), sz), room) and not m._over(m._w(rest_, m._style(st), sz), room):          # on two lines, and the way that ends the first line before the second name has the room
                        nh += 1; ck(not any(m.name_ends(L1)), f'{key_} {st} {sz} in {room}: the name is not kept whole: {L1}')
                        if key_ not in shown_: shown_[key_] = (st, sz, room, L1)
            ck(nh > 0, f'{key_}: no room of the sweep shows the lead\'s case'); whole_n[key_] = nh
    ck(nbturn > 0 and nturn > nbturn, f'the sweep turned {nbturn} texts of the breaker and {nturn} in all: it does not reach both kinds')
    for w_ in ('or', 'and', 'the', 'in', 'on', 'to', 'of'): ck(w_ in seen, f'no text of the sweep had a line that ended on `{w_}` and was turned')
    # the lead's own case (its mail of 1:16 AM MT, Dec 2, 2026, point 2 (g)): `You can refund this in` / `Upgrades at any time.`
    tk = s.longest('menu.upgrades.buy_refundable'); hit = nway = 0
    for st, sz in FACES:
        for room in range(120, 601, 5):
            L0 = [l for l, _ in m.broken(tk, st, sz, room, 'sentence', pair_last=True, even=False)[1]]
            if len(L0) == 2 and L0[0].endswith(' in'):
                hit += 1; L1 = [l for l, _ in m.broken(tk, st, sz, room, 'sentence', pair_last=True, even=True)[1]]
                way = not m._over(m._w(tk.split(' in ', 1)[1].join(['in ', '']), m._style(st), sz), room)          # the one way on two lines: `in` goes down, where the second line has the room
                hit += way; nway += not way
                if way: ck(len(L1) == 2 and not m.ends_little(L1[0]) and L1[1].startswith('in '), f'menu.upgrades.buy_refundable {st} {sz} in {room}: {L0} -> {L1}')
                else: ck(L1 == L0, f'menu.upgrades.buy_refundable {st} {sz} in {room}: no way holds, yet the lines changed: {L0} -> {L1}')
    ck(hit > 0, 'menu.upgrades.buy_refundable: no room of the sweep ends its first line on `in` with a way that holds')
    # the lint: a count, not a MISS and not a LOOK (point 2 (f))
    lint = 'no text of the sweep keeps a little word on two lines with the pairing on'
    if keep_case:
        k, t, st, sz, room, L1 = keep_case
        el = dict(name='words', box=[0, 0, room, 200], style=st, size=sz, scales=False, lines=len(L1), align='center', text_key=k)
        used = s.used(k)
        if used:          # the element's own blanks, filled so that its words are the longest
            lg = s.key_longest(k); el = None if not lg else dict(el, vars=dict(lg['cases'][0]))
        if el and s.fill(k, **(el.get('vars') or {})) == t:
            L = dict(shape='upright_phone', elements=[dict(name='box', box=[0, 0, 700, 300], children=[el])])
            with tempfile.NamedTemporaryFile('w', suffix='.json', delete=False) as f: json.dump(L, f)
            try:
                r = m.fit_layout(f.name, text_scales=[1], quiet=True); buf = io.StringIO()
                with contextlib.redirect_stdout(buf): code = m.main(['--fit-layout', f.name, '--text-scale', '1'])
            finally: os.remove(f.name)
            mine = [l for l, _ in m.broken(t, st, sz, room, 'sentence', even=bool(m._rules().get('sentence_even')), pair_last=m.pairs_last(m._rules().get(m.PAIR_KEY), 'center'), max_lines=m.line_cap(len(L1), None, m._rules(), room_h=200, line_h=sz * 1.2))[1]]
            want = 1 if (m._rules().get('sentence_first') and any(map(m.ends_little, mine[:-1]))) else 0
            ck(len(r['kept']) == want and r['misses'] == [] and not [x for x in r['warns'] if 'little' in x['why']], f'the lint: {len(r["kept"])} kept, want {want}; misses {r["misses"]}')
            ck(code == 0 and buf.getvalue().count('The line rule: ') == want, f'the lint\'s run: exit {code}, the count line {buf.getvalue().count("The line rule: ")} times, want {want}')
            lint = f'`{k}` in {room} pt keeps {mine}: {want} counted, no MISS, no LOOK, exit {code}'
        else: lint = f'`{k}`: its blanks could not be filled from its bound in a made layout; the lint\'s count is not checked'
    # the lead's mail of 3:05 AM MT, Dec 2, 2026, point 6: the one marked key, each sentence on a new line where its box gives the lines
    fk = sorted(s.SENTENCE_LINES)[0]; fc = s.text(fk).replace(m.NBSP, ' '); fl = lambda room, cap: [l for l, _ in m.broken(fc, 'small_bold', 24.0, room, 'sentence', pair_last=True, max_lines=cap, even=True)[1]]
    f4, f3, fw = fl(204.0, 4), fl(204.0, 3), fl(267.0, 4); second_ = fc[m._SENT.search(fc).end() + 1:].split(' ')[0]
    ck(fc in s.sentence_lines() and len(s.sentence_lines()) == len(s.SENTENCE_LINES), 'the marked words are not the marked keys')
    ck(len(f4) == 4 and ' '.join(f4) == fc and f4[2].split(' ')[0] == second_ and not any(m.ends_little(l.split(' ')[-1]) for l in f4[:-1]), f'{fk} in 204 pt with room for four lines: {f4}')
    ck(f3 == m.wrap(fc, 'small_bold', 24.0, 204.0, pair_last=True) and len(f3) == 3, f'{fk} in 204 pt with room for three lines: {f3}')
    ck(len(fw) == 2 and fw[1].split(' ')[0] == second_, f'{fk} in 267 pt: {fw}')
    # point 7: a hyphened word of a name of the catalogue stays whole where the count of lines is kept and no line is wider than the room
    hy = sorted({str(s.names.name(i) or '').replace(m.NBSP, ' ').strip() for i in s.names.ids()}); hy = [x for x in hy if re.search(r'[A-Za-z]-[A-Za-z]', x)]
    nh = nh_cut = nh_whole = 0
    for hn in hy:
        for st in ('small_bold', 'item_name'):
            for sz in (16.0, 20.0, 24.0):
                for room in range(100, 340, 20):
                    for pl in (False, True):
                        r0 = m.broken(hn, st, sz, float(room), 'sentence', pair_last=pl, even=False); r1 = m.broken(hn, st, sz, float(room), 'sentence', pair_last=pl, even=True)
                        L0 = [l for l, _ in r0[1]]; L1 = [l for l, _ in r1[1]]; nh += 1
                        cut = lambda L: sum(1 for a_, b_ in zip(L, L[1:]) if re.search(r'[A-Za-z]-$', a_) and re.match(r'[A-Za-z]', b_))
                        ck(len(L1) == len(L0) and m.WJ not in ''.join(L1) and re.sub(r'[ \n]+', ' ', r1[0].replace(m.WJ, '').replace(m.NBSP, ' ')) == hn, f'{hn} {st} {sz} in {room}: {L0} -> {L1}')
                        ck(cut(L1) <= cut(L0) and (L1 == L0 or not any(m._over(x, float(room)) for _, x in r1[1])), f'{hn} {st} {sz} in {room}: a hyphen more at a line end, or a line too wide: {L0} -> {L1}')
                        if cut(L0): nh_cut += 1
                        if cut(L0) and not cut(L1):
                            nh_whole += 1
                            if not pl: cases.append(dict(key=hn + ' hyphen', text=r1[0], style=st, size=sz, width=float(room), lines=L1, widths=[x for _, x in r1[1]]))
    print(f'the line rule and the capital line, every text on two lines or more: {n} cases on two lines or more ({len(keys)} strings of three words or more, {len(FACES)} faces, {len(ROOMS)} rooms, pairing on and off)')
    print(f'  turned in {nturn}; the glued form takes {nglue}, none of them turned; the breaker\'s lines alone in {nbreaker}, turned in {nbturn}')
    print(f'  the second count (every way tried) agrees in {nsecond}; not tried in {nskip} (more than {MOST} ways)')
    print(f'  after the turn a line still ends on a little word in {nkept} cases and inside a name in {nname}; a turn that adds a line ending on a little word: {nlit_more}; a turn that parts one name more: {ncap_more}')
    for w_ in sorted(seen): k, st, sz, room, a, b = seen[w_]; print(f'  {w_}: {k}, {st} {sz} in {room} pt: {a} -> {b}')
    print(f'  `menu.upgrades.buy_refundable`, first line ending on `in`: turned in {hit} rooms (`in` goes down); no way in {nway} rooms (the second line has no room for it), the breaker\'s lines stand')
    print(f'  a name of the catalogue kept whole (`Horn of the Long Winter` twice): ' + ', '.join(f'`{k_}` in {n_} rooms' for k_, n_ in whole_n.items()))
    for k_, (st, sz, room, L1) in shown_.items(): print(f'    {k_}, {st} {sz} in {room} pt: {L1}')
    print(f'  point 6, `{fk}` at small_bold 24: in 204 pt with room for four lines {f4}; with room for three {f3}; in 267 pt {fw}')
    print(f'  point 7, {len(hy)} names of the catalogue with a hyphen inside a word: {nh} cases; the breaker ends a line inside that word in {nh_cut}; the word stays whole in {nh_whole} of them')
    print(f'  point 7 in the sweep of the strings: the hyphened word is kept whole in {nhy} cases; in {nhy_lone} of them a word then stands alone on a line that was not alone; {nhy_lit} gain a line that ends on a little word; {nhy_cap} gain a line end inside a name (two capitals or a name of the catalogue; the line end after the hyphen was never counted)')
    print(f'  the lint: {lint}')
    if '--browser' in sys.argv:          # one Chromium run, through the slot wrapper; no picture is made, the page is a file in /tmp that the run removes
        from dk.tests import chromium
        res, ver, _f = chromium.draw(cases, 3, tmp=os.environ.get('DK_LINE_RULE_PAGE', '/tmp/dk_line_rule_check.html')); differ = 0; worst = 0.0
        for r, c in zip(res, cases):
            theirs = [re.sub(' +', ' ', l[0].replace('\n', '').replace(m.WJ, '').strip(' ').replace(m.NBSP, ' ')) for l in r['lines']]
            if theirs != c['lines']: differ += 1; bad.append(f'Chromium breaks {c["key"]} {c["style"]} {c["size"]:g} in {c["width"]:g} as {theirs}; said {c["lines"]}'); continue
            worst = max([worst] + [abs(l[1] - w) for l, w in zip(r['lines'], c['widths'])])
            ck(all(l[1] <= w + 0.05 for l, w in zip(r['lines'], c['widths'])), f'{c["key"]}: Chromium draws a line wider than said')
        print(f'  Chromium {ver}: {len(cases)} turned texts of the breaker drawn (pairing off); breaks that differ {differ}; largest difference in a line\'s width {worst:.3f} pt')
    for b in bad[:20]: print('  FAIL', b[:600])
    print(f'wrong {len(bad)}'); print('PASS' if not bad else 'FAIL'); return 1 if bad else 0


if __name__ == '__main__': sys.exit(main())
