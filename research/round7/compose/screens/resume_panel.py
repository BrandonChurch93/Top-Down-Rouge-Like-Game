"""Resume Run panel (list id resume_panel; SCREENS-menus.md lines 11, 506, 525, 556; RULINGS-6 Part 3 M10 to M13,
rules FX and DR; LR305; RULINGS-5 L6; RULINGS-G2 Part 2: P2-8, `part2/prompts.md` title 12 and title 14; N15).
A panel with an X (M10: no BACK word) over Main or the returning Title: its head (the seal, RESUME RUN, the rule),
the land, the level and the saved clock of the run, the build as named tiles with the ranks in each tile's foot,
then RESUME (gold) and ABANDON (iron).
Upright phone: the land on a gold plate across, each kind two rows of three. Sideways phone, iPad, computer
(title 12): the land as a column at the left, as wide as its longest line asks where the room has it (P2C-81 (e)),
each kind one row of six at its right. Sideways phone (P2C-81 (d)): no name under a tile; a tap on a tile, or the
focus on it, shows its name in the tooltip; both kinds, the land and the buttons are in view at Text size 100%.
Project Planner's rulings of 2:57 AM MT, Dec 2, 2026 (on round 3's pictures; they go into P2C-194): the panel stands
inside the page (S.page) at every size on every shape; a tile's caption is `body` Bold, not `name` (P2C-72 (b)'s
reason: `name` is a card's name); the land's name takes the lines of its own words; the tile's name plate never
covers the letters of the panel's head.
Run:  python3 make.py resume_panel --text-scale all
"""
import math

from types import SimpleNamespace
from dk import art, chrome, measure, strings, widgets as w
from dk.box import Box, r05
from dk.chrome import Screen
from dk.el import K, N, LayoutError, el, nest
from screens import _title_parts as P

ID = 'resume_panel'
TITLE = 'Resume Run panel'
SHEETS = ['UI82', 'UI48']           # Round 6 UI82-1, UI82-2; Round 5 UI48-1 to UI48-4
BOSS_CLOCK = '07:00'                # P2C-111 (e): the boss note's fixture: Save A on Level 4, saved inside the second boss's fight
                                    # (GAME-PLAN-systems.md line 75: levels 3 to 9 at 3:30, 7:00 and 10:00; the wave clock stops at a warning)


def moments():
    A = 'Save A: Borderland Keep, Level 4, Saved time 04:30, six weapons and four relics with their ranks, two empty relic slots.'
    out = [
        {'id': 'panel', 'entry': 'Main, Save A, the Resume card tapped', 'state': {'over': 'main'},
         'note': f'{A} RESUME holds the focus where a ring is drawn.', 'ref': P.ref('UI82-1_m1_c take 2')},
        {'id': 'boss_note', 'entry': 'Main, a run saved inside a boss fight', 'state': {'over': 'main', 'boss': True},
         'note': f'The same panel with the boss note. {P.FX} (rule FX): no checked save holds a boss checkpoint; the land, '
                 'level and build are Save A\'s and the saved clock is 07:00, the second boss\'s warning (P2C-111 (e)).', 'ref': P.ref('UI82-1_m2_c take 2')},
        {'id': 'focus_resume', 'entry': 'Main, Save A, the panel opened with a controller or the keys', 'state': {'over': 'main', 'ring': True},
         'note': 'The focus ring on RESUME when the panel opens (on a touch shape, a controller used last).'},
        {'id': 'over_title', 'entry': 'The returning Title, Save A, the Resume card tapped (M11)', 'state': {'over': 'title'},
         'note': f'M11: one picture of the panel over the returning Title. {A}', 'shapes': ['upright_phone']},
        {'id': 'incompatible', 'entry': 'Main, a saved run this build cannot read (M13, exact rules H9)', 'state': {'over': 'main', 'bad': True},
         'note': f'M13: the reason on a notice plate in the land\'s place, RESUME dimmed; DISCARD RUN stands in ABANDON\'s place. {P.FX} (rule FX): no checked '
                 'save is a run this build cannot read; the panel shows no value of the run.'},
        {'id': 'discard_prompt', 'entry': 'The unreadable run\'s panel, DISCARD RUN pressed (M13)', 'state': {'over': 'main', 'bad': True, 'discard': True},
         'note': f'M13: DISCARD THIS RUN? with DISCARD (warn) and CANCEL; CANCEL holds the focus. No gold amount. {P.FX} (rule FX).'},
        {'id': 'tile_name', 'entry': 'The panel on the sideways phone, the Greatsword\'s tile tapped (P2C-81 (d))', 'state': {'over': 'main', 'tile': ['weapons', 0]},
         'note': 'PROPOSAL moment (not in the list; P2C-81 (d) rules it): on the sideways phone no name stands under a tile; a tap on a tile, or the '
                 'focus on it, shows its name in the tooltip over it. Here: Greatsword. Any tap or a move of the focus puts it away.', 'shapes': ['sideways_phone']},
    ]
    return out


# ------------------------------------------------------------------ the parts only this panel has
TRACE = []      # how each panel was laid, for the writer's count (read by no screen)
KINDS = (('weapons', 'menu.codex.section_weapons'), ('relics', 'menu.codex.section_relics'))
TILE_AIR = 0.5          # of S.pad_s: between a tile and the name under it
LAND_LINE = {'saved run line 1': 'the land\'s name', 'saved run line 2': 'the level\'s line', 'saved run line 3': 'the saved clock\'s line'}


OWN_LAND = ('P2C-194, own words (Project Planner, 2:57 AM MT, Dec 2, 2026; P2C-71\'s mark): the panel shows one saved run and is filled anew when '
            'the run changes, so its land\'s name takes the lines of its own words. The column\'s width is still cut for the longest land\'s name, '
            'and the land with the longest name is counted on each shape and Text size by the writer.')


def land_lines(S, save, on):
    """The land in `name`, the level and the saved clock in `body` Bold (G2R-13 Part 1, my points P9 and P16), each with
    the key of its value. The land's name takes the lines of its own words (OWN_LAND); the level and the saved clock
    keep the room of their key's longest value."""
    kw = dict(on=on) if on else {}
    return [(w.L(K('menu.resume.land', land=N(save['land'])), 'name', lines=2, own_words=True, note=OWN_LAND), 'menu.resume.land'),
            (w.L(K('menu.resume.level', level=save['level']), 'body', tone='bold', lines=2), 'menu.resume.level'),
            (w.L(K('menu.resume.clock', clock=save['clock']), 'body', tone='bold', lines=2), 'menu.resume.clock')]


