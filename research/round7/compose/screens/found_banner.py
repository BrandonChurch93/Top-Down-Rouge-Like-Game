"""Found weapon banner (Screen 16 of SCREENS-run.md): at the start of a level that holds a weapon to find, one
passing notice names it, with the weapon's picture on its left. It stays 4.0 s and never takes focus (rule PN).
Rulings: RULINGS-6 Part 2, rule PN and R1 to R15; RULINGS-G2 Part 2: P2-5 (the notice plate, `body` Bold, the name
in gold), P2-31 (the plate's width is a named value read off the painting), P2-57 (the break), and the block
`found_banner teach 4` (the place). Run:  python3 make.py found_banner --text-scale all

This module also holds what my three screens share until the library's notice plate is live (P2-55): notice(),
its sizes, and the break of P2-57. Every value marked STAND-IN here is the library's the day its part lands.
"""
import math
from types import SimpleNamespace as NS

from dk import art, chrome, hud, measure, strings, widgets as w
from dk.box import Box, r05
from dk.chrome import Screen
from dk.el import K, N, LayoutError, Words, _measure_style

ID = 'found_banner'
TITLE = 'Found weapon banner'
SHEETS = ['UI64', 'UI29']          # Round 6 UI64-1 moment 2 (upright phone); Round 5 UI29 moment 2 (the three wide shapes)

STAYS_S = 4.0                      # SCREENS-run.md, Screen 16: the banner stays 4.0 s
# The window rule (P2C-141 (e), P2C-151 (c)): the banner lies over the live field. It is placed from the slots (under
# the slot rows' left edge on the upright phone; from the slots' right, level with slot row 1, on the wide shapes),
# and the HUD pins the slots at the top left corner (dk/hud.py, hud.pins(S)), so the plate takes the same anchor
# and keeps its place by them in any window. The land rules' plate stands in the same place and takes the same.
def pin(S):
    """The plate's anchor: the slots' own, read from the HUD (hud.pins(S)['slots'], `top_left` today), so the plate
    follows the slots if the HUD writer moves their pin."""
    return hud.pins(S)['slots']
OVER_FIELD_NOTE = ('This layout lies over the live field (`over_field`; P2C-141 (e), P2C-151 (c)): in a real window '
                   'the notice plate hangs from the anchor of the real safe box that the slots it is placed from hang '
                   'from (`top_left`); the HUD\'s pieces carry the HUD\'s own pins.')
REF = 'out/found_banner/ref/6_UI64-1_m2_-_852x1846.webp'       # Round 6 UI64-1_m2, read from git (references/drafts/round-6/clean)

def _u(S):
    """The shape's unit as a word: px on the computer, pt elsewhere."""
    return 'px' if S.name == 'computer' else 'pt'


# One knight length (L) on the screen in the shape's unit: BALANCE-feel.md, the table "Scale (pt / L)".
L_PT = {'upright_phone': 32.1, 'sideways_phone': 32.1, 'ipad': 49.3, 'computer': 80.0}

# ------------------------------------------------------------------ the notice plate (P2-5), as my three screens use it
# The plate is the library's (w.notice: `body` Bold, cream, 6 pt over and under; two skins, P2C-4: `lesson` for a
# lesson that waits, `notice` for a notice that passes; its width S.notice_w, P2-31 and P2C-31; the break of P2-57).
# This module adds what the library does not hold: the place, the Found line's break before the name (P2C-31), a
# lesson's plate cut to its lines at its control, and the half gap a plate may take at a larger Text size.
ROLE, STYLE = 'body', 'small_bold'   # what w.notice sets a sentence in: the break is measured in the same style (P2-12)
STAND_INS = []


def _wd(S, s, role=ROLE, style=STYLE):
    """A line's width in the style it is drawn in (P2-12)."""
    return measure.width(str(s), _measure_style(style), S.drawn(role))


def notice_w(S):
    """The notice plate's width at Text size 100% (P2-31, P2C-31): the library's named value."""
    return S.notice_w


def sentences(s):
    """The string's own sentences, cut after each full stop that a space follows (P2-57: from the string, not typed)."""
    out, start = [], 0
    for i in range(len(s) - 1):
        if s[i] == '.' and s[i + 1] == ' ':
            out.append(s[start:i + 1]); start = i + 2
    out.append(s[start:])
    return [p for p in out if p]


