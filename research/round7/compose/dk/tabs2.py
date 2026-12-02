"""dk.tabs2: the tab row of RULINGS-G2 G2R-13 Part 1 (point 13; correction 13, which amends point 17 and corrections 5, 9).

Two functions with the names and the arguments of today's w.tabs_h and w.tabs, to be swapped in:

    tabs_h(S, items, width, layout='auto', new=(), rows=None)
    tabs(S, box, items, selected=0, *, layout='auto', focus=None, locked=(), new=(), name='tabs', rows=None)

(today's arguments in today's order, and one more at the end of each: rows, the most rows the view allows, which
correction 13's line "Rows" asks the writer to name) and one to look at what the widget would do, with no element
made:

    tab_plan(S, width, items, layout='auto', rows=None)     # .cells .size .rows .step .mode .lines .side .said

The rule is correction 13 of the second list (10:36 PM MT, Nov 30, 2026), which amends point 17 and corrections
5 and 9. Nothing here is a module's to pick but layout='rail'.

 The plate. Every tab is S.tab_h high (52 pt on the phones, iPad 64, computer 75 px: point 13 as G2R-13a left
 it) and never under S.tab_min_w wide. This file holds none of these numbers: it reads S.tab_h, the kind's word
 (S.kind_word('tab')) and S.label_floor from dk/shapes.py, so it follows the table there. A label stands S.pad_s or more from its plate's left and right edges.

 One size for a set: every tab of a set, in every row, stands at the size the set's hardest label needs. There
 are two sizes: the kind's (18 pt on the phones, iPad 26, computer 38 px) and the floor (15, 18, 21 px).

 In order, the first that holds:
   (a) equal widths, every label on one line at the kind's size;
   (b) widths as the words ask at that size: each tab its label and the same room at each side (the side room
       from S.tab_pad, 16 pt, down to S.pad_s), none under S.tab_min_w, each row filling the width; in a grid of
       rows the columns line up, each as wide as its widest word asks;
   (c) the same as (b) at the floor;
   (d) last, a label on two lines at the floor inside the plate (LR244 (2)).

 Rows (the line added to correction 13 at 10:41 PM MT): a set takes more rows before its letters step down. The
 writer names the most rows its view allows (rows=). The set takes the fewest rows that hold every label on one
 line at the kind's size by (a) or (b); it goes to the floor, (c), only when the most rows allowed do not hold
 it, and there again takes the fewest rows that hold; then (d) the same way.

 Rows not named (third corrections list, point 18, 11:24 PM MT): where a writer names no rows, a tab set has ONE
 row (ROWS_DEFAULT). A second row moves everything under it, so the writer names it with rows=. Named so far by
 the lead: the upright Store 2; Settings its grid of two rows of three; the Outfitter 2 on every shape; the
 upright Codex 1. A set that does not hold in the rows allowed stops with LayoutError and says so.

 What correction 13 does not say, and how this file reads it (each is flagged to the builder; each is one line
 to change):
   R2. Tabs in rows are shared out as evenly as they go, the first rows taking the odd tab (six are three by
       two: LR244 (3); five are three over two).
   R3. (c) is (b) at the floor, word for word: equal widths are not tried again at the floor (EQUAL_AT_FLOOR).
   R4. In a grid (rows of the same count) (b) and (c) hold only with the columns lined up; rows of unlike
       counts (three over two) are laid each for itself: within one row the tabs are equal wherever every label
       of that row holds the equal width, and by the row's own words only where one does not (ruled, P2C-188 (a),
       Dec 1: the Outfitter's `CARD FRAMES` and `HORSE CLOTH` are 176.5 and 176.5 pt, not 177.5 and 175.5).
       At (a) each row has its own equal width.
   R5. layout='rail': one tab under the other, each as wide as the rail, one size: the kind's where every label
       holds on one line with S.pad_s at each side, else the floor, else (d). rows= is not read.
   R6. Between the kind's size and the floor nothing is tried: correction 13 names the two sizes only
       (STEPS_BETWEEN tries point 14's steps between them first; the phones have none).
   R7. At (d) the widths are equal where that holds, else as the words ask.

Every width is laid on the library's half point grid, and a size is said to hold only where the cells as laid give
each label its S.pad_s. Selecting a tab never changes a width: a label is measured in both of its states.

This file imports nothing from dk.widgets at load; it asks widgets for the badge and the state helpers when a tab
group is made, so it can be imported by widgets or pasted into it.
"""
import math
from types import SimpleNamespace
from .box import Box, r05, union
from . import measure
from .el import words, LayoutError, el, group, K, TOL