def line_h(S, ln, key, width):
    """A land line's height at this width: the land's name by its own words, on as many lines as a name may take
    (OWN_LAND); the others by the longest value of their key where that asks more (P._line_h())."""
    if ln.own.get('own_words'):
        return w.L(P.Words('free', ln.w.text, what='the words drawn'), ln.role, tone=ln.tone, lines=ln.lines, pitch=ln.pitch).h(S, width)
    return P._line_h(S, ln, key, width)


def word_need(S, lines):
    """The least width at which no single word of these lines is wider than its room (wrapping cannot help under it)."""
    lo, hi = 0.0, float(max(ln.width(S) for ln in lines))
    if all(ln.word_fits(S, lo) for ln in lines): return lo
    while hi - lo > 0.5:
        mid = (lo + hi) / 2
        if all(ln.word_fits(S, mid) for ln in lines): hi = mid
        else: lo = mid
    return math.ceil(hi * 2) / 2


def far_lines(S):
    """The land's three lines at the longest value of each key (the longest land's name, the highest level, the
    longest clock): what the column is cut for (P2C-81 (e))."""
    return [w.L(P.Words('free', strings.longest(key), what='the longest value of ' + key), ln.role, tone=ln.tone, lines=ln.lines)
            for ln, key in land_lines(S, P.SAVE_A, None)]


def land_ask(S):
    """P2C-81 (e): the width the land's column asks: its longest line on one line at this Text size (.line), and
    the least it can be before a single word of a line is cut (.word). The widest single word is looked for in
    every land's name, not in the longest name alone (MEASURED on the computer at 100%: `Borderland` is 228.7 px
    in `name`, the widest word of `Highdawn Terrace` 205.5)."""
    far = far_lines(S)
    lands = [w.L(N(i), 'name', lines=2) for i in strings.names.of('land')]
    return SimpleNamespace(line=math.ceil(max(ln.width(S) for ln in far) * 2) / 2, word=word_need(S, far + lands))


def land_plan(S, width, save, column, col_w=None, max_h=None, bare=False):
    """The land block. Upright phone: a gold plate across (the card's face and frame), the picture at the left at
    the Resume card's painted width, the three lines at its right in the dark ink. Wide shapes (title 12, P2C-81
    (e)): a bare column `col_w` wide (as wide as its longest line asks; never under the picture's width `width`),
    the picture tile centred over three centred lines. max_h: where the block would be higher than that, the
    picture gives way in height, keeping its shape (down to the shape's S.art_min: P2C-91 (c)), before a line is
    cut. bare (the wide shapes; Project Planner's proposal of 9:31 PM MT, Dec 1: the run's facts come before the
    land's picture): the column without its picture, the three lines from its top."""
    if column:
        cw = max(width, col_w or 0)
        hs = [line_h(S, ln, key, cw) for ln, key in land_lines(S, save, None)]
        if bare: return SimpleNamespace(h=r05(sum(hs) + 0.249), hs=hs, ph=0, pw=0, w=cw, column=True)
        ph0 = ph = w.tile(S, Box(0, 0, width, width), None, tapped=False).b.h
        if max_h is not None: ph = r05(max(min(ph0, S.art_min), min(ph0, max_h - S.pad_s - sum(hs))))
        pw = width if ph >= ph0 - 0.01 else r05(width * ph / ph0)
        return SimpleNamespace(h=r05(ph + S.pad_s + sum(hs) + 0.249), hs=hs, ph=ph, pw=pw, w=cw, column=True)
    pad, side = P.card_pad(S), P.card_side(S)          # the picture: the tile at its own shape in the Resume card's painted picture box; the sides clear of the plate's rivets (stamp 24)
    t = w.tile(S, Box(0, 0, P.nv(S, 'card_pic_w'), P.nv(S, 'card_pic_h')), None, tapped=False, fit='contain')
    pw, ph = t.b.w, t.b.h
    tw = width - 2 * side - pw - S.pad
    hs = [line_h(S, ln, key, tw) for ln, key in land_lines(S, save, 'parchment')]
    return SimpleNamespace(h=r05(2 * pad + max(ph, sum(hs)) + 0.249), hs=hs, ph=ph, pw=pw, tw=tw, w=width, column=False)


def land_block(S, box, save, lp):
    what = f'saved run picture, {save["land"]}'
    if lp.column:
        pb = Box(r05(box.cx - lp.pw / 2), box.y, lp.pw, lp.ph)
        out = [w.tile(S, pb, art.path(save['land'], S=S, box=pb), tapped=False, fit='cover', valign='top', label=what)] if lp.ph else []
        y = box.y + ((lp.ph + S.pad_s) if lp.ph else 0)
        for i, ((ln, _), h) in enumerate(zip(land_lines(S, save, None), lp.hs)):
            out.append(ln.make(S, Box(box.x, y, box.w, h), align='center', name=f'saved run line {i + 1}')); y += h
        return out
    inner = P.card_inner(S, box)
    pb = Box(inner.x, r05(inner.cy - lp.ph / 2), lp.pw, lp.ph)
    kids = [w.tile(S, pb, art.path(save['land'], S=S, box=pb), tapped=False, fit='cover', valign='top', label=what)]
    y = r05(inner.cy - sum(lp.hs) / 2)
    for i, ((ln, _), h) in enumerate(zip(land_lines(S, save, 'parchment'), lp.hs)):
        kids.append(ln.make(S, Box(pb.x1 + S.pad, y, lp.tw, h), on='parchment', align='left', name=f'saved run line {i + 1}')); y += h
    w.gold_panel_check(S, box, kids, 'saved run plate')       # the library's stop line: a child's box on a rivet's box (stamp 24)
    return [el(box, 'saved run plate', role='read', part=P.CARD_PART, children=kids)]


CAPTION = dict(role='body', tone='bold')        # a tile's caption (Project Planner, 2:57 AM MT, Dec 2, 2026): `body` Bold, not `name`; two lines at the most


def name_line(item): return w.L(N(item[0] if isinstance(item, tuple) else item), CAPTION['role'], tone=CAPTION['tone'], lines=2)


def legal(S):
    """Every name a saved build may carry (PART2-CORRECTIONS-1 section C, 1 and 5: the count is over the legal
    cases, not the fixture's): the catalogue's 42 weapons with their evolved and fused forms and its 12 relics."""
    return [name_line(i) for i in strings.names.of('item')]