def drawn_lines(S, c, s, *, role=ROLE, hl=None):
    """The lines the tool draws of the words `s` in the text element `c`, as the lint counts them (the same calls:
    dk.measure.broken where the element carries the tool's `"break"`, else the breaker's lines with point 41's
    pairing on a centred paragraph). -> [(line, width pt), ...]"""
    st, size, cw = _measure_style(c.get('style', STYLE)), S.drawn(role), c['box'][2]
    kw = dict(weight=c.get('weight'), tracking_em=c.get('tracking_em'))
    pair = c.get('align', 'center') == 'center'
    if c.get('break') in ('sentence', 'hl'):
        # round 4 (the text tools' pair, Dec 2, 2026): the lint's own call, with the line more a text may take up to its
        # `lines` in the height of its box (measure.line_cap) and the even break by the switch of rules.json
        cap = measure.line_cap(c.get('lines', 1), c['break'], room_h=c['box'][3], line_h=size * c.get('line_height', 1.2))
        return list(measure.broken(s, st, size, cw, c['break'], hl=hl or c.get('hl'), pair_last=pair, max_lines=cap, **kw)[1])
    return list(zip(measure.wrap(s, st, size, cw, pair_last=pair, **kw), measure.line_widths(s, st, size, cw, pair_last=pair, **kw)))


def line_plan(S, c, s, *, far=None, role=ROLE):
    far, far_hl = far if far else (None, None)
    """-> NS(n, w, how, lines, key): the lines of the element `c`, and `w`, the width its words' box needs to
    hold them (the widest line, and 2 pt the breaker keeps). far: the key's widest fill and its gold words (G2R-1;
    the Found line with the longest weapon name): the lines and the width are planned for it, the lines named are the drawn words'.
    how: 'one line', 'sentence end' (P2-57, P2C-79 (d): the tool's `"break": "sentence"`, set by the library),
    'before the name' (P2C-31: `"break": "hl"`), else "the breaker's lines"."""
    L = drawn_lines(S, c, far or s, role=role, hl=[far_hl] if far else None)
    shown = [l for l, _ in (drawn_lines(S, c, s, role=role) if far else L)]
    how = 'one line' if len(L) == 1 else {'hl': 'before the name', 'sentence': 'sentence end'}.get(c.get('break'), "the breaker's lines")
    if how == 'sentence end':
        st = _measure_style(c.get('style', STYLE))
        if not measure.sentence_break(s, st, S.drawn(role), c['box'][2], weight=c.get('weight'), tracking_em=c.get('tracking_em')):
            how = "the breaker's lines"                   # no sentence end leaves two parts of a line each
    return NS(n=len(L), w=math.ceil(max(x for _, x in L)) + 2, how=how, lines=shown, key=how in ('sentence end', 'before the name'))


def sentence_ends(lines):
    """How many of the lines but the last end at a sentence's end (P2C-167 (c): a sentence's end before a break
    inside one)."""
    return sum(1 for l in lines[:-1] if l.rstrip()[-1:] in '.?!')


def balanced(S, c, s, plan, *, far=None, role=ROLE):
    """P2C-167 (c): the lines of a caption are balanced, and a caption of whole sentences breaks at a sentence's end
    before it breaks inside one. Where a line breaks is the layout's to decide, and the layout decides it by the
    width of the words' box alone (no mark in the text; the tool's `"break"` key as the library set it). Every width
    from the narrowest that could hold the words up to the box as laid is tried with the lint's own count
    (line_plan); of those that keep the plan's number of lines the one stands whose lines end most often at a
    sentence's end, of those the one with the fewest lines that end on a little word or inside a name (the text
    tools' line rule), and of those the one whose widest line is the least. -> the plan of that width (its .box_w the
    narrowest box that gives it), or `plan` where the words stand on one line or nothing better is found."""
    if plan.n < 2: return plan
    full = math.floor(c['box'][2] + 0.01); best = None
    for W in range(max(8, int(full * 0.35)), full + 1):
        c2 = dict(c); c2['box'] = [c['box'][0], c['box'][1], W, c['box'][3]]
        p = line_plan(S, c2, s, far=far, role=role)
        if p.n != plan.n or p.w > W + 2.01: continue
        # round 4 (the line rule, the lead's mail of 2:57 AM MT, Dec 2, 2026, item 3): of the widths with as many
        # sentence ends, one whose lines do not end on a little word or inside a name stands before a narrower one
        key = (-sentence_ends(p.lines), sum(measure.little_ends(p.lines)) + sum(measure.name_ends(p.lines)), p.w)
        if best is None or key < best[0]: p.box_w = W; best = (key, p)
    return best[1] if best else plan


