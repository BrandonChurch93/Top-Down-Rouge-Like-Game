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
    # the game's name (the lead's mail of 9:12 PM MT, Dec 1, 2026): a no-break space between its two words; the string still breaks at its sentence ends, as it did with a space, and no line ends inside the name
    nm = s.text('menu.save.import_newer'); pl = nm.replace('\u00a0', ' '); name = s.text('menu.app.name')
    ck(name.count('\u00a0') == 1 and ' ' not in name and name in nm, "menu.app.name, or menu.save.import_newer, does not carry the game's name with a no-break space")
    ck(m.width(nm, 'small_bold', 16) == m.width(pl, 'small_bold', 16), 'a no-break space in the name is not a space wide')
    for w in (398, m.width(nm.split('. ')[0] + '.', 'small_bold', 16) + 2):          # two lines, then three (one sentence to a line)
        r, r0 = f(nm, w), f(pl, w)
        ck(r and r0 and all(r[k] == r0[k] for k in ('lines', 'widths', 'room', 'by_width')), f"the name with a no-break space, room {w:.0f}: {r and r['lines']} against {r0 and r0['lines']} with a space")
        ck(r and m.broken(nm, 'small_bold', 16, w, 'sentence')[1] == m.broken(pl, 'small_bold', 16, w, 'sentence')[1], f'broken(), the name with a no-break space, room {w:.0f}')
    split = [w for w in range(60, 420) for pr in (False, True) if any(l.endswith(name.split('\u00a0')[0]) for l in m.wrap(nm, 'small_bold', 16, w, pair_last=pr)[:-1])]
    ck(not split, f"a line ends inside the game's name at rooms {split[:5]}")
    # a separator dot after the sentence end (P2C-61 (g)): broken() gives the two parts as two lines, never one line that holds a line feed
    goal = min((s.text(k) for k in s.keys() if k.startswith('achievement.') and k.endswith('.task') and s.text(k).endswith('.') and '{' not in s.text(k)), key=len)          # the shortest task of the plan
    dt = s.text('menu.store.achievement_task').replace('{goal}', goal).replace('{done}', '3').replace('{count}', '80'); n_dot = 0
    for st_, sz_ in (('small', 14), ('small_bold', 16)):
        for w in range(100, 260, 5):
            r = m.sentence_break(dt, st_, sz_, w)
            if not r or '\n' not in r['glued']: continue
            n_dot += 1; b = m.broken(dt, st_, sz_, w, 'sentence')
            ck([l for l, _ in b[1]] == r['lines'] and not any(m._over(w_, w) for _, w_ in b[1]) and b[0] == r['glued'], f'broken(), a dot after the sentence end, {st_} {sz_} in {w}: {b[1]}, wanted {r["lines"]}')
    ck(n_dot > 0, 'menu.store.achievement_task gave no case of a separator dot after a sentence end')
    # P2C-167 (c): three lines or more stand one sentence to a line where the sentences are as many as the lines and each holds one line
    la2 = s.text('run.hud.land_rule_la2'); three = ['Root patches slow your horse.', 'They do not hurt.', 'Ride a clean path.']
    ck(' '.join(three) == la2, 'run.hud.land_rule_la2 is not the three sentences this test names')
    w1 = m.width(three[0], 'small_bold', 24); r = f(la2, w1 + 2, 24)
    ck(r and r['lines'] == three and r['glued'].count(' ') == 2 and [l for l, _ in m.broken(la2, 'small_bold', 24, w1 + 2, 'sentence')[1]] == three, f'three sentences on three lines: one to a line ({r and r["lines"]})')
    ck(len(m.wrap(la2, 'small_bold', 24, w1 - 2)) == 3 and f(la2, w1 - 2, 24) is None, 'three lines and the first sentence does not hold one: the breaker stands')
    ck(len(m.wrap('One two three four five six seven eight nine ten. Short.', 'small_bold', 16, 150)) == 3 and f('One two three four five six seven eight nine ten. Short.', 150) is None, 'three lines, two sentences: the breaker stands')
    n3 = nbs = nmore = neven = ncap = nlit = nturn = nfree = 0; shown = []
    # line_cap (the lead's mail of 9:58 PM MT, Dec 1, 2026): only a text with the "break" key 'sentence' takes the line more, up to its `lines`, and only by the switch
    on = {'sentence_line_more': True}
    ck(m.line_cap(3, 'sentence', on) == 3 and m.line_cap(1, 'sentence', on) == 1, 'line_cap: a text with the key takes its lines')
    ck(m.line_cap(3, None, on) is None and m.line_cap(3, 'dot', on) is None and m.line_cap(3, 'hl', on) is None, 'line_cap: no key, no line more')
    ck(m.line_cap(3, 'sentence', {}) is None and m.line_cap(3, 'sentence', {'sentence_first': True}) is None, 'line_cap: no switch, no line more')
    t_ = 'You keep 266 gold. No survival or clear bonuses.'; n_ = len(m.wrap(t_, 'small_bold', 24, 323, None, None, True))
    ck([l for l, _ in m.broken(t_, 'small_bold', 24, 323, 'sentence', pair_last=True, max_lines=m.line_cap(n_ + 1, 'sentence', on), even=False)[1]] == ['You keep 266 gold.', 'No survival or', 'clear bonuses.'], 'the line more: the abandon body on the upright phone at 150%')
    ck([l for l, _ in m.broken(t_, 'small_bold', 24, 323, 'sentence', pair_last=True, max_lines=m.line_cap(n_ + 1, 'sentence', on), even=True)[1]] == ['You keep 266 gold.', 'No survival', 'or clear bonuses.'], 'the line more with the even break and the line rule: no line ends on `or`')
    ck(len(m.broken(t_, 'small_bold', 24, 323, 'sentence', pair_last=True, max_lines=m.line_cap(n_ + 1, None, on))[1]) == n_, 'no key: the count of lines is kept')
    def _runs(L):
        out = [[]]
        for l in L:
            out[-1].append(l)
            if re.search(r'[.?!]["\u201d\u2019)]?$', l): out.append([])
        return [r_ for r_ in out if r_]
    _j = lambda r_: re.sub(r'- ', '-', ' '.join(r_))
    _up = lambda q: next((c for c in q if c.isalnum()), '').isupper()
    _lit = lambda x: m.ends_little(x)          # the line ends on a little word (the line rule, the lead's mail of 10:39 PM MT, Dec 1, 2026)
    _caps = lambda ls: sum(1 for x, y in zip(ls, ls[1:]) if _up(x.split(' ')[-1]) and _up(y.split(' ')[0]) and not re.search(r'[.?!]["\u201d\u2019)]?$', x))
    tn = s.longest('run.chest.choice_uses_evolve'); cn = 0          # the lead's mail of 10:39 PM MT, Dec 1, 2026: the even break keeps a name whole
    for st_, sz_ in (('small_bold', 16), ('small', 12), ('small_bold', 20), ('small_bold', 30)):
        for w_ in range(120, 601, 10):
            for pl_ in (False, True):
                b0 = m.by_sentence(tn, st_, sz_, w_, pair_last=pl_, even=False); b1 = m.by_sentence(tn, st_, sz_, w_, pair_last=pl_, even=True)
                if not b0: continue
                l0 = [l for l, _ in b0['lines']]; l1 = [l for l, _ in b1['lines']]; cn += l0 != l1
                bad0 = sum(1 for x, y in zip(l0, l0[1:]) if _up(x.split(' ')[-1]) and _up(y.split(' ')[0]) and not re.search(r'[.?!]$', x)); bad1 = sum(1 for x, y in zip(l1, l1[1:]) if _up(x.split(' ')[-1]) and _up(y.split(' ')[0]) and not re.search(r'[.?!]$', x))
                ck(bad1 <= bad0, f'the even break parts a name the breaker kept: {st_} {sz_} in {w_}: {l0} -> {l1}')
    t6 = s.fill('menu.save.incompatible')          # the lead's own case
    ck([l.replace(m.NBSP, ' ') for l, _ in m.by_sentence(t6, 'small_bold', 16, 323, pair_last=True, max_lines=3, even=False)['lines']][1:] == ['Update the game, or export the code to', 'keep it.'], 'the lead\'s case without the even break')
    e6 = m.by_sentence(t6, 'small_bold', 16, 323, pair_last=True, max_lines=3, even=True)
    ck([l.replace(m.NBSP, ' ') for l, _ in e6['lines']][1:] == ['Update the game, or export', 'the code to keep it.'] and e6['words'].count('\n') == 2, f'the lead\'s case with the even break and the line rule (the lines the lead\'s mail of 10:22 PM MT, Dec 1, 2026 names): {e6["lines"]}')
    keep_ = m.LITTLE; m.LITTLE = frozenset()
    try: ck([l.replace(m.NBSP, ' ') for l, _ in m.by_sentence(t6, 'small_bold', 16, 323, pair_last=True, max_lines=3, even=True)['lines']][1:] == ['Update the game, or', 'export the code to keep it.'], 'the lead\'s case with the even break alone: the evenest lines end on `or`')
    finally: m.LITTLE = keep_
    # the lead's mail of 11:07 PM MT, Dec 1, 2026: broken() takes the caller's own value of the switch `sentence_even`
    ck(m.sentence_break(t6, 'small_bold', 16, 323) is None, 'the lead\'s case is not one the glued form takes: the pass of `even` is not tested by it')
    for ev_ in (False, True):
        ck([l for l, _ in m.broken(t6, 'small_bold', 16, 323, 'sentence', pair_last=True, max_lines=3, even=ev_)[1]] == [l.replace(m.NBSP, ' ') for l, _ in m.by_sentence(t6, 'small_bold', 16, 323, pair_last=True, max_lines=3, even=ev_)['lines']], f'broken(even={ev_}) does not give the lines of by_sentence(even={ev_})')
    ck(m.broken(t6, 'small_bold', 16, 323, 'sentence', pair_last=True, max_lines=3, even=False)[1] != m.broken(t6, 'small_bold', 16, 323, 'sentence', pair_last=True, max_lines=3, even=True)[1], 'broken(): `even` changes nothing in the lead\'s case')
    ck(m.broken(t6, 'small_bold', 16, 323, 'sentence', pair_last=True, max_lines=3)[1] == m.broken(t6, 'small_bold', 16, 323, 'sentence', pair_last=True, max_lines=3, even=bool(m._rules().get('sentence_even')))[1], 'broken() with no `even` does not read the rules beside the tools')
    ck(m.LITTLE == frozenset(('a', 'an', 'the', 'and', 'or', 'but', 'of', 'to', 'at', 'in', 'on', 'by', 'for')), 'the little words of the line rule are not the thirteen of the lead\'s mail of 1:16 AM MT, Dec 2, 2026')
    ck(m.line_cap(5, 'sentence', on, room_h=38.5, line_h=19.2) == 2 and m.line_cap(2, 'sentence', on, room_h=100, line_h=19.2) == 2 and m.line_cap(5, 'sentence', on, room_h=57.3, line_h=19.2) == 3, 'line_cap: no more lines than the room holds')
    ck(m.line_cap(5, 'sentence', {}, room_h=100, line_h=19.2) is None and m.line_cap(5, None, on, room_h=100, line_h=19.2) is None, 'line_cap with a room: no switch or no key, no line more')
    for k in s.keys():                                   # every string of the plan with a sentence end inside, in rooms of 150 to 600 pt
        if s.get(k)['kind'] != 'text': continue
        t = s.longest(k)
        if not re.search(r'[.?!] ', t): continue
        for st, sz in (('small_bold', 16), ('small', 12), ('small_bold', 20), ('small_bold', 30)):
            for w in range(150, 601, 30):
                n += 1; r = m.sentence_break(t, st, sz, w)
                # by_sentence (the lead's mail of 9:43 PM MT, Dec 1, 2026): the count of lines kept, or one line more where the box gives it and a sentence's first word is parted
                for pl in (False, True):
                    base = [x.replace(m.NBSP, ' ') for x in m.wrap(t, st, sz, w, pair_last=pl)]
                    for ml in (None, len(base) + 1):
                        bs = m.by_sentence(t, st, sz, w, pair_last=pl, max_lines=ml, even=False)
                        if bs is None: ck(m.by_sentence(t, st, sz, w, pair_last=pl, max_lines=ml, even=True) is None, f'{k} {st} {sz} in {w}: the even break makes a sentence-end break where there was none'); continue
                        # the even break (the lead's mail of 10:22 PM MT, Dec 1, 2026, point 6): a sentence of two lines or more, after a sentence-end break, broken evenly inside its own count of lines
                        be = m.by_sentence(t, st, sz, w, pair_last=pl, max_lines=ml, even=True); Le = [l.replace(m.NBSP, ' ') for l, _ in be['lines']]; L0 = [l.replace(m.NBSP, ' ') for l, _ in bs['lines']]
                        tage = f'even {k} {st} {sz} in {w}, pairing {pl}, max_lines {ml}'
                        ck(len(Le) == len(L0) and be['more'] == bs['more'] and be['ends'] == bs['ends'], f'{tage}: {len(Le)} lines, without it {len(L0)}')
                        ck(not any(m._over(x, w) for _, x in be['lines']), f'{tage}: a line is wider than the room')
                        ck(be['words'].replace(m.NBSP, ' ').split() == bs['words'].replace(m.NBSP, ' ').split(), f'{tage}: the words changed')
                        keep_ = m.LITTLE; m.LITTLE = frozenset()          # the same case with the line rule off: the rule adds no line that ends on a little word and parts no name
                        try: bo = m.by_sentence(t, st, sz, w, pair_last=pl, max_lines=ml, even=True)
                        finally: m.LITTLE = keep_
                        Lo = [l.replace(m.NBSP, ' ') for l, _ in bo['lines']]
                        ck(len(Lo) == len(Le), f'{tage}: the line rule changes the count of lines: {Lo} -> {Le}')
                        ck(sum(map(_lit, Le[:-1])) <= sum(map(_lit, Lo[:-1])), f'{tage}: the line rule adds a line that ends on a little word: {Lo} -> {Le}')
                        ck(_caps(Le) <= _caps(Lo), f'{tage}: the line rule parts a name: {Lo} -> {Le}')
                        if Le != Lo:
                            nturn += 1; nfree += sum(map(_lit, Lo[:-1])) - sum(map(_lit, Le[:-1]))
                            if len(shown) < 3 and k not in [x[0] for x in shown]: shown.append((k, st, sz, w, Lo, Le))
                        if Le != L0:
                            neven += 1
                            cut_ = [0]          # a run: the lines up to a line of the breaker's that ends a sentence; the same lines by number in the turned text (a turn may end one line more at a sentence end, and that is no fault)
                            for r0_ in _runs(L0): cut_.append(cut_[-1] + len(r0_))
                            raw_ = [l for l, _ in be['lines']]
                            for a_, b_, r_ in ((L0[x:y], Le[x:y], raw_[x:y]) for x, y in zip(cut_, cut_[1:])):
                                ck(_j(a_) == _j(b_), f'{tage}: a sentence end moved: {L0} -> {Le}')          # the breaker may end a line after a hyphen inside a word (`ox-` / `skull`); the even break ends a line at a blank only
                                if a_ != b_:
                                    breach_ = any(map(_lit, a_[:-1])) or any(m.parts_name(x, y) for x, y in zip(a_, a_[1:]))          # the lead's mail of 1:16 AM MT, Dec 2, 2026, point 2 (b): lines the even break does not turn are turned where a line ends on a little word or inside a name
                                    ck(breach_ or not re.search(r'[.?!]["\u201d\u2019)]?(?= )', ' '.join(a_)), f'{tage}: lines that hold two sentences were moved: {a_} -> {b_}')
                                    ck(all(i < len(a_) and a_[i] == x for i, x in enumerate(b_) if ' ' not in x), f'{tage}: one word alone on a line that the breaker does not leave alone: {a_} -> {b_}')
                                    if any(_up(x.split(' ')[-1]) and _up(y.split(' ')[0]) for x, y in zip(r_, r_[1:])):          # the lead's mail of 10:39 PM MT: only where no other way holds
                                        ncap += 1; tok = ' '.join(r_).split(' '); up = [_up(q) for q in tok]; st_ = m._style(st)
                                        ck(m._even_ways(tok, len(r_), lambda a, b: m._w(' '.join(tok[a:b]), st_, sz), lambda a, b: b - a >= 2 or m.NBSP in tok[a], w, [i > 0 and up[i - 1] and up[i] for i in range(len(tok))]) is None,
                                           f'{tage}: a line ends between two words with capitals though another way holds: {b_}')
                                    if any(map(_lit, r_[:-1])):          # the line rule: a line ends on a little word only where no other way holds
                                        nlit += 1; tok = ' '.join(r_).split(' '); up = [_up(q) for q in tok]; lw_ = [_lit(q) for q in tok]; st_ = m._style(st); split_ = any(_up(x.split(' ')[-1]) and _up(y.split(' ')[0]) for x, y in zip(r_, r_[1:]))
                                        for nm_ in ((True, False) if split_ else (True,)):          # with the capital line, and without it where a name is parted too
                                            ck(m._even_ways(tok, len(r_), lambda a, b: m._w(' '.join(tok[a:b]), st_, sz), lambda a, b: b - a >= 2 or m.NBSP in tok[a], w, [i > 0 and ((nm_ and up[i - 1] and up[i]) or lw_[i - 1]) for i in range(len(tok))]) is None,
                                               f'{tage}: a line ends on a little word though another way holds: {b_}')
                                    ck(not all(_up(q) for q in ' '.join(r_).split(' ')), f'{tage}: words all in capitals were moved: {b_}')
                                    wa = max(m.width(x, st, sz) for x in a_); wb = max(m.width(x, st, sz) for x in b_)
                                    ck(wb <= wa + 1e-6 or any(' ' not in x or x.endswith('-') for x in a_) or any(_up(x.split(' ')[-1]) and _up(y.split(' ')[0]) for x, y in zip(a_, a_[1:])) or any(map(_lit, a_[:-1])), f'{tage}: the widest line grew: {a_} {wa:.1f} -> {b_} {wb:.1f}')
                            if not pl and ml is None: cases.append(dict(key=k + ' even', text=be['words'], style=st, size=sz, width=w, lines=Le, widths=[x for _, x in be['lines']]))
                        nbs += 1; nmore += bs['more']; L = [l.replace(m.NBSP, ' ') for l, _ in bs['lines']]; tag = f'by_sentence {k} {st} {sz} in {w}, pairing {pl}, max_lines {ml}'
                        ck(len(L) == len(base) + bs['more'] and (bs['more'] == 0 or ml is not None), f'{tag}: {len(L)} lines, the breaker makes {len(base)}')
                        ck(not any(m._over(x, w) for _, x in bs['lines']), f'{tag}: a line is wider than the room')
                        parts = bs['words'].replace(m.NBSP, ' ').split('\n')
                        ck(len(parts) - 1 == bs['ends'] >= 1 and all(re.search(r'[.?!]["\u201d\u2019)]?$', p_) for p_ in parts[:-1]), f'{tag}: a forced line end does not follow a sentence end')
                        ck([q for q in bs['words'].replace(m.NBSP, ' ').split() if q not in ('\u2022', '\u00b7')] == [q for q in m._clean(t).replace(m.NBSP, ' ').split() if q not in ('\u2022', '\u00b7')], f'{tag}: the words changed')
                        if bs['more'] and not m._marked(m._clean(t)): ck(any(len(x.split(' ')) >= 2 and re.search(r'[.?!]["\u201d\u2019)]?$', x.split(' ')[-2]) and not re.search(r'[.?!]["\u201d\u2019)]?$', x.split(' ')[-1]) for x in base[:-1]), f"{tag}: a line more, but the breaker parts no sentence's first word")
                        if r is None:          # broken() with the caller's own value of the switch (the lead's mail of 11:07 PM MT, Dec 1, 2026). Until then this check read broken() with no value against the lines without the even break, and so failed wherever rules.json had the switch on
                            ck([l for l, _ in m.broken(t, st, sz, w, 'sentence', pair_last=pl, max_lines=ml, even=False)[1]] == L, f'{tag}: broken(even=False) does not give these lines')
                            be_ = m.broken(t, st, sz, w, 'sentence', pair_last=pl, max_lines=ml, even=True)          # a hyphened word of a name kept whole (the lead's mail of 3:05 AM MT, Dec 2, 2026, point 7) is broken()'s own step, after by_sentence
                            ck(be_[0].count(m.WJ) > m._clean(t).count(m.WJ) or [l for l, _ in be_[1]] == Le, f'{tag}: broken(even=True) does not give the even lines')
                        if not pl and ml is None and r is None: cases.append(dict(key=k + ' by_sentence', text=bs['words'], style=st, size=sz, width=w, lines=L, widths=[x for _, x in bs['lines']]))
                    if m.by_sentence(t, st, sz, w, pair_last=pl) is None and r is None: ck([l for l, _ in m.broken(t, st, sz, w, 'sentence', pair_last=pl, even=False)[1]] == base, f'{k} {st} {sz} in {w}: no sentence end holds, yet the lines are not the breaker\'s')
                if r is None: continue
                hit += 1; byw += r['by_width']; cases.append(dict(key=k, text=r['glued'], style=st, size=sz, width=w, lines=r['lines'], widths=r['widths'], sentence=True))
                got = [x.replace(m.NBSP, ' ') for x in m.wrap(r['glued'], st, sz, w)]
                got2 = [x.replace(m.NBSP, ' ') for x in m.wrap(r['glued'], st, sz, w, pair_last=True)]
                ck(got == r['lines'] and got2 == r['lines'], f'{k} {st} {sz} in {w}: the glued words break as {got}, said {r["lines"]}')
                ck(not m._over(max(r['widths']), w) and r['room'] <= w, f'{k} {st} {sz} in {w}: a line is wider than the room')
                tt = m._clean(t).replace(m.NBSP, ' '); drop = '\n' in r['glued']          # P2C-61 (g): a separator dot after the sentence end is not drawn at the break
                ck((' '.join(r['lines']) == tt and r['glued'].replace(m.NBSP, ' ') == tt) if not drop else (re.sub(' [\u2022\u00b7] ', ' ', tt, count=1) == ' '.join(r['lines']) == r['glued'].replace(m.NBSP, ' ').replace('\n', ' ') and re.search('[.?!] [\u2022\u00b7] ', tt)), f'{k}: the words changed')
                ck(re.search(r'[.?!]["”’)]?$', r['lines'][0]) is not None, f'{k}: the first line does not end a sentence')
                nl = len(m.wrap(t, st, sz, w)); n3 += nl > 2
                ck(nl == len(r['lines']) >= 2, f'{k} in {w}: a break offered where the breaker makes {nl} lines and the break {len(r["lines"])}')
                ck(nl == 2 or all(re.search(r'[.?!]["”’)]?$', x) for x in r['lines']), f'{k} in {w}: three lines or more and a line does not end a sentence')
                if r['by_width']: ck([x.replace(m.NBSP, ' ') for x in m.wrap(t, st, sz, r['room'])] == r['lines'], f'{k} {st} {sz}: by_width, but a box of {r["room"]} does not break there')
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
    print(f'by_sentence: a sentence-end break in {nbs} of the same cases with pairing on and off, with and without a line more; {nmore} take the line more')
    print(f'the even break: it turns the lines in {neven} of those {nbs}; the count of lines kept, no line wider than the room, no sentence end moved, no word alone on a line; a line ends between two words with capitals in {ncap} runs, each with no other way')
    print(f'the line rule (no line ends on {", ".join(sorted(m.LITTLE))}): against the even break without it, it turns the lines in {nturn} of those {nbs} and frees {nfree} lines of a little word at their end; it adds none and parts no name; in the turned runs a line still ends on a little word in {nlit}, each with no other way')
    for k_, st_, sz_, w_, a_, b_ in shown: print(f'  {k_}, {st_} {sz_} in {w_} pt: {a_} -> {b_}')
    print(f'sentence_break: {n} cases (strings of the plan with a sentence end inside, 4 sizes, rooms 150 to 600 pt); a break at a sentence end in {hit} ({n3} of them on three lines or more, one sentence to a line), '
          f'by width alone in {byw}, by the glue only in {hit - byw}; wrong {len(bad)}')
    for b in bad[:20]: print('  FAIL', b)
    print('PASS' if not bad else 'FAIL'); return 1 if bad else 0


if __name__ == '__main__': sys.exit(main())