def named(S):
    """P2C-81 (d): on the sideways phone no name is drawn under a tile (M2 amended for this shape): a tap on a
    tile, or the focus on it, shows its name in the tooltip. The other shapes keep the names."""
    return not (S.is_phone and not S.is_upright)


def kinds_plan(S, width, save, cols, heads=True):
    """The two kinds at `width`, `cols` named tiles across: the tile S.resume_tile (P2-8, title 14), its ranks as
    pips inside its foot, its name under it in `body` Bold (CAPTION) on up to two lines broken at a space (title 12).
    .far: the legal names with a single word wider than the cell, with their measures; .ok: none.
    .tall: the legal names that ask more lines than a name may take at this cell.
    The cell's width is fixed by the count over every legal name; the names' height is what this build's ask.
    heads=False (P2C-91 (c), the sideways phone where the details do not hold their window): the two heads and
    their rules leave and the two rows stand the shape's gap apart, weapons over relics."""
    cw = math.floor((width - S.gap * (cols - 1)) / cols * 2) / 2
    rows = {k: math.ceil(len(save[k]) / cols) for k, _ in KINDS}
    if not named(S):        # P2C-81 (d): the tile alone; the head stands close over its tiles and the kinds a gap apart
        ch = S.resume_tile; air = S.pad_s * TILE_AIR
        top = (w.strip_h(S) + air) if heads else 0
        kh = {k: r05(top + rows[k] * ch + (rows[k] - 1) * S.gap) for k, _ in KINDS}
        return SimpleNamespace(cw=cw, ch=ch, nh=0, cols=cols, rows=rows, kh=kh, ok=True, far=[], tall=[], w=width, air=air, between=S.gap, heads=heads, rg=S.gap, top=top - air if heads else 0,
                               h=r05(sum(kh.values()) + S.gap * (len(KINDS) - 1)))
    every = legal(S)
    far = [(n.w.text, word_need(S, [n])) for n in every if not n.word_fits(S, cw)]
    tall = [n.w.text for n in every if n.word_fits(S, cw) and n.need(S, cw) > n.cap(S)]
    mine = [name_line(it) for k, _ in KINDS for it in save[k] if it]
    nh = max(S.line_h(CAPTION['role'], min(n.need(S, cw), n.cap(S))) for n in mine)
    ch = r05(S.resume_tile + S.pad_s * TILE_AIR + nh + 0.249)
    kh = {k: r05(w.strip_h(S) + S.pad_s + rows[k] * ch + (rows[k] - 1) * S.gap) for k, _ in KINDS}
    return SimpleNamespace(cw=cw, ch=ch, nh=nh, cols=cols, rows=rows, kh=kh, ok=not far, far=far, tall=tall, w=width, air=S.pad_s, between=S.pad, heads=True, rg=S.gap, top=w.strip_h(S),
                           h=r05(sum(kh.values()) + S.pad * (len(KINDS) - 1)))


def grown(kp, f):
    """P2C-161 (d) (2): the same plan with its gaps (under a head, between rows, between the kinds) 1 + f times as
    large, f from 0 to 1 (twice the gap at most). A cell keeps its height: its tile is the ruled size (P2-8, title
    14) and its name is words (P2C-161 (d) (3))."""
    if not f: return kp
    k = 1 + f; air, rg, between = r05(kp.air * k), r05(kp.rg * k), r05(kp.between * k)
    kh = {n: r05((kp.top + air if kp.heads else 0) + kp.rows[n] * kp.ch + (kp.rows[n] - 1) * rg) for n, _ in KINDS}
    d = dict(vars(kp)); d.update(air=air, rg=rg, between=between, kh=kh, h=r05(sum(kh.values()) + between * (len(KINDS) - 1)))
    return SimpleNamespace(**d)


def kinds(S, box, save, kp, held=None, cells=None):
    """The two kinds. held: (kind, place) of the tile that holds the focus (the sideways phone, where a tile shows
    its name on a tap or the focus: P2C-81 (d)). cells: a dict that takes the tiles' boxes by (kind, place)."""
    out = []; y = box.y; tap = not named(S)
    for k, key in KINDS:
        if kp.heads: out.append(w.section_head(S, Box(box.x, y, box.w, w.strip_h(S)), K(key), form='pill', name=f'{k} head'))
        y0 = (y + w.strip_h(S) + kp.air) if kp.heads else y
        for i, it in enumerate(save[k]):
            r, c = divmod(i, kp.cols)
            cb = Box(box.x + c * (kp.cw + S.gap), y0 + r * (kp.ch + kp.rg), kp.cw, kp.ch)
            tb = Box(r05(cb.cx - S.resume_tile / 2), cb.y, S.resume_tile, S.resume_tile)
            if it is None:
                out.append(w.slot(S, tb, empty=True, name=f'{k} slot {i + 1}, empty')); continue
            t = w.tile(S, tb, art.path(it[0], S=S, box=tb), tapped=tap, focus=bool(tap and held == (k, i)), label=f'{k} tile {i + 1}, {it[0]}')
            nest(t, w.slot_ranks(S, t.b, it[1], name=f'{k} tile {i + 1} rank'))     # P2C-57: the one drawing: five places, the held filled; inside the tile
            out.append(t)
            if cells is not None: cells[(k, i)] = t.b
            if not named(S): continue
            ln = name_line(it)
            ne = ln.make(S, Box(cb.x, tb.y1 + S.pad_s * TILE_AIR, cb.w, kp.nh), align='center', valign='top', name=f'{k} name {i + 1}')
            ne.words_h = ln.h(S, cb.w)           # what its own words take from the box's top (the box is as high as the longest name of the build)
            out.append(ne)
        y += kp.kh[k] + kp.between
    return out


def cell_need(S):
    """The width a tile's cell asks: its tile; where a name stands under it, the widest single word of any legal
    name where that is more."""
    return max(S.resume_tile, word_need(S, legal(S))) if named(S) else S.resume_tile