def lines_h(S, n):
    """The notice plate's height with n lines of words: the library's own sum (w.notice_w: the lines of `body` and
    w.NOTICE_AIR over and under)."""
    return r05(S.line_h(ROLE, n) + 2 * S.pt(w.NOTICE_AIR) + 0.249)      # the library's sum to the half point (dk/widgets.py _notice_plan)


def most_lines(S, lines=2):
    """P2-5: up to two lines. P2C-31: three at Text size 125% and 150% (the ruling names the two phones; the library
    allows the third line on every shape and says so to the lead; this module counts as the library does)."""
    return lines + 1 if S.text_scale > 1 else lines


def _takes_tight():
    import inspect
    try: return all('tight' in inspect.signature(f).parameters for f in (w.notice, w.notice_h))
    except (TypeError, ValueError): return False
TIGHT = _takes_tight()        # the library passes `tight=` through (asked of the library builder, 5:15 AM MT, Dec 2, 2026); else this module lays as the library plans


def _texts(e):
    return [c for c in e.get('children', []) if any(k in c for k in ('text', 'text_key', 'name_id'))]


def _kids(e):
    """The plate's lead and words (not the flat skin's studs)."""
    return [k for k in e.get('children', []) if ' stud ' not in str(k.get('name', ''))]


def notice(S, box, words, *, lead=None, lead_w=None, hl=(), name=None, cases=None, valign='top', give=0, hug=None,
           skin='notice', role=ROLE, balance=True, pin=None, lines=None):
    """The game's one notice plate (rule PN; P2-5, P2C-4) as my screens lay it: the library's plate in `box`, at
    the box's top, middle or foot. -> NS(els, box, plan, plans, gave, lead).
    words: one sentence, or two lessons [a, b] (the sideways first hand, P2C-2). lead: a picture (a path of dk.art)
    or an icon name before the words. hl: words drawn in gold (a weapon's name). skin: 'notice' for a notice that
    passes (the found weapon, a land's rule), 'lesson' for a lesson. The library lays the plate for the key's
    widest fill and sets the tool's `"break": "sentence"` on a sentence of two lines or more (P2-57).
    cases: the Found line's (whole line, sentence, name) for every name of the catalogue (P2C-31): the words take
    the tool's `"break": "hl"`, the sentence on its lines and the name alone on the last, planned for the longest
    name; where that asks a line more than the breaker's the plate is that line higher by the library's own sum
    (lines_h).
    hug: 'left', 'centre' or 'right' (P2C-79 (a)): the plate is as wide as its lines ask (the lead, the widest
    line and the plate's ends), never wider than `box`, and stands at that end of it. No floor.
    give: pt past the room the plate may take when its words ask it (the last thing given at a larger Text size).
    balance: the lines are balanced, a sentence's end first (P2C-167 (c); balanced()). With `hug` the plate is as
    wide as those lines ask; without it the plate stands and the words' box narrows inside it.
    pin: the anchor of the real safe box the plate hangs from in a real window (P2C-141 (e), P2C-151 (c); SCHEMA.md
    section 2.1), for a plate that lies over the live field; None for a plate that is a part of a block.
    lines: the library's `lines` (the most at 100%; one more at a larger Text size); None: the library's own two."""
    two = isinstance(words, (list, tuple)); ws = list(words) if two else [words]
    kw = dict(lead=lead, lead_w=lead_w, role=role, skin=skin)
    if lines: kw['lines'] = lines
    nm = name or f'notice {ws[0].label()}'
    far = max(cases, key=lambda x: measure.width(x[2], _measure_style(STYLE), S.drawn(role))) if cases and not two else None
    far = (far[0], far[2]) if far else None           # the widest fill and its name (the lint's --longest breaks before it)

    def lay(bx, tight=False):
        k2 = dict(kw, tight=True) if tight else kw
        e = w.notice(S, Box(bx.x, bx.y, bx.w, w.notice_h(S, words, bx.w, **k2)), words, valign='top', gold=list(hl), name=nm, **k2)
        ps = []
        for c, wd in zip(_texts(e), ws):
            if far: c['break'] = 'hl'
            ps.append(line_plan(S, c, wd.text, far=far, role=role))
        return e, ps

    e, plans = lay(box)
    # P2C-167 (c): the lines are balanced, a sentence's end first (balanced()): the lines the plate is laid for
    plan_of = lambda e_, ps: balanced(S, _texts(e_)[0], ws[0].text, ps[0], far=far, role=role) if (balance and not two) else ps[0]
    want = plan_of(e, plans); tight = False
    if TIGHT and not two:
        # Stamp 24's E (the stud a capital's height from the words) is kept by the library where it costs its own
        # count nothing. It does not see this module's breaks (the name's own line, a sentence's end): where the
        # air costs a line by them, a break at a sentence's end or (through the Found line's give-way order) the
        # picture's size, the plate is laid without it and says `STUD AIR`, as the library's own do. Nowhere else.
        cost = lambda p: (p.n, -sentence_ends(p.lines))      # the lead, 5:17 AM MT, Dec 2, 2026: a line, a sentence's end, the picture; nowhere else
        try: e_t, plans_t = lay(box, True)
        except LayoutError: e_t = None
        if e_t is not None and _texts(e_t)[0]['box'][2] > _texts(e)[0]['box'][2] + 0.01:
            want_t = plan_of(e_t, plans_t)
            if cost(want_t) < cost(want): e, plans, want, tight = e_t, plans_t, want_t, True
    if hug and not two:
        # as wide as the lines ask: the lead, the widest line and the plate's ends (the library's own, e.side); the
        # same number of lines as in the whole room, so a narrower plate never costs a line
        c = _texts(e)[0]
        ask = (c['box'][0] if lead else e.side) + want.w + e.side
        wn = r05(ask + 0.249)
        while wn < box.w - 0.49:
            b2 = Box(box.x + r05({'left': 0, 'centre': (box.w - wn) / 2, 'right': box.w - wn}[hug]), box.y, wn, box.h)
            e2, p2 = lay(b2, tight)
            if p2[0].n == want.n and p2[0].lines == want.lines:
                e, plans, box = e2, p2, b2; break
            wn += 1
    elif not two and want.lines != plans[0].lines:
        # a plate of a given width (a lesson in a room another screen keeps): the plate stands, the words' box is
        # as narrow as the balanced lines ask, in the middle of the box the library laid
        c = _texts(e)[0]; x0, _, w0, _ = c['box']
        # The box holds the widest line and the 2 pt the breaker keeps (line_plan's .w) wherever a box that wide still
        # gives these lines; else the widest box that gives them. A box cut to the line itself broke a line more in
        # the browser (MEASURED Dec 1, 2026, 4:54 PM MT render: the sideways first boss lesson at 150%, a line of
        # 382.84 pt in a box of 383 pt, drawn on three lines).
        lo = int(getattr(want, 'box_w', want.w)); took = None
        for W in list(range(max(lo, int(want.w)), math.floor(w0) + 1)) + list(range(int(want.w) - 1, lo - 1, -1)):
            c2 = dict(c); c2['box'] = [r05(x0 + (w0 - W) / 2), c['box'][1], W, c['box'][3]]
            p2 = line_plan(S, c2, ws[0].text, far=far, role=role)
            if p2.n == want.n and p2.lines == want.lines:
                c['box'] = c2['box']; plans = [p2]; took = W; break
    h = e['box'][3]; c = None
    if not two:
        c = _texts(e)[0]; p = plans[0]
        follows = c.get('valign') == 'top'                # stamp 23: the library's plate follows the lines drawn (below)
        if p.n != c.get('lines', 1):                      # the name's own line: the plate that line higher
            if p.n > c.get('lines', 1) and not follows: h = max(h, lines_h(S, p.n))
            c['lines'] = p.n
        if follows:
            # Stamp 23 (the lead, Dec 1, 2026, 9:12 PM MT (1), in dk/widgets.py: a notice that passes stands on a plate
            # as high as the lines it DRAWS). The library counts the breaker's lines of the words shown. The Found line
            # draws its name on a line of its own (`"break": "hl"`, P2C-31, P2C-79 (d)), which can be a line more than
            # the breaker's: the plate is then as high as the lines drawn here, and the words' box starts where the
            # library starts it (the drawn lines in the plate's middle) and is as high as the widest fill's lines.
            nd = len(p.lines); h = max(h, lines_h(S, nd))
            c['box'][1] = r05((h - S.line_h(role, nd)) / 2); c['box'][3] = S.line_h(role, max(c['lines'], nd))
    gave = max(0, r05(h - box.h + 0.249)) if h > box.h + 0.01 else 0
    if gave > give + 0.01:
        t = ' / '.join(x.text for x in ws)
        raise LayoutError(f'the notice "{t}" needs {h:g} pt and its room is {box.h:g} pt high on {S.name} at Text size {S.text_scale:g}')
    y = box.y if valign == 'top' else box.y1 - h if valign == 'bottom' else r05(box.cy - h / 2)
    grew = h - e['box'][3]
    e['box'][1] = y; e['box'][3] = h
    if grew > 0.01:
        for k in e['children']:
            if k is c:
                if c.get('valign') != 'top': k['box'][3] = h
            else: k['box'][1] = r05((h - k['box'][3]) / 2)
    if e.lead is not None: e.lead = Box(e.lead.x, y + r05((h - e.lead.h) / 2), e.lead.w, e.lead.h)
    b = Box(*e['box'])
    if pin: e['pin'] = pin
    return NS(els=[e], box=b, plan=plans[0] if not two else plans[-1], plans=plans, gave=gave, lead=e.lead)