TAB_STYLES = ('tab_selected', 'tab_unselected')
EQUAL_AT_FLOOR = False          # R3: True tries equal widths again at the floor before (c)
ROWS_DEFAULT = 1                # third corrections list, point 18: a set whose writer names no rows has one row
STEPS_BETWEEN = False           # R6: True tries (b) at point 14's steps between the kind's size and the floor before (c)
RULED = 'RULINGS-G2 G2R-13 point 13, correction 13 and its point 18'

_W = {}                 # (text, size): the label's width on one line, the wider of its two states
_N = {}                 # (text, size, lines): the least inner width the label needs on that many lines
_P = {}                 # (shape, width, texts, layout): the plan


def tab_sizes(S):
    """The sizes a tab's word may take on this shape (correction 13): the kind's (point 13: 18 pt on the phones,
    iPad 26, computer 38 px, read from shapes.KINDS), then the floor (point 14: 15, 18, 21 px). With
    STEPS_BETWEEN, point 14's steps between the two as well (the phones have none)."""
    top = S.kind_word('tab', S.tab_h); floor = S.label_floor
    if STEPS_BETWEEN:
        out = []
        for v in S.button_ladder('tab', S.tab_h):
            if not out or v < out[-1] - TOL: out.append(v)
        if out[-1] > floor + TOL: out.append(floor)         # the floor is always the last size
        return out
    return [top, floor] if floor < top - TOL else [top]


def tab_inset(S):
    """The room at each side of a tab's label. S.pad_s (G2R-13 point 17), or as far as the tab plates' rivets reach in
    at S.tab_h where that is more (P2C-135 (a): the selected tab keeps its rivets, the word is laid rivet to rivet and
    steps down the ladder before it may touch one). Both states are read: selecting a tab never changes a width.
    Read from the rows `tab.selected` and `tab.unselected` of parts/parts.json (`clear_from`), so a first kit's tab
    with no rivets in the word's rows gives S.pad_s as before."""
    from . import widgets
    ends = [c for pid in ('tab.selected', 'tab.unselected') for c in widgets.plate_ends(pid, S.tab_h)]
    return max(S.pad_s, _up05(max(ends) + 1 / S.k - 1e-6))


def tab_reach(S):
    """The least room beside a tab's label where the tabs stand at equal widths (step (a), and a row laid equal for
    itself): S.pad_s, or the tab plates' rivets' reach at S.tab_h and one screen pixel where that is more. It is
    tab_inset() before that is taken up to the next half point: an equal width is given by the row, not built from
    the word, so nothing has to land on the grid, and the half point tab_inset() adds kept a label that stands clear
    of the rivets from equal widths (stamp 24 item 14: Pause's BUILD and STATS in 193 pt, 92.5 each, 17.7 beside
    BUILD where the rivets reach 17.3 and tab_inset() asked 18)."""
    from . import widgets
    ends = [c for pid in ('tab.selected', 'tab.unselected') for c in widgets.plate_ends(pid, S.tab_h)]
    return max(S.pad_s, max(ends) + 1 / S.k)


def _unit(S): return 'px' if S.name == 'computer' else 'pt'


def _up05(v): return math.ceil(v * 2 - 1e-6) / 2


def _w1(text, size):
    """A label's width on one line: the wider of its two states, so that selecting a tab moves nothing."""
    k = (text, size)
    if k not in _W: _W[k] = max(measure.width(text, st, size) for st in TAB_STYLES)
    return _W[k]


def _fits(text, size, inner, lines):
    return all(measure.fit(text, st, size, inner, lines) for st in TAB_STYLES)