def details(S, room, save, least=0, max_h=None, held=None, bare=False):
    """The detail area in a room `room` wide: .w the width it asks (never under `least`), .h its height,
    .make(box) its elements. Wide shapes (title 12, P2C-81 (e)): the land's column at the left, as wide as its
    longest line asks at this Text size, each kind one row of six at its right. Where the tiles carry names and
    six stand across, the panel is as wide as the page and the six cells share what the land's column leaves
    (Project Planner, 2:57 AM MT, Dec 2, 2026); else the details are as wide as their cells ask. Where
    six do not hold in the room the land's column gives way first: its picture down to its least width, then its
    lines break between words (never inside one). At Text size 100% the ruled arrangement stands: a legal word
    still wider than its cell is reported with its measure (title 12), never cut. At a larger Text size the
    columns give one up (as T1 (2) of the grids). The columns are fixed per shape and Text size by the count over
    every legal name, never by the build shown. .far: the legal words wider than a cell; .tall: the legal names
    over their lines. max_h: the height the details have in view (their window), where the build knows it: the
    land's picture gives way in height before the block passes it (P2C-81 (e)); on the sideways phone, where
    the two kinds still do not hold it, their heads leave (P2C-91 (c)): .heads False. Unknown: the land's
    block is never higher than the kinds. held: the tile in focus (kinds()). bare: the land's column without its
    picture (land_plan()); the column and the cells keep their widths."""
    D = SimpleNamespace(column=not S.is_upright, far=[], tall=[], cells={}); cell = cell_need(S); D.cell = cell
    first = 6 if D.column else 3
    if D.column:
        la = land_ask(S); big, small = P.nv(S, 'resume_land_w'), P.nv(S, 'resume_land_pic_min')
        least_w = max(small, la.word)                        # the picture at its least, no word of a line cut
        for cols in (6, 3, 2, 1):
            rest = math.floor((room - S.pad - cols * cell - (cols - 1) * S.gap) * 2) / 2      # what the cells leave the land's column
            if rest >= least_w - 0.01: break
        if cols != first and S.text_scale == 1.0:            # 100%: six across at what the room gives, the land's column at its least
            cols, rest = first, least_w
        lw = max(least_w, min(max(big, la.line), rest))      # as wide as its longest line asks, where the room has it
        pic = big if lw >= big - 0.01 else small
        ask = lw + S.pad + cols * cell + (cols - 1) * S.gap
        if cols == first and rest < least_w - 0.01: ask = room
        # six named tiles across: the panel is as wide as the page (P2C-111 (d)), the land's column as wide as its
        # longest line asks and the six tile columns share the rest (Project Planner, 2:57 AM MT, Dec 2, 2026)
        if cols == first and named(S): ask = room
        D.w = min(room, max(ask, least)); D.pic = pic
        kp = kinds_plan(S, D.w - lw - S.pad, save, cols)
        if max_h is not None and not named(S) and kp.h > max_h + 0.01:
            kp = kinds_plan(S, D.w - lw - S.pad, save, cols, heads=False)
        # where the heads have left, the first row keeps the shape's gap over it: a tile is a touch target on this shape and
        # stood 6 pt under the Close X's touch space without it (MISS in the tool, 6:47 AM MT, Dec 1; 8 asked)
        D.top = 0 if kp.heads else S.gap
        lp = land_plan(S, pic, save, True, col_w=lw, max_h=max(kp.h + D.top, max_h or 0), bare=bare)
        body = max(lp.h, kp.h + D.top)
    else:
        D.w = room
        for cols in (3, 2, 1):
            kp = kinds_plan(S, room, save, cols)
            if kp.ok or (cols == first and S.text_scale == 1.0): break
        lp = land_plan(S, room, save, False)
        body = lp.h + S.pad + kp.h
    D.far, D.tall = kp.far, kp.tall; D.heads = kp.heads
    D.lp = lp

    def set(f=0):
        """The gaps of the list 1 + f times as large (P2C-161 (d) (2)): .kp, .lg (the land's block to the kinds on
        the upright phone), .h."""
        D.f = f; D.kp = grown(kp, f); D.lg = r05(S.pad * (1 + f))
        D.h = r05((max(lp.h, D.kp.h + D.top) if D.column else lp.h + D.lg + D.kp.h) + 0.249)
    set(0)

    def make(box):
        out = []; q = D.kp
        if D.column:
            out += land_block(S, Box(box.x, box.y, lp.w, lp.h), save, lp)
            ky = box.y + max(D.top, r05((D.h - q.h) / 2) if D.top else 0)      # without their heads the rows stand centred beside the land's column
            out += kinds(S, Box(box.x + lp.w + S.pad, ky, q.w, q.h), save, q, held, D.cells)
        else:
            out += land_block(S, Box(box.x, box.y, box.w, lp.h), save, lp)
            out += kinds(S, Box(box.x, box.y + lp.h + D.lg, box.w, q.h), save, q, held, D.cells)
        return out
    D.make = make; D.set = set
    return D


def boxes_named(els, name):
    """The boxes on the page of the elements with this name, among `els` and their children."""
    out = []
    def walk(e, ox=0.0, oy=0.0):
        if isinstance(e, (list, tuple)):
            for x in e: walk(x, ox, oy)
            return
        b = e.get('box') or [0, 0, 0, 0]
        if e.get('name') == name: out.append([ox + b[0], oy + b[1], b[2], b[3]])
        for c in e.get('children') or []: walk(c, ox + b[0], oy + b[1])
    walk(els)
    return out


EDGE_GIVE = 6        # P2C-186 (b), with P2C-183 (b): where this much or less of a line of words is lacking at rest, the window's edge gives it from the gap beside it


def rest_faults(els, foot):
    """P2C-147 (j) as completed by P2C-161 (d) and P2C-186 (b): what is not right at a list's rest, where its window's
    foot stands `foot` pt under its top (els: the list's elements in its own space from 0, the list at its top).
    `foot` is the window's settled height, read from the window (w.Scroll.settle(), stamp 23): the sliver rule of
    P2C-193 (aa) is the floor for every line; whole or not at all stays for a head and for a line of words on no
    plate (Project Planner's mail of 12:52 AM MT, Dec 2, 2026, S1).
    - A tile, a slot or a plate that the foot cuts shows a third of its height or more, or nothing (P2C-147 (j)); it
      is left as it falls: its cut plate is the cue that the list goes on.
    - A head or a line of words that is no row shows whole or not at all. A name counts by its own words, not by its
      box, which is as high as the build's longest name.
    - A head never stands alone: it shows with a third or more of the first tile of its group, or it does not show.
    Each fault: (what is asked, pt, name, pt shown, its height). Asked 'give': `pt` of a line of words are lacking,
    EDGE_GIVE or less; 'out': nothing of it may show, and `pt` is its top."""
    flat = []; out = []
    def spread(es):
        for e in es: spread(e) if isinstance(e, (list, tuple)) else flat.append(e)
    spread(els)
    def kind(e):
        n = e.get('name', '')
        if n.endswith(' head') or n.endswith(' head rule'): return 'head'
        if any(k in e for k in ('text_key', 'name_id', 'text')) and 'part' not in e: return 'words'
        return 'plate'
    for e in flat:
        x, y, bw, bh = e['box']; k = kind(e)
        if k == 'plate':
            if y < foot - 0.01 and y + bh > foot + 0.01 and foot - y < P.CUT_SHARE * bh - 0.01:
                out.append(('out', y, e.get('name', ''), r05(foot - y), bh))
            continue
        h = getattr(e, 'words_h', None) or bh
        if y < foot - 0.01 and y + h > foot + 0.01:
            lack = y + h - foot
            out.append(('give' if lack <= EDGE_GIVE + 0.01 else 'out', lack if lack <= EDGE_GIVE + 0.01 else y, e.get('name', ''), r05(foot - y), h))
    for e in flat:                               # a head in view, whole or in part, and the first tile of its group
        n = e.get('name', '')
        if not n.endswith(' head') or e['box'][1] >= foot - 0.01: continue
        k = n[:-len(' head')]
        first = [f for f in flat if f.get('name', '').startswith((f'tile {k} tile 1', f'{k} slot 1,'))]
        if not first: continue
        fy, fh = first[0]['box'][1], first[0]['box'][3]
        if foot - fy < P.CUT_SHARE * fh - 0.01:
            out.append(('out', e['box'][1], f'{n}, alone at the foot', r05(max(0, foot - fy)), fh))
    return out