def grown_w(S, width, most):
    """A plate's width at this Text size: it grows with its words (so its lines break as at 100%), up to `most`."""
    return min(most, r05(width * S.drawn(ROLE) / S.type_size(ROLE)))


def place(S, R):
    """The room of the Found banner and of a land rule (P2C-79 (a), (b)): on the upright phone from the slot rows'
    left edge, under them; on the three wide shapes from the slots' right (the left of the HUD's caption room),
    level with slot row 1. The plate hugs its lines at the room's left (notice(hug='left')). The room is the most
    a plate may take: P2-31's width (S.notice_w), never wider than the HUD's caption room (P2C-31: on the iPad the
    room rules). At a larger Text size the plate may go to its widest first: the caption room's width. The room
    ends one gap above the knight."""
    room = R['caption']
    most = min(notice_w(S), room.w)
    wd = grown_w(S, most, room.w)
    if S.is_upright: return Box(R['slots'].x, room.y, min(wd, room.x1 - R['slots'].x), room.h)
    y = R['slots'].y
    return Box(room.x, y, wd, R['rider'].y - S.gap - y)


def break_notes(scr, p, what):
    """Say on the screen where a break is the tool's key (P2-57, P2C-79 (d))."""
    if p.key and p.how == 'sentence end':
        scr.propose(f'P2-57: {what} breaks at its sentence end by the tool\'s key: "{" / ".join(p.lines)}".')
    elif p.n > 1:
        scr.propose(f'P2C-167 (c): {what} stands on {p.n} balanced lines, a sentence\'s end kept at a line\'s end where '
                    f'the breaker gives one, by the width of the words\' box: "{" / ".join(p.lines)}".')