def _need(text, size, lines):
    """The least inner width a label needs on that many lines."""
    k = (text, size, lines)
    if k in _N: return _N[k]
    one = _w1(text, size)
    if lines == 1: _N[k] = one; return one
    lo = max(measure.widest(text, st, size, 1) for st in TAB_STYLES)       # its widest word that cannot break
    if _fits(text, size, lo + 1 / 128, lines): _N[k] = lo; return lo
    hi = one
    for _ in range(16):
        mid = (lo + hi) / 2
        if _fits(text, size, mid, lines): hi = mid
        else: lo = mid
    _N[k] = hi; return hi


def _drawn(text, size, inner, lines):
    """The width of the label as it is drawn in that inner width: its widest line."""
    if lines == 1: return _w1(text, size)
    return max(measure.widest(text, st, size, inner) for st in TAB_STYLES)


def _least(S, need):
    """The least width of a tab whose label needs that much: the label and S.pad_s at each side, on the half
    point grid, never under S.tab_min_w."""
    return max(S.tab_min_w, _up05(need + 2 * tab_inset(S)))


def _fill(S, needs, room):
    """Widths for one row by word: each tab its need plus the same room at each side, none under S.tab_min_w, the
    sum the row's room, every width on the half point grid and none under _least(). None where they do not hold."""
    low = [_least(S, nd) for nd in needs]
    if sum(low) > room + TOL: return None
    f = lambda p: sum(max(S.tab_min_w, nd + 2 * p) for nd in needs)
    lo, hi = tab_inset(S), max(tab_inset(S), room)
    for _ in range(50):
        mid = (lo + hi) / 2
        if f(mid) > room: hi = mid
        else: lo = mid
    ideal = [max(S.tab_min_w, nd + 2 * lo) for nd in needs]
    ws = [max(l, math.floor(v * 2 + 1e-6) / 2) for v, l in zip(ideal, low)]
    left = int(round((room - sum(ws)) * 2))                    # half points still to hand out (or to take back)
    while left > 0:
        i = max(range(len(ws)), key=lambda j: ideal[j] - ws[j]); ws[i] += 0.5; left -= 1
    while left < 0:
        can = [j for j in range(len(ws)) if ws[j] - 0.5 >= low[j] - TOL]
        if not can: return None
        i = max(can, key=lambda j: ws[j] - ideal[j]); ws[i] -= 0.5; left += 1
    return ws


def _equal(S, W, k):
    """The widths of k equal tabs in a row W wide, on the half point grid: they fill the row, so where the row's
    room is no whole number of half points some stand half a point wider than the others. None under S.tab_min_w."""
    room = W - S.gap * (k - 1)
    if room / k < S.tab_min_w - TOL: return None
    ws = [math.floor(room / k * 2 + 1e-6) / 2] * k
    for i in range(int(round((room - sum(ws)) * 2))): ws[i] += 0.5
    return ws