def end_tail(els, window):
    """The list's end (the lead's ruling of 7:45 PM MT, Dec 1, for P2C-193, one ruling for every window that scrolls,
    with his mail of 8:36 PM MT for P2C-193 (e)): the end stop, where the player's drag leaves the list, is a place of
    rest, and the window's top cuts through no letters there (P2C-186 (b)). Where it would, the content ends with a
    tail of bare ground under the last row: the least that sets the top's cut between two rows or in a plate's
    padding, less than the height of the thing cut; it shows at the end stop only. No tail is owed where the top
    would cut a picture or an icon alone. els: the list's elements in its own space from 0; window: its height in
    view. Gives (the tail in pt, the name of the first thing whose letters the top would cut and how far in, or None).
    A name counts by its own words, as in rest_faults()."""
    leaves = []; feet = [0]
    def spread(es, ox=0, oy=0):
        for e in es:
            if isinstance(e, (list, tuple)): spread(e, ox, oy); continue
            if 'box' not in e: continue
            x, y, bw, bh = e['box']; kids = e.get('children') or []; feet.append(oy + y + bh)
            if kids: spread(kids, ox + x, oy + y)
            elif 'fill' not in e:
                n = e.get('name', ''); words = any(k in e for k in ('text_key', 'name_id', 'text'))
                leaves.append((oy + y, (getattr(e, 'words_h', None) or bh) if words else bh, words, n))
    spread(els)
    most = max(feet) - window                                   # the list's whole height less its window: the end stop
    if most <= 0.05: return 0, None
    def cut(o, letters): return [(n, r05(o - y), h) for y, h, wd, n in leaves if (wd or not letters) and y < o - 0.01 and y + h > o + 0.01]
    first = cut(most, True)
    if not first: return 0, None
    reach = max(h - d for _, d, h in first)                     # to the foot of the tallest line the top would cut
    for clean in (False, True):                                 # between two rows or in a plate's padding; else clear of letters
        for i in range(1, int(reach * 2) + 1):
            if not cut(most + i / 2, clean): return i / 2, first[0]
    return 0, first[0]


def rest_at(els, foot):
    """The list's rest under rest_faults(): (give, up, the first fault). give: the pt the window's foot stands lower,
    taken from the gap under the window, so that a line of words lacking EDGE_GIVE or less is whole; up: where no
    such give makes the rest right, how far the foot would move up to show nothing of the highest thing at fault."""
    fs = rest_faults(els, foot)
    if not fs: return 0, 0, None
    if all(f[0] == 'give' for f in fs):
        g = math.ceil(max(f[1] for f in fs) * 2 - 0.01) / 2
        if g <= EDGE_GIVE + 0.01 and not rest_faults(els, foot + g): return g, 0, fs[0]
    tops = [f[1] if f[0] == 'out' else foot - f[3] for f in fs]
    return 0, math.ceil((foot - min(tops)) * 2 - 0.01) / 2, min(fs, key=lambda f: (f[1] if f[0] == 'out' else foot - f[3]))