def rooms(S, hud_state):
    """The HUD's rooms for this state (dk/HUD-STATE.md section 4)."""
    return hud.rooms(S, hud_state)


def moments():
    hud_st = {'fixture': 'first_ride', 'damage_numbers': 'off'}
    #   00:00, Level 1, 100 / 100, gold 0, kills 0, Greatsword rank 1; the level has just opened: nothing is hit yet
    return [{'id': 'found_banner', 'entry': 'Level start on a level that holds a weapon to find (Land 1 level 5)',
             'state': {'hud': hud_st, 'weapon': 'pyre_nova'},
             'note': f'One notice plate, the weapon\'s picture on its left, the name in gold; it stays {STAYS_S:g} s and '
                     'is not a control. Upright phone: under the slot rows. Other shapes: one gap right of the slot '
                     'grid, level with slot row 1.',
             'ref': REF}]


# ------------------------------------------------------------------ the screen
def build(S, m):
    st = m['state']
    scr = Screen(S, f'{TITLE}, {m["id"]}', ID)
    scr.add(chrome.hud(S, st['hud']))
    R = rooms(S, st['hud'])

    name = N(st['weapon'])
    words = K('run.found.banner', weapon=name)
    # P2C-31: the sentence on its lines, the name alone on the last, in gold: one form for every name. The sentence
    # and the name are cut from the key's own blank; every weapon name of the catalogue is tried.
    head = words.text[:len(words.text) - len(name.text)]
    if not words.text.endswith(name.text) or not head.strip():
        raise LayoutError('run.found.banner no longer ends with the weapon\'s name: the break before the name (P2C-31) needs the lead\'s word')
    cases = [(head + v, head.rstrip(), v) for v in dict.fromkeys(list(strings.values('weapon')) + [name.text])]
    box = place(S, R)
    # The give-way order (P2C-31): the plate may go to its widest (place()); then the picture gives way before a
    # line is added: two lines high (P2C-79 (c)), then the largest whole size under that which keeps the lines of
    # the one-line picture, then one line high, then not drawn. It gives way only where that saves a line, and only
    # as far as saves it: of the forms with the fewest lines the largest picture stands. The words and the gold
    # name are never given up and never made smaller.
    pic = art.path(st['weapon']); two, one = r05(S.line_h(ROLE, 2)), r05(S.line_h(ROLE))

    def tried(lead, lw):
        try: return notice(S, box, words, lead=lead, lead_w=lw, hl=[name.text], cases=cases, give=S.gap / 2, hug='left', name='found weapon banner', pin=pin(S))
        except LayoutError as err: return err

    t2, t1, t0 = tried(pic, two), tried(pic, one), tried(None, None)
    held = lambda t: not isinstance(t, LayoutError)
    keeps = lambda t: held(t) and t.plan.n <= t1.plan.n   # no line more than the one-line picture's form
    tm = None
    if held(t1) and not keeps(t2):
        lo, hi = math.floor(one), math.ceil(two)           # whole sizes between the two: lo keeps the lines, hi does not
        while hi - lo > 1:
            mid = (lo + hi) // 2; t = tried(pic, mid)
            if keeps(t): lo, tm = mid, t
            else: hi = mid
    built = []; last = None
    for nt in (t2, tm, t1, t0):
        if nt is None: continue
        if not held(nt): last = nt; continue
        said = ('not drawn' if nt.lead is None else 'whole' if nt.lead.w >= two - 0.01 else 'one line high' if nt.lead.w <= one + 0.01
                else f'{nt.lead.w:g} {_u(S)} high, under the {two:g} of two lines, the largest that keeps these lines')
        built.append((nt, said))
    if not built: raise last
    # the fewest lines; of those the largest picture (a picture gives way only where that saves a line)
    most = most_lines(S)
    ok = [x for x in built if x[0].plan.n <= most] or built
    n, said = min(ok, key=lambda x: x[0].plan.n)
    if n.plan.n > most:
        raise LayoutError(f'the Found line needs {n.plan.n} lines on {S.name} at Text size {S.text_scale:g} and may take {most}')
    scr.add(n.els)
    if said != 'whole':
        scr.propose(f'Here the weapon\'s picture is {said} (P2C-31: a picture gives way before a line is '
                    'added; it gives way only as far as that asks). The name in gold still says which weapon.')
    scr.propose(f'The Found line stands on {n.plan.n} lines: the sentence on {n.plan.n - 1}, the weapon\'s name alone '
                'on the last, in gold (P2C-31), for every weapon name of the catalogue, by the tool\'s key '
                '(`"break": "hl"`). The plate is as wide as the picture, the widest line of the longest name and its '
                f'ends ask ({n.box.w:g} {_u(S)} here; P2C-79 (a)) and stands at the left of its room.')
    if n.gave:
        scr.propose(f'At this Text size the plate takes {n.gave:g} {_u(S)} of the gap above the knight ({S.gap:g} {_u(S)} at 100%). '
                    'Why: three lines of `body` stand in no less; the type is not made smaller.')
    if S.text_scale > 1:
        scr.propose('At a larger Text size the plate may go to its widest first (P2C-31): up to the HUD\'s caption room, '
                    'before it takes a line more. On the upright phone that is 361 pt at a larger Text size and 348 pt '
                    'at 100% (P2C-143 (c), item 48).')
    for s in STAND_INS: scr.propose(s)
    if n.plan.n > 2:
        scr.propose('P2C-167 (c): the sentence\'s lines are balanced by the width of the words\' box, no mark in the '
                    f'text: "{" / ".join(n.plan.lines)}".')
    lay = scr.layout()
    lay['over_field'] = True
    lay['notes'] = [f'The banner stays {STAYS_S:g} s (SCREENS-run.md, Screen 16) and is replaced at once by a boss '
                    'warning (rule PN).', OVER_FIELD_NOTE,
                    'STAND-IN that names no kit part (none exists; a fixture, LR102): the field and its crowd are '
                    'the HUD fixture\'s, not the painting\'s.']
    return lay