def _split(n, rows): return [n // rows + (1 if r < n % rows else 0) for r in range(rows)]


def _rows(per):
    rows = []; at = 0
    for k in per: rows.append(list(range(at, at + k))); at += k
    return rows


def _lay_equal(S, W, texts, rows, size, lines):
    """(a): equal widths in every row, every label holding with tab_reach(S) at each side. -> widths by row, or None."""
    out = []
    for row in rows:
        ws = _equal(S, W, len(row))
        if not ws or any(cw + TOL < _need(texts[i], size, lines) + 2 * tab_reach(S) for i, cw in zip(row, ws)): return None
        out.append(ws)
    return out


def _lay_words(S, W, texts, rows, size, lines):
    """(b), (c): widths as the words ask. A grid of rows (the same count in each): the columns line up, each as
    wide as its widest word asks. Rows of unlike counts: each row for itself, its tabs equal where every label of
    that row holds the equal width, else by its own words (P2C-188 (a)). -> (widths by row, grid?) or None."""
    need = lambda i: _need(texts[i], size, lines)
    if len(rows) > 1 and len({len(r) for r in rows}) == 1:
        cols = _fill(S, [max(need(r[j]) for r in rows) for j in range(len(rows[0]))], W - S.gap * (len(rows[0]) - 1))
        return ([cols] * len(rows), True) if cols else None
    out = []
    for row in rows:                # P2C-188 (a): a row of another count is laid for itself and, inside itself, by the same rule
        eq = _equal(S, W, len(row))
        if eq and all(cw + TOL >= need(i) + 2 * tab_reach(S) for i, cw in zip(row, eq)): out.append(eq)      # every label of the row holds the equal width
        else: out.append(_fill(S, [need(i) for i in row], W - S.gap * (len(row) - 1)))
    return None if None in out else (out, False)


def _try(S, W, texts, per, size, step):
    """One step of correction 13 for the tabs in rows of `per` tabs. -> (rows, size, mode, step, widths) or None."""
    rows = _rows(per); lines = 2 if step == 'd' else 1
    if step == 'a' or step == 'd' or (step == 'c' and EQUAL_AT_FLOOR):
        ws = _lay_equal(S, W, texts, rows, size, lines)
        if ws: return rows, size, 'equal', step, ws
    if step != 'a':
        got = _lay_words(S, W, texts, rows, size, lines)
        if got: return rows, size, 'columns' if got[1] else 'words', step, got[0]
    return None


def _most(n, rows):
    if rows is None: return min(n, ROWS_DEFAULT)
    if isinstance(rows, bool) or not isinstance(rows, int) or rows < 1:
        raise LayoutError(f'rows= is the most rows of tabs the view allows, a whole number from 1 up, not {rows!r}')
    return min(n, rows)


def _plan(S, width, texts, layout, rows=None):
    sizes = tab_sizes(S); asked = rows
    key = (S.name, r05(width), tuple(texts), layout, rows, ROWS_DEFAULT, EQUAL_AT_FLOOR, STEPS_BETWEEN,
           tuple(sizes), S.tab_h, S.tab_min_w, S.pad_s, tab_inset(S), tab_reach(S), S.gap)
    if key in _P: return _P[key]
    if layout not in ('auto', 'rail'):
        raise LayoutError(f'tab layout is "auto" or "rail", not {layout!r}: the widget picks rows and widths ({RULED}), not the module')
    if not texts: raise LayoutError('a tab group needs a tab')
    top, floor = sizes[0], sizes[-1]; n = len(texts); W = Box(0, 0, width, 0).w; u = _unit(S); got = None
    most = _most(n, rows)
    two = 2 * floor * 1.2 <= S.tab_h + TOL                      # the plate holds two lines of the floor size
    if layout == 'rail':
        if W < S.tab_min_w - TOL:
            raise LayoutError(f'a rail of {W:g} {u} is under the least width of a tab, {S.tab_min_w:g}: give the rail more width')
        inner = W - 2 * tab_inset(S); rws = [[i] for i in range(n)]; widths = [[W]] * n
        if all(_w1(t, top) <= inner + TOL for t in texts): got = (rws, top, 'rail', 'a', widths)
        elif any(all(_w1(t, z) <= inner + TOL for t in texts) for z in sizes[1:]):
            got = (rws, next(z for z in sizes[1:] if all(_w1(t, z) <= inner + TOL for t in texts)), 'rail', 'c', widths)
        elif two and all(_fits(t, floor, inner, 2) for t in texts): got = (rws, floor, 'rail', 'd', widths)
        else:
            raise LayoutError(f'a rail of {W:g} {u} does not hold its labels at {floor:g} {u} with {tab_inset(S):g} at each side, '
                              f'on one line or on two ({RULED}; LR244 (2)): give the rail more width, and report the labels to the lead')
    else:
        pers = [_split(n, k) for k in range(1, most + 1)]
        # the kind's size in the fewest rows, (a) before (b) in each number of rows; then the floor; then two lines
        order = ([(per, top, st) for per in pers for st in 'ab'] + [(per, z, 'c') for z in sizes[1:] for per in pers]
                 + ([(per, floor, 'd') for per in pers] if two else []))
        for per, z, st in order:
            got = _try(S, W, texts, per, z, st)
            if got: break
        if not got:
            said = 'one row' if most == 1 else f'{most} rows or fewer'
            raise LayoutError(f'{n} tabs cannot be laid in {W:g} {u} in {said}'
                              + (' (no rows= was named, so the set has one row: point 18; name the most rows the view allows with rows= in tabs_h() and tabs())' if rows is None else ' (rows= names the most)')
                              + f': a label does not hold at {floor:g} {u} with {tab_inset(S):g} at each side, on one line or on two '
                              f'({RULED}; LR244 (2)): allow the tabs one row more or give them a wider box, and report the labels to the lead')
    rows, size, mode, step, widths = got; lines = 2 if step == 'd' else 1
    cells = []; y = 0.0
    for ws in widths:
        x = 0.0
        for cw in ws: cells.append(Box(x, y, cw, S.tab_h)); x += cw + S.gap
        y += S.tab_h + S.gap
    # the room the element keeps beside its label: tab_inset(S); in a tab of an equal width that holds its label
    # with tab_reach(S) only, that (the label is centred, so it stands clear of both rivets by the same)
    pads = [tab_inset(S) if c.w + TOL >= _need(t, size, lines) + 2 * tab_inset(S) else tab_reach(S) for c, t in zip(cells, texts)]
    side = [(c.w - _drawn(t, size, c.w - 2 * pd, lines)) / 2 for c, t, pd in zip(cells, texts, pads)]
    # ---- the sentence for the measures file
    per = [len(r) for r in rows]
    if mode == 'rail': said = f'a rail of {n} tabs one under the other, {W:g} wide'
    elif len(rows) == 1: said = f'one row of {n}'
    else: said = (f'{len(rows)} rows of ' + (str(per[0]) if len(set(per)) == 1 else ' and '.join(str(k) for k in per) if len(per) == 2
                  else ', '.join(str(k) for k in per)) + ' tabs, each row filling the width')
    if mode == 'equal': said += ', equal widths (' + ', '.join(sorted({f'{c.w:g}' for c in cells}, key=float)) + ')'
    elif mode == 'words' and len(set(per)) > 1: said += ', each row for itself: equal widths where every label of the row holds them, else each tab as wide as its word asks (P2C-188 (a))'
    elif mode == 'words': said += ', each tab as wide as its word asks (the same room beside each label)'
    elif mode == 'columns': said += ', the columns lined up, each as wide as its widest word asks'
    said = (f'step ({step}): {said}; every label {size:g} {u} on ' + ('one line' if lines == 1 else 'up to two lines (LR244 (2))')
            + f'; {min(side):.1f} {u} or more beside every label'
            + ('' if mode == 'rail' else f'; rows allowed: {most}' + (' (the writer named none)' if asked is None and n > 1 else '')))
    p = SimpleNamespace(cells=cells, size=size, sizes=[size] * n, rows=rows, mode=mode, step=step, lines=lines, most=most,
                        sides=side, side=min(side), pads=pads, said=said, width=W, ladder=sizes)
    _P[key] = p
    return p


def tab_plan(S, width, items, layout='auto', rows=None):
    """What tabs() would lay in that width, with no element made. .cells: the tabs' boxes from (0, 0), in the order
    given; .size: the one label size of the set (.sizes: the same for each tab); .rows: the indexes of each row's
    tabs; .step: 'a', 'b', 'c' or 'd' of correction 13; .mode: 'equal', 'words', 'columns' or 'rail'; .lines: 1, or
    2 at step (d); .sides: the room beside each label; .side: the least of them; .said: the sentence written into
    the measures file."""
    return _plan(S, width, [words(i).text for i in items], layout, rows)


def _rise(S, new):
    """How far a NEW badge stands above its tab's top edge: its height less half the small room, which lies on the plate."""
    if not new: return 0
    from . import widgets
    return r05(widgets.badge_h(S) - S.pad_s / 2)


def _placed(S, cells, new, x=0, y=0):
    """The tabs' cells in their box, with room above each row for a NEW badge when the group carries one."""
    rise = _rise(S, new); ys = sorted({c.y for c in cells})
    return [Box(x + c.x, y + c.y + rise * (ys.index(c.y) + 1), c.w, c.h) for c in cells]


def tabs_h(S, items, width, layout='auto', new=(), rows=None):
    """The height a tab group needs in that width: S.tab_h for each row of tabs and S.gap between the rows; with
    new=, the room a NEW badge takes above each row as well. Give it what tabs() is given (rows= as well)."""
    return max(c.y1 for c in _placed(S, tab_plan(S, width, items, layout, rows).cells, tuple(new)))


def tabs(S, box, items, selected=0, *, layout='auto', focus=None, locked=(), new=(), name='tabs', rows=None):
    """A tab group (LR-K7; RULINGS-G2 G2R-13 point 13 and correction 13). items: the tabs' words. Every tab is in
    view and S.tab_h high; no row of tabs scrolls sideways. A label stands S.pad_s or more from its plate's left
    and right edges in both states and does not grow with the Text size setting. Every tab of a set wears one
    size. The widget lays the tabs itself, by the first step of correction 13 that holds; a module does not pick:
      (a) equal widths, every label on one line at the tab's size (18 pt on the phones, iPad 26, computer 38 px);
      (b) widths as the words ask at that size (each tab its label and the same room at each side, from S.tab_pad
          down to S.pad_s, none under S.tab_min_w), each row filling the width; in a grid of rows the columns line
          up, each as wide as its widest word asks;
      (c) the same at the floor (S.label_floor: 15 pt, iPad 18, computer 26 px);
      (d) last, a label on two lines at the floor inside the plate (LR244 (2)).
    rows: the most rows of tabs the view allows (the writer names it; one row where none is named: point 18). A set takes more
    rows before its letters step down: the fewest rows that hold by (a) or (b); the floor only when the most rows
    allowed do not hold; rows share the tabs evenly (six are three by two; five are three over two).
    layout='rail' is the one choice left to a module: one tab under the other, where the plan gives a shape a rail.
    new: the indexes of the tabs that hold a NEW thing (RULINGS-6 M53): the gold badge `NEW` stands at the tab's
    top right corner, above its label, never over it; the group is that much higher (tabs_h(..., new=) says).
    Selecting a tab never changes its width or moves its label. Cut the box with tabs_h(). .cells are the tabs'
    boxes; .step is the step taken ('a', 'b', 'c', 'd'), .mode how the widths were laid ('equal', 'words',
    'columns', 'rail'), .size the label size, .lines 1 or 2, .plan the whole plan (tab_plan). The first tab
    carries the sentence as its `note`, and it is written into the measures file."""
    from . import widgets
    items = [words(i) for i in items]; new = tuple(new)
    p = _plan(S, box.w, [w.text for w in items], layout, rows)
    cells = _placed(S, p.cells, new, box.x, box.y)
    if max(c.y1 for c in cells) > box.y1 + TOL:
        raise LayoutError(f'the tab group needs {max(c.y1 for c in cells) - box.y:g} pt of height and its box has {box.h:g}: cut the box with tabs_h()')
    sel_part, sel_state = widgets.TAB_SELECTED
    kids = []
    for i, (w, c) in enumerate(zip(items, cells)):
        sel = i == selected
        e = el(c, f'tab {w.text}', role='tab', part=sel_part if sel else 'tab',
               state=widgets._states(sel_state if sel else 'unselected', 'locked' if i in locked else None),
               focus=(focus == i), style='tab_selected' if sel else 'tab_unselected', lines=2 if p.lines == 2 else None,
               pad=p.pads[i], size=p.size, scales=False)
        w.put(e); kids.append(e)
    kids[0]['note'] = f'tabs laid by {RULED}: {p.said}'
    marks = [widgets.badge(S, Box(cells[i].x, cells[i].y - _rise(S, new), cells[i].w - S.pad_s / 2, widgets.badge_h(S)), K('menu.main.new'),
                           gold=True, align='right', valign='bottom', name=f'tab {items[i].text} NEW') for i in new]      # bottom: a tag at a lesser Text size keeps its lap on the plate (P2C-147 (m))
    g = group(union(cells + [m.b for m in marks]), kids + marks, name)
    g.cells = cells; g.step = p.step; g.mode = p.mode; g.size = p.size; g.lines = p.lines; g.plan = p
    return g