# ------------------------------------------------------------------ the view
def build(S, m):
    st = m['state']
    if st.get('ring') and S.is_touch: S = S.using(device='pad')
    scr = Screen(S, f'{TITLE}, {m["id"]}', ID)
    bad = bool(st.get('bad')); boss = bool(st.get('boss')); asks = bool(st.get('discard'))
    save = dict(P.SAVE_A, clock=BOSS_CLOCK) if boss else P.SAVE_A
    shown = tuple(st['tile']) if st.get('tile') else None             # P2C-81 (d): the tile whose name the tooltip shows
    held = st.get('focus', 'tile' if shown else 'discard' if bad else 'resume')            # None: no ring (a prompt lies over the panel)
    ring = lambda what: bool(S.shows_focus and held == what and not asks)
    on_tile = shown if ring('tile') else None

    # 1. The screen under the panel, built whole by its own module (M11): Main with Save A, or the returning Title.
    if st['over'] == 'title': par = chrome.parent(S, 'title', 'returning_resume', state={'focus': None})
    else: par = chrome.parent(S, 'main_menu', 'saved_unreadable' if bad else 'saved', state={'focus': None})      # N15 (5)
    scr.add(par)

    # 2. The panel's width: the upright phone's panel is the library's; on the wide shapes it is as wide as six
    #    named tiles ask, up to the page (title 12 said up to the design box; Project Planner, 2:57 AM MT, Dec 2: the
    #    panel stands inside S.page at every size on every shape; on the phones the page is the design box). The
    #    library centres the panel in the design box, and the page is centred in it, so a panel no wider and no
    #    higher than the page lies inside it. Its head is the one head part (point 20).
    small = S.name == 'sideways_phone'
    title = K('menu.resume.title')
    least = min(S.page.w, chrome.panel_width(S, title, small=small)) - 2 * S.panel_in        # what the head's word asks
    full = S.page.w - 2 * S.panel_in
    first = (K('menu.resume.resume'), 'main', {'state': 'disabled' if bad else None, 'focus': ring('resume')})
    other = ((K('menu.resume.discard'), 'second', {'focus': ring('discard')}) if bad else
             (K('menu.resume.abandon'), 'second', {'focus': ring('abandon')}))
    pair = [(other[0], 'second'), (first[0], 'main')]
    row_h = max(S.main_h, S.second_h); stack_h = S.main_h + S.gap + S.second_h
    NOTE = dict(lines=4, lead='warning')

    # 3. The actions and what stays in view. RULINGS-5 L6: in a row the main action is at the right; in a stack it
    #    is on top. The boss note (LR305) and the reason of a run this build cannot read (M13) are notice plates
    #    (P2-5) across the panel over the buttons, and do not scroll.
    def lay(iw, dh):
        L = SimpleNamespace(iw=iw)           # the head keeps the Close X's room by the library (seventh stamp, 5:50 AM MT, Dec 1)
        L.HP = w.head_h(S, w.panel_head_w(S, iw + 2 * S.panel_in), title, small=small, close_x=True)
        L.head = max(L.HP.h + S.pad_s, S.panel_in) + S.panel_in          # the head and the panel's foot padding, as the library's prompt counts them
        L.room = S.page.h - L.HP.over - L.head                           # the most the inside can be: the panel with its seal's rise inside the page
        L.aw = math.floor(iw if S.is_phone else min(iw, 2 * S.main_max_w + S.gap))       # the pair of buttons on the wide panels
        L.side = w.buttons_step(S, [(L.aw, pair)]) != 'stack'
        L.note_h = (w.notice_h(S, K('menu.resume.boss_note'), iw, **NOTE) if boss else
                    w.notice_h(S, K('menu.resume.incompatible'), iw, **NOTE) if bad else 0)
        keep = lambda ah: ah + ((S.pad + L.note_h) if L.note_h else 0)
        need = lambda ah: keep(ah) + ((S.pad + dh) if dh else 0)
        L.stacked = (not L.side) or (S.is_upright and need(stack_h) <= L.room + 0.01)
        L.ah = stack_h if L.stacked else row_h
        L.scrolls = need(L.ah) > L.room + 0.01
        L.inside = min(L.room, need(L.ah))
        L.window = L.room - keep(L.ah) - S.pad                           # the height the details have in view at the most
        return L

    def settle(bare=False):
        """Points 4 and 4b, with the land's picture or (bare) without it: the details, the panel, the list's rest."""
        # 4. The details: all in view where the panel holds them; else the upright stack of buttons becomes a row; else
        #    the details scroll and the buttons do not (SCREENS-menus.md line 506). A list that scrolls keeps its
        #    bar's room, so the panel is planned again for the narrower list.
        if bad: D = None; L = lay(least, 0)
        else:
            D = details(S, full, save, least, held=on_tile, bare=bare); L = lay(D.w, D.h)
            if L.scrolls:          # P2C-91 (c): before anything scrolls the land's picture gives way, then the kinds' heads leave
                D = details(S, full, save, least, max_h=L.window, held=on_tile, bare=bare); L = lay(D.w, D.h)
            if L.scrolls:
                bar = full - w.Scroll(S, Box(0, 0, full, S.row_min * 2)).content.w
                D = details(S, full - bar, save, max(0, least - bar), max_h=L.window, held=on_tile, bare=bare); L = lay(D.w + bar, D.h); L.scrolls = True
                L.inside = L.room
        pw = L.iw + 2 * S.panel_in

        def frame(up=0):
            """The panel, the buttons' box, the details' box and the note's, with the window's foot `up` pt higher."""
            mo = chrome.modal(S, pw, r05(L.head + L.inside + 0.249) - up, head=title, small=small)
            inner = Box(mo.inner.x, mo.inner.y, mo.inner.w, mo.b.y1 - S.panel_in - mo.inner.y)
            ab, db = inner.cut_bottom(L.ah, S.pad); nb = None
            if L.note_h: nb, db = (db.cut_bottom(L.note_h, S.pad) if not bad else (db.top(L.note_h), None))
            return mo, ab, db, nb

        # 4b. The window's foot at rest (the list's top). The window fixes its own foot first: no line of words shows as
        #     a sliver (w.Scroll.settle(), stamp 23; P2C-193 (aa), the floor for every line; the window's height is read
        #     from the window, lst.window). In that height the module keeps P2C-147 (j) as completed by P2C-161 (d) and
        #     P2C-186 (b), which stays for a head and for a line of words on no plate (Project Planner, 12:52 AM MT,
        #     Dec 2, S1): a tile or a plate that the foot cuts shows a third of its height or more, or nothing; a head or
        #     a line of words shows whole or not at all; a head never stands alone at the foot (rest_faults()). What is
        #     done, in this order. Where EDGE_GIVE pt or less of a line of words are lacking, the window's foot stands
        #     that much lower, from the gap under the window. Else the list's gaps grow, all by one share, up to twice
        #     (P2C-161 (d) (2); a cell is not lowered: it is the ruled tile and its name's words, (3)), by the least
        #     share at which the rest is right. Only where no share does it the window's foot moves up to the top of
        #     the thing at fault by what is left, and the panel is that much lower. Then the window is asked once more:
        #     where its foot still rises the sliver rule governs, and where the rest is then not right the layout says
        #     so (`NOT BOTH`, P2C-193 (ab) (4)). The buttons, the note and the head keep their sizes. A moment that
        #     scrolls to a tile keeps the same window.
        mo, ab, db, nb = frame(); cut = None; foot_up = 0; grew = 0; give = 0; rise = 0; both = True; wh = db and db.h
        def els(): return D.make(Box(0, 0, D.w, D.h))
        def window(box):
            q = w.Scroll(S, box, name='saved run details')
            for e in els(): q.add(e)
            q.settle(); return q
        if L.scrolls and not bad:
            tries = []
            for i in range(0, 21):
                D.set(i / 20); g, up, f = rest_at(els(), window(db).window.h)
                if i == 0: cut = f and (f[2], f[3], f[4])
                tries.append((up, i / 20))
                if not up: break
            D.set(min(tries)[1]); grew = D.f
            for _ in range(6):                       # a lower foot may cut another thing: look again
                q = window(db); give, up, f = rest_at(els(), q.window.h)
                if not up: break
                foot_up = r05(foot_up + up + q.rise); mo, ab, db, nb = frame(foot_up)
            if give: db = Box(db.x, db.y, db.w, db.h + give)         # the gap under the window (S.pad) gives it
            q = window(db); rise = q.rise; wh = q.window.h
            if rise: both = not rest_faults(els(), wh)
        tail, tail_of = end_tail(els(), wh) if L.scrolls and not bad else (0, None)
        return SimpleNamespace(D=D, L=L, pw=pw, mo=mo, ab=ab, db=db, nb=nb, cut=cut, foot_up=foot_up, grew=grew, give=give, rise=rise, both=both, wh=wh, tail=tail, tail_of=tail_of)

    def land_under(Z):
        """The land's lines that are not whole in view at the list's rest: (name, its room's foot in the list, the window).
        A line counts by its room, which is cut for the longest value of its key."""
        if bad or not Z.L.scrolls: return []
        out = []
        def spread(es, oy=0):
            for e in es:
                if isinstance(e, (list, tuple)): spread(e, oy); continue
                if 'box' not in e: continue
                y1 = oy + e['box'][1] + e['box'][3]
                if str(e.get('name', '')).startswith('saved run line') and y1 > Z.wh + 0.01: out.append((e['name'], r05(y1), Z.wh))
                spread(e.get('children') or [], oy + e['box'][1])
        spread(Z.D.make(Box(0, 0, Z.D.w, Z.D.h)))
        return out

    # 4c. Project Planner's proposal of 9:31 PM MT, Dec 1: the run's facts come before the land's picture. Where the
    #     details scroll on a wide shape and the land's picture alone keeps a line of the land, the level or the saved
    #     clock out of view at rest, the picture is not drawn and the three lines stand whole. Where they would not
    #     stand whole without it either, the picture stays.
    Z = settle(); under = land_under(Z); bare = False
    if under and Z.D.column:
        Y = settle(bare=True)
        if not land_under(Y): Z = Y; bare = True
    D, L, pw, mo, ab, db, nb = Z.D, Z.L, Z.pw, Z.mo, Z.ab, Z.db, Z.nb
    cut, foot_up, grew, give, rise, both, tail, tail_of = Z.cut, Z.foot_up, Z.grew, Z.give, Z.rise, Z.both, Z.tail, Z.tail_of
    scr.add(mo)
    if nb is not None:
        scr.add(w.notice(S, nb, K('menu.resume.incompatible' if bad else 'menu.resume.boss_note'), name='reason plate' if bad else 'boss note', **NOTE))
    stacked, aw = L.stacked, L.aw
    TRACE.append((m['id'], S.name, S.text_scale, dict(panel=(pw, mo.b.h), cut=cut, foot_up=foot_up, grew=grew, give=give, rise=rise, both=both, tail=tail, tail_of=tail_of, bare=bare, under=under, stacked=stacked, scrolls=L.scrolls, details=D and (D.w, D.h), window=Z.wh,
                                                       cols=D and D.kp.cols, cell=D and D.kp.cw, far=D and D.far, tall=D and D.tall, pic=D and getattr(D.lp, 'pw', None), ph=D and getattr(D.lp, 'ph', None), heads=D and D.heads, land_w=D and D.lp.w, note=L.note_h)))

    tile_at = None
    if bad: pass
    elif not L.scrolls:
        scr.add(*D.make(Box(r05(db.cx - D.w / 2), db.y, D.w, D.h)))
        tile_at = D.cells.get(shown)
    else:
        lst = w.Scroll(S, db, name='saved run details')
        if D.w > lst.content.w + 0.01: raise LayoutError(f'the details are {D.w:g} pt wide; the list gives {lst.content.w:g}')
        for e in D.make(Box(0, 0, D.w, D.h)): lst.add(e)
        lst.settle()                                              # the window's own foot (the sliver rule), before the tail
        if tail: lst.tail(tail)                                   # the content ends with its tail; it shows at the end stop only
        if shown in D.cells:
            lst.reveal(D.cells[shown]); b = D.cells[shown]
            tile_at = Box(db.x + lst.ring + b.x, db.y + lst.ring + b.y - lst.offset, b.w, b.h)
        scr.add(lst)
        scr.propose('On this shape and Text size the details scroll inside the panel and RESUME and ABANDON stay in view'
                    + (', with the boss note over them' if boss else '') + '. Why: the plan lets long detail scroll '
                    '(SCREENS-menus.md line 506); a name is never cut or set smaller, and the buttons must not leave '
                    'the thumb.')
        if cut:
            scr.propose(f'P2C-147 (j) with P2C-161 (d) and P2C-186 (b): at rest the window\'s foot would not stand right at `{cut[0]}` '
                        f'(it showed {cut[1]:g} of {cut[2]:g} pt): a tile shows a third or more, or nothing; a head or a line of words shows whole or not at all; '
                        'a head never stands alone at the foot. A cell is not lowered (its tile is the ruled size and its name is words), so '
                        + (f'the list\'s gaps stand {1 + grew:g} times as large' if grew else 'the gaps stay')
                        + (f', the window\'s foot stands {give:g} pt lower, from the gap under it' if give else '')
                        + (f' and the window\'s foot stands {foot_up:g} pt higher, the panel that much lower' if foot_up else ' and the panel keeps its size')
                        + '. The scroll bar says the list goes on.')
        if not both:
            scr.propose('NOT BOTH (P2C-193 (ab) (4)): the window\'s own foot rose after the module\'s count and the rest is then not right at this window\'s foot, '
                        'so the sliver rule governs: no line of words is cut under half its capitals; a head or a line may then show in part and the thing cut may show under a third.')

    # 5. The buttons.
    if stacked:
        scr.add(w.button(S, ab.top(S.main_h), first[0], 'main', **first[2]))
        scr.add(w.button(S, ab.bottom(S.second_h), other[0], 'second', **other[2]))
    else:
        bb = ab.centre(w=aw)
        ws = w.buttons_widths(S, aw, pair)
        l = Box(bb.x, bb.y, ws[0], bb.h); r = Box(l.x1 + S.gap, bb.y, ws[1], bb.h)
        scr.add(w.button(S, l.centre(h=row_h), other[0], 'second', **other[2]))       # point 16: a pair side by side has one height
        scr.add(w.button(S, r.centre(h=row_h), first[0], 'main', **first[2]))

    # 5b. P2C-81 (d): the name of the tile that was tapped or holds the focus, in the tooltip part, laid over what
    #     stands above the tile; it keeps no room of its own. Project Planner, 2:57 AM MT, Dec 2 (round 3's 1): the
    #     plate never covers the letters of the panel's head. Where it would above its tile it flips under the tile
    #     (the library's avoid= on the head's word) and lies on the tile beneath, as a name plate may.
    if tile_at is not None and not named(S):
        it = save[shown[0]][shown[1]]
        head_word = [Box(*b) for b in boxes_named(mo, 'panel head word')]
        tip = w.tooltip(S, tile_at, N(it[0]), side='above', avoid=head_word, name=f'tile name, {it[0]}')
        if getattr(tip, 'side', 'above') != 'above':
            scr.propose(f'The name plate of this tile stands {tip.side} its tile here. Why: above the tile it would cover letters of the '
                        'panel\'s head RESUME RUN (Project Planner, 2:57 AM MT, Dec 2, 2026: the name plate never covers the head\'s letters; '
                        'it flips under its tile and lies on the tile beneath, as a name plate may).')
        scr.add(tip)

    # 6. M13: the prompt that DISCARD RUN opens, over the panel.
    if asks:
        scr.add(chrome.prompt(S, K('menu.resume.discard_title'), K('menu.resume.discard_body'), K('menu.resume.discard_btn'),
                              K('menu.common.cancel'), kind='warn', focus='cancel', width='plain',
                              under=list(scr.elements), opener='DISCARD RUN'))      # S7, S8: the library's; stamp 23: seal on seal, the opener's words

    # ---- what is proposed
    if not bad:
        if D.far:
            scr.propose(f'Counted over the {len(legal(S))} names a saved build may carry (not drawn here: Save A carries none '
                        'of them): a single word is wider than its cell at the panel\'s full width, ' + str(D.kp.cols) + ' across: '
                        + ', '.join(f'{t} ({wd:g} pt)' for t, wd in D.far) + f'; the cell is {D.kp.cw:g} pt. It is not cut, '
                        'shrunk or hyphenated (title 12): reported to the lead.')
        if D.tall:
            scr.propose(f'Counted over the same names: at a cell of {D.kp.cw:g} pt these ask one line more than a name may '
                        'take here: ' + ', '.join(D.tall) + '. Reported to the lead; the rows are as high as this build\'s names ask.')
        cols0 = 6 if D.column else 3
        if D.kp.cols != cols0:
            scr.propose(f'Each kind stands {D.kp.cols} across here, not {cols0}. Why: `name` grows with the Text size and a '
                        f'single word of a name does not hold in a cell at {cols0} across; the columns give one up, as the '
                        'grids do, and no name is cut or set smaller.')
        if S.is_upright and not stacked:
            scr.propose('On the upright phone RESUME and ABANDON stand side by side here, ABANDON left and RESUME right. '
                        'Why: the panel has not the height for the stack and the details; RULINGS-5 L6 puts the main '
                        'action at the right of a row.')
        if D.column:
            scr.propose('On the wide shapes ABANDON is at the left and RESUME (gold) at the right, a centred pair under '
                        'the details. Why: RULINGS-5 L6 puts the main action at the right of a row on every shape (Round '
                        '6 UI82-2 drew RESUME at the left).')
            la = land_ask(S)
            scr.propose(f'The land\'s column is {D.lp.w:g} pt wide here (P2C-81 (e)): its longest line on one line asks {la.line:g} '
                        f'(the longest land\'s name, Highdawn Terrace, in `name`), and the six cells leave it '
                        + ('that.' if D.lp.w >= la.line - 0.01 else 'less, so a line breaks between two words; no word is cut.')
                        + (' Its picture is not drawn here (the next line).' if bare else
                           f' Its picture is {D.lp.pw:g} pt wide and {D.lp.ph:g} high (the library\'s named values resume_land_w '
                           f'{P.nv(S, "resume_land_w"):g} and resume_land_pic_min {P.nv(S, "resume_land_pic_min"):g}; the sideways figure is read off '
                           'UI82-2_m1, the iPad\'s and the computer\'s are grown as the tile grows: no reference shows them).'))
            if bare:
                scr.propose('PROPOSAL of Project Planner (his mail of 9:31 PM MT, Dec 1, 2026): the run\'s facts come before the land\'s '
                            f'picture. With the picture the window at rest, {under[0][2]:g} pt high, did not show '
                            + ' and '.join(f'{LAND_LINE.get(n, n)} whole (its foot at {y:g} pt)' for n, y, _ in under)
                            + '. The picture alone kept it out of view, so the picture is not drawn and the land, the level and the saved '
                            f'clock stand whole at the top of their column in a window of {db.h:g} pt.')
        if not named(S) and not D.heads:
            scr.propose('P2C-91 (c), as ruled: the details did not hold their window here, so the land\'s picture gave way '
                        + ('(and is not drawn here: the line above)' if bare else f'(now {D.lp.pw:g} by {D.lp.ph:g})')
                        + ', and the Weapons and Relics heads and their rules left: the two rows '
                        f'stand {D.kp.between:g} pt apart, weapons over relics, as on Main\'s Resume card. No name stands under a '
                        'tile on the sideways phone (P2C-81 (d)); a tap or the focus shows it in the tooltip.'
                        + (' The details still scroll.' if L.scrolls else ' Nothing scrolls.'))
        elif not named(S):
            scr.propose('P2C-81 (d), as ruled: on the sideways phone no name stands under a tile; a tap on a tile, or the focus on '
                        'it, shows its name in the tooltip (moment tile_name). The Weapons and Relics heads stand '
                        f'{D.kp.air:g} pt over their tiles and the kinds {D.kp.between:g} apart. Why: MEASURED, with 8 pt under each head and the '
                        f'tile\'s square of {S.resume_tile:g} the two kinds are 196 pt in a window of 191.5; this way they are {D.kp.h:g}.')
        scr.propose('The words Weapons and Relics over the two kinds use the Codex\'s keys (menu.codex.section_weapons, '
                    'menu.codex.section_relics). Why: Round 6 drew the two words and the text file has no key of the '
                    'Resume panel\'s own for them; the text tools builder is told.')
    else:
        scr.propose('The panel of a run this build cannot read shows no land, level, clock or build: the reason on a '
                    'notice plate in the land\'s place, RESUME dimmed, DISCARD RUN. Why: the build cannot read them, and '
                    'exact rules H9 allow no invented run value.')
        scr.propose('The focus opens on DISCARD RUN, the first control that is open. Why: RESUME is dimmed; the prompt '
                    'DISCARD RUN opens starts on CANCEL, so one press cannot lose the run.')
    lay = scr.layout()
    if boss:
        lay['notes'] = [f'{P.FX} (rule FX): no checked save holds a boss checkpoint. The land, the level and the build are '
                        'Save A\'s; the saved clock is 07:00, the second boss\'s warning on Level 4 (P2C-111 (e)).']
    if bad:
        lay['notes'] = [f'{P.FX} (rule FX): no checked save is a run this build cannot read. The panel shows no value of '
                        'the run; the Main under it is Save A\'s, and what its Resume card shows for such a run is not modelled.']
    return lay
