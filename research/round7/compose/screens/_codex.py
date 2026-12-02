"""What the three Codex modules share (codex_armoury, codex_bestiary, codex_achievements): the saves the list names,
the book's shell (the header, the three tabs, the wallet), the count's pill on the content panel's rail and a reader
for the plan's enemy files. Not a screen: it has no ID and make.py is not run on it.
"""
import math
import os
import re

from dk import art, chrome, measure, shapes, strings, tabs2, widgets as w
from dk.box import Box
from dk.chrome import Screen
from dk.el import F, K, LayoutError, Words, icon_id, el, lines_of, style_for, width_of

TABS = ['menu.codex.tab_armoury', 'menu.codex.tab_bestiary', 'menu.codex.tab_achievements']
ARMOURY, BESTIARY, ACHIEVEMENTS = 0, 1, 2

# The saves the list names (SCREENS-menus.md lines 456, 457, 472, 484). `deeds` holds only the achievement counts a
# save states; `met` the Bestiary bodies it has met, in the catalogue's order. What a save does not state is shown
# with a dash (RULINGS-6 rule FX).
_KEEP = 'enemy_la1_'
SAVES = {
 'A': dict(wallet=1997, revealed=(), met=tuple(_KEEP + n for n in ('boar_raider', 'gargoyle_hound', 'ogre_knight', 'brigand_crossbowman', 'siege_sapper')),
           deeds={'achievement_dawnbringer': 3, 'achievement_unbroken_oath': 0, 'achievement_rider_of_every_beast': 0}),
 'B': dict(wallet=4825, revealed=('pyre_nova', 'rune_stones'), met=None,
           deeds={'achievement_dawnbringer': 9, 'achievement_unbroken_oath': 0, 'achievement_rider_of_every_beast': 0}),
}
FX = 'Layout fixture: values not modelled'      # rule FX: the tile label of a picture that shows a value no save holds



# The boards' references: the painted pictures of the upright phone. Round 6 from the drafts folder; Round 5 read
# from git (references/drafts/round-5/clean) into /tmp/codex_ref. A picture that is not on this machine is left out.
R6 = '/home/user/workspace/r6_drafts/references/drafts/round-6/clean/Rouge lite Game - Round 6 %s - Clean - %s.webp'
R5 = '/tmp/codex_ref/R5_%s.webp'


def with_refs(moments, refs):
    """Each moment named in refs gets its painted picture for the board, if the file is here."""
    for m in moments:
        ref = refs.get(m['id'])
        if ref and os.path.exists(ref): m['ref'] = ref
    return moments

def dash(what):
    """The dash that stands for a value no checked save holds (rule FX)."""
    return F('\u2013', f'{what} no save holds (rule FX)')


def row(item): return strings.names.get(item)['row']


def ids(prefix=None, table=None):
    """Catalogue ids in the catalogue's order, by the start of the id or by the table's name."""
    out = strings.names.ids()
    if prefix: out = [i for i in out if i.startswith(prefix)]
    if table: out = [i for i in out if strings.names.get(i).get('table') == table]
    return out


def short_w(S, size=None, drop=False):
    """The least width of the Codex's short header (Back, the seal, CODEX: SHARED N9) at which the library sets the
    word at that size on the header's own row (left out: the full `title`). Read from chrome.header itself, so the
    number is the library's, not typed here. drop=True: with the seal given up (chrome.header's drop_seal;
    P2C-164 (b) (1)). The Text size is in the key: at a larger one the library lets Back stand closer to the
    plate's end (P2C-99 (a)), so the width is not that of 100%."""
    size = S.type('title')['size'] if size is None else size
    key = (S.name, S.text_scale, round(size, 2), bool(drop))
    if key not in _short:
        pg = S.page

        def holds(wd):
            h = chrome.header(S, K('menu.codex.title'), within=Box(pg.x, pg.y, wd, pg.h), drop_seal=drop)
            t = [e for e in h if isinstance(e, dict) and e.get('name') == 'screen title']
            # (the word ends clear of the plate's corner rivets by the library's own rule since its fourth stamp, 4:05 AM Dec 1)
            return bool(t) and not hasattr(h, 'title_row') and t[0]['size'] >= size - 0.01
        lo, hi = 0, pg.w
        if not holds(hi): _short[key] = None
        else:
            while hi - lo > 1:
                mid = (lo + hi) // 2
                if holds(mid): hi = mid
                else: lo = mid
            _short[key] = float(hi)
    return _short[key]


_short = {}


def _wallet_w(S, amount):
    pg = S.page
    return w.wallet(S, Box(pg.x, pg.y, pg.w, S.header_h), amount).b.w


def _row_at(S, hw, ww):
    """The room the tabs have in the header's row beside a short header hw wide and a wallet ww wide, and the plan
    of the three tabs in it; (room, None) where they do not hold one row."""
    rest = S.page.w - hw - ww - 2 * S.pad
    try: plan = w.tab_plan(S, rest, TABS)
    except LayoutError: return rest, None
    # MEASURED Dec 1, 5:19 PM MT (out/codex_bestiary/grid_sideways_phone.webp, MISS `tab word clear of its rivets`):
    # the plan's own floor beside a label (tabs2.tab_inset: the rivets' reach, up to the next half) can stand under
    # the 1 px of the picture the tool asks clear of the selected plate's rivet (P2C-135 (a)): 17.58 pt beside
    # BESTIARY, the rivet 17.33 in, 0.2 clear where 0.33 is asked. So the row holds only with 1 px over the floor.
    if plan.lines != 1 or plan.side < tabs2.tab_inset(S) + 1.0 / S.k: return rest, None
    return rest, plan


def header_row(S, wallet):
    """SHARED N9 (codex_armoury Q1): the short header at the left, the three tabs in the rest of the row, the
    wallet at the row's right end. Returns (the header's width, the tabs' width, the wallet's room, the title's
    size, whether the seal is given up) or None: the tabs take a row of their own.
    iPad (P2C-164 (a)): a row of their own at every Text size, the header whole above them. None.
    Computer at every Text size and sideways phone at 100%: what gives way, in order, where the three tabs do not
    hold one row at their kind's size, and then at a size down to the label floor (PROPOSAL): the room kept for the
    widest wallet the text file names (`{gold}`: the tabs then stand in one place whatever the wallet holds); then
    the word CODEX by the title's steps; then the tabs take a row of their own (None).
    Sideways phone at 125% and 150% (P2C-164 (b)): the tabs stay in the header's row; the title starts at its size
    of 100% (a head is not larger at a larger Text size, P2C-168 (b)), and what gives way, in this order, until
    the three words hold between their rivets: (1) the seal; (2) the title, one step. (3), the gap between the
    tabs down to half of S.pad_s, is the library's to lay (w.tabs takes no gap) and is not asked: (1) cures both
    sizes (MEASURED, `look/RULES.md`). Where the three do not give it: a row of their own (None)."""
    if S.name == 'ipad': return None
    pg = S.page; sizes = S.steps('title', shapes.TITLE_STEPS)
    if S.is_phone and S.text_scale > 1:
        base = header_row(shapes.get(S.name, 1.0), wallet)
        z100 = base[3] if base else sizes[0]; ww = _wallet_w(S, wallet)
        lower = [z for z in sizes if z < z100 - 0.01][:1]
        for size, drop in [(z100, False), (z100, True)] + [(z, True) for z in lower]:
            hw = short_w(S, size, drop)
            if hw is None: continue
            rest, plan = _row_at(S, hw, ww)
            if plan is not None: return hw, rest, ww, size, drop
        return None
    widest = int(strings.placeholders()['gold'].replace(',', ''))
    # G2R-13 correction 13: a set of tabs goes under its kind's size only when nothing else holds it. So the order is
    # walked first for the kind's size (steps (a) and (b)), then for a size down to the floor (step (c)). Since the
    # kit switch a word stands between its tab's rivets (P2C-135 (a)), and on the computer at 150% the room kept for
    # the widest wallet would else take the words from 38 to 26 px.
    for steps in (('a', 'b'), ('a', 'b', 'c')):
        for size, amount in [(sizes[0], widest), (sizes[0], wallet)] + [(z, wallet) for z in sizes[1:]]:
            hw = short_w(S, size)
            if hw is None: continue
            ww = max(_wallet_w(S, amount), _wallet_w(S, wallet)); rest, plan = _row_at(S, hw, ww)
            if plan is not None and plan.step in steps: return hw, rest, ww, size, False
    return None


def shell(S, name, module, tab, wallet, *, focus_tab=False):
    """The book's shell, the same on its three tabs (rule WL; RULINGS-G2 P2-29, P2-44; SHARED N9; correction 9).
    Upright phone: the header (Back, the crest astride the plate, CODEX, the wallet), then the three tabs on two
    rows, ARMOURY and BESTIARY over ACHIEVEMENTS (P2C-135 (a), P2C-140 (e), P2C-164 (c)). iPad: the whole header
    and the tabs in one row of their own under it (P2C-164 (a)). Sideways phone and computer: the short header at
    the left, the tabs in the rest of its row, the wallet at the row's right end, as header_row() finds room for
    the words between their rivets (the sideways phone at 125% and 150%: P2C-164 (b), the seal gives way first);
    where it finds none, the whole header and the tabs in one row of their own under it. The open tab's count is not the shell's: it rides the top rail of the
    content panel (rail()). Returns (the screen, the room under the shell)."""
    scr = Screen(S, name, module)
    scr.add(w.backdrop(S))
    pg = S.page; row = None if S.is_upright else header_row(S, wallet)
    if row is None:
        # P2C-141 (e): nothing is drawn outside the design box but the ground, so the seal no longer laps above the page's top
        # (P2-44, `store 2`, gave the lap; the plate now starts 12 pt lower and the seal stands inside the page)
        head = scr.add(chrome.header(S, K('menu.codex.title'), coins=wallet))
        # THE KIT SWITCH (the library builder's proof in /tmp/dkx, for the Codex writer): rows=2. P2C-135 (a): a tab's word
        # stands between its rivets, and three tabs in 361 pt do not hold so in one row
        tabs_box, room = head.body.cut_top(w.tabs_h(S, TABS, head.body.w, rows=2), S.gap)
        scr.add(w.tabs(S, tabs_box, TABS, selected=tab, focus=tab if focus_tab else None, rows=2))
        return scr, room
    hw, rest, ww, _size, drop = row
    head = scr.add(chrome.header(S, K('menu.codex.title'), within=Box(pg.x, pg.y, hw, pg.h), drop_seal=drop))
    line = head.row; th = w.tabs_h(S, TABS, rest)
    scr.add(w.tabs(S, Box(line.x1 + S.pad, line.cy - th / 2, rest, th), TABS, selected=tab, focus=tab if focus_tab else None))
    scr.add(w.wallet(S, Box(pg.x1 - ww, line.y, ww, line.h), wallet))
    return scr, Box(pg.x, head.body.y, pg.w, pg.y1 - head.body.y)


def pill_w(S, words):
    """The width of a count's pill: its words, or the same key with its blanks at their longest values where that is
    wider (so a later count never outgrows the pill), and the pill's own padding."""
    ws = [words]
    if words.kind == 'key' and strings.used(words.ref):
        ws.append(Words('free', widest(words.ref, style_for('number'), S.drawn('count'))))
    return math.ceil(max(width_of(S, x, 'count') for x in ws)) + 2 * S.pad


def count_h(S):
    """The height of the count's pill (the library's pill, grown with its number)."""
    return S.grown(S.pill_h, 'count')


def rail(S, box, count=None):
    """SHARED N9 (codex_bestiary Q2): the open tab's count on a pill astride the top rail of the content panel, at
    its right; no row of its own. Returns (the panel's box, lowered by the half of the pill that stands above the
    rail; the pill, to be added after the panel, or None)."""
    if count is None: return box, None
    over = count_h(S) / 2; pb = Box(box.x, box.y + over, box.w, box.h - over)
    return pb, count_pill(S, Box(pb.x + S.panel_in, pb.y - over, pb.w - 2 * S.panel_in, 2 * over), count)


def inner(panel, pill):
    """The room inside a panel whose rail carries the count: the panel's own .inner, or from the pill's foot down
    where the pill is the higher (a larger Text size: its lower half is then more than the panel's inset), so no
    row of a list that scrolls passes under the pill."""
    b = panel.inner
    if pill is None or pill.b.y1 <= b.y: return b
    return Box(b.x, pill.b.y1, b.w, b.y1 - pill.b.y1)


THIRD = 1 / 3            # P2C-147 (j): what a thing cut by a window's foot shows at rest, or more, or nothing
GROW_H = 0.10            # P2C-161 (d) (2), "their height first": how far a row's height grows before the gaps do (PROPOSAL: the ruling names no figure)
GROW_GAP = 2.0           # P2C-161 (d) (2): "then their gaps up to twice the gap"
GROW_STEPS = 10          # the steps at_rest() tries along each of the two, the heights and the gaps


def _r05(x): return math.floor(x * 2 + 0.5) / 2


def gap(lst, g):
    """A gap between two rows or blocks of a list, as P2C-161 (d) (2) leaves it: the gap itself, or up to twice it
    where at_rest() grew the list's gaps so that whole rows fill the window."""
    return _r05(g * getattr(lst, 'gk', 1.0))


def ease(lst):
    """The points (more or less) that a list's one thing with no size of its own takes or gives, where at_rest()
    was told the list has such a thing (ease=): a picture whose share of the window is the writer's PROPOSAL."""
    return getattr(lst, 'ek', 0.0)


def rise(lst, h):
    """The height of a row of words in a list, as P2C-161 (d) (2) leaves it: what its words ask, or more where
    at_rest() grew the rows (never less: (d) (3))."""
    return _r05(h * getattr(lst, 'hk', 1.0))


LINE_GIVE = 6.0          # P2C-186 (b) with P2C-183 (b): where this much or less of a line of words is lacking at a window's foot, the edge gives it from the gap beside it (pt; px on the computer, the shape's own unit: my reading)
LINE_H = 1.2             # a line of words is 1.2 of its size high (the library's line height)
HEADS = ('heading',)     # the style of a group's head in the Codex's lists


def _cuts(S, lst, o=0.0, H=None):
    """What does not fall freely at the window's foot at the list's rest position, its top (P2C-147 (j), P2C-186
    (b); o: at the place the window has taken for a chosen thing, the list scrolled o, P2C-190 (c)): [(top, height, the share in view, kind, how far the foot goes down for it to stand)]. kind 'plate': a
    tile, a row, cut by the foot. 'line': a line of words on no plate, cut by the foot. 'head': a group's
    head that stands whole with under a third of the first thing of its group, or a head on its pill that the
    foot cuts (the share in view is then under 1). A head is told by its style (HEADS) or by its name, where the
    fill names its heads (lst.heads). Not read: a ground that holds
    others of them (a box round a recipe: its tiles and lines are read), a plate that stands beside a higher
    plate within its height (the sign between two tiles of a recipe: the row is read, by its tiles), a thing
    higher than the window, a hairline. A lit plate that begins under the foot within its glow's reach (the
    library's glow_reach()) is read as a plate that shows nothing: its glow alone would stand in the window as a
    gold line (seen on round 2's `land_page_ipad_t125.webp`, Bestiary). Also returns the foot of the lowest thing that stands whole in the
    window. H: the window's height, where it is asked for another foot than the list's own."""
    H = win_h(lst) if H is None else H
    r = 0 if getattr(lst, '_in', False) else lst.ring
    ws = [k for k in lst.kids if 'box' in k]; ks = [Box(*k['box']) for k in ws]
    def ground(b): return any(u is not b and u.x >= b.x - 0.05 and u.y >= b.y - 0.05 and u.x1 <= b.x1 + 0.05 and u.y1 <= b.y1 + 0.05 for u in ks)
    plates = [b for k, b in zip(ws, ks) if not (k.get('size') and not k.get('part')) and b.h > 2]
    def beside(b): return any(u.h > b.h + 0.05 and u.y <= b.y + 0.05 and u.y1 >= b.y1 - 0.05 and (u.x1 <= b.x + 0.05 or u.x >= b.x1 - 0.05) and not ground(u) for u in plates)
    out = []; whole = 0; heads = []
    named = getattr(lst, 'heads', ())                                                        # heads the fill names: the library's `rules` form writes a head in an item's style, which HEADS cannot tell from a name
    def is_head(k): return k.get('style') in HEADS or k.get('name') in named
    for k, b in zip(ws, ks):
        top = b.y + r - o
        if top + b.h <= 0.05: continue                                                        # over the window
        size = k.get('size')
        if size and not k.get('part') and b.h > 2:                                           # words: each line is a thing
            n = max(1, round(b.h / (size * (S.text_scale if k.get('scales') else 1) * LINE_H))); lh = b.h / n
            i = min(n, max(0, math.floor((H - top + 0.05) / lh)))
            if i: whole = max(whole, top + i * lh)
            if i < n and top + i * lh < H - 0.5: out.append((top + i * lh, lh, (H - top - i * lh) / lh, 'line', lh - (H - top - i * lh)))
            if i == n and (k.get('name') in named or (n == 1 and k.get('style') in HEADS)): heads.append(b)
            continue
        fx = k.get('effect') or ''
        if fx.startswith('glow') and b.h > 2 and H - 0.05 <= top < H + w.glow_reach(fx) - 0.05 and not ground(b) and not beside(b):
            out.append((top, b.h, 0.0, 'plate', b.h * THIRD - (H - top))); continue           # a lit plate under the foot: its glow alone would stand in the window
        if b.h > 2 and top + b.h <= H + 0.05:
            whole = max(whole, top + b.h)
            if k.get('style') in HEADS: heads.append(b)                                      # a head on its pill
        if b.h <= 2 or b.h > H + 0.05 or not (top < H - 0.05 and top + b.h > H + 0.05): continue
        if is_head(k):                                                                       # a head on its pill, cut by the foot: whole or hidden whole (P2C-186 (e), P2C-190 (a); the lead's S1 of 12:51 AM MT, Dec 2). Seen cut through its word on round 3 (`early_upright_phone_t125.webp`, Armoury): it was read as a plate
            out.append((top, b.h, (H - top) / b.h, 'head', b.h - (H - top))); continue
        if ground(b) or beside(b): continue
        out.append((top, b.h, (H - top) / b.h, 'plate', b.h * THIRD - (H - top)))
    for hb in ([] if getattr(lst, 'alone_ok', False) else heads):                            # a head never stands alone at the foot (not asked where at_rest() found that the gaps cannot give it: .alone_ok)
        under = [(u.y + r - o, k, u) for k, u in zip(ws, ks) if u.h > 2 and u.y >= hb.y1 - 0.05 and not ground(u) and not beside(u)]
        if not under: continue
        ty, k, u = min(under, key=lambda v: (v[0], -v[2].h))
        size = k.get('size'); words = size and not k.get('part')
        ask = (u.h / max(1, round(u.h / (size * (S.text_scale if k.get('scales') else 1) * LINE_H)))) if words else u.h * THIRD
        if H - ty < ask - 0.05: out.append((hb.y + r - o, hb.h, 1.0, 'head', ask - (H - ty)))
    return out, whole


def _is_low(c):
    """A thing of _cuts() that does not stand: a plate that shows under a third (P2C-147 (j)); a line of words cut
    by the foot, or a head alone at it (P2C-186 (b))."""
    return c[3] != 'plate' or c[2] < THIRD - 0.002


def _low(S, lst, o=0.0, H=None):
    """The things at the foot that do not stand (_is_low)."""
    return [c for c in _cuts(S, lst, o, H)[0] if _is_low(c)]


def win_h(lst):
    """The height of a list's window as the library settles it (stamp 23: w.Scroll's settle() fixes the foot by the
    sliver rule, the lead's PROPOSAL for P2C-193; .window is the box, .rise what the foot rose by). Every reading of
    a window's foot, its end stop and its tail in this file takes the height from here, never from the room."""
    if not getattr(lst, '_settled', False): lst.settle()
    return lst.window.h


def _top_clear(S, lst, o, pictures=True, label=False):
    """P2C-186 (b), a window's top: with the list scrolled o the cut falls between two rows or in a plate's padding:
    through no line of words, no picture and no icon of anything in the list. pictures=False: through no line of
    words (the ruling's own word, `never through letters`); a picture or an icon is then left as it falls.
    label=True: nor between the lines of one label (the lead's S3 of 12:51 AM MT, Dec 2, for P2C-194: a name and
    its lines are one part): the top stands inside no box of words."""
    r = 0 if getattr(lst, '_in', False) else lst.ring
    def cut(k, dy):
        if 'box' not in k: return False
        y0 = k['box'][1] + dy; h = k['box'][3]
        if y0 >= -0.05 or y0 + h <= 0.05: return False                                       # not at the top's line
        size = k.get('size')
        if size and h > 2:
            if label and y0 < -0.55 and y0 + h > 0.55: return True                           # inside a label, between its lines too
            n = max(1, round(h / (size * (S.text_scale if k.get('scales') else 1) * LINE_H))); lh = h / n
            j = -y0 / lh
            if abs(j - round(j)) * lh > 0.55: return True                                    # in a line; between two lines of a paragraph is no cut through letters
        elif k.get('picture') or k.get('icon'):
            if pictures: return True
        return any(cut(c, y0) for c in k.get('children', []))
    return not any(cut(k, r - o) for k in lst.kids)


def _tail(S, lst):
    """The list's end (the lead's ruling of 7:42 and 7:45 PM MT, Dec 1, for P2C-193): the end stop, where the
    player's drag leaves the list, is a place of rest, and the window's top cuts through no letters there (P2C-186
    (b)). Where it would, the content ends with a tail of bare ground under the last thing: the least that sets
    the top's cut between two rows or in a plate's padding. It is less than the height of the thing the top would
    cut, it is in the content's height in every moment of the list, and it shows at the end stop only. 0: the
    list does not scroll, or its end stop cuts no letters. A tail is owed only where the end stop's top would cut
    letters, figures among them; an end stop whose top cuts a picture or an icon alone is left as it falls (the
    lead's mail of 8:36 PM MT, Dec 1, for P2C-193 (e), after three looks: a tail there took an entry's picture, a
    lord's three paintings and the grid's last row out of view). .tail_of is the height of the highest thing the
    top would cut."""
    H = win_h(lst); most = lst.height() - H; lst.tail_of = 0.0
    if most <= 0.05 or _top_clear(S, lst, most, pictures=False): return 0.0
    r = 0 if getattr(lst, '_in', False) else lst.ring
    lst.tail_of = max([k['box'][3] for k in lst.kids if 'box' in k and k['box'][1] + r - most < -0.05 and k['box'][1] + k['box'][3] + r - most > 0.05] or [0.0])
    return next((i / 2 for i in range(1, int(H * 2)) if _top_clear(S, lst, most + i / 2)), 0.0)


SETTLE = 0.5             # the step by which settle() tries the places beside the one a drag left the list at (pt)

def settle(S, lst):
    """A place brought to a row (the lead's rule of 10:02 PM MT, Dec 1, amended 10:22, 10:31 and 10:50 PM MT;
    PROPOSAL of Project Planner, for P2C-193; P2C-186 (b), P2C-190 (c)). It is the library's since stamp 23
    (lst.place()): the list takes the shortest move from where it stood to a place at which the row in hand is
    whole in view with what is drawn about it in that moment (7 pt for a ring and a glow alike, 0 for a row by
    touch; the library reads it from the row), and the window's top cuts in a plate's padding or between two rows,
    never through letters. The fill names the row (lst.keep = (its top, its
    foot) in the list) and, where the moment says so, the place the list stood at (lst.offset; else its first
    place, the top). A moment that shows the list after a drag names the place alone (lst.offset, no .keep): the
    library has no call for that, so this file takes the nearest place whose top cuts no letters, no picture and
    no icon, else no letters. Since stamp 24 the library's place keeps a label whole at the top (the lead's S3 of
    12:51 AM MT, Dec 2) and gives the foot its test at the brought place (the lead's ruling of 2:57 AM MT, Dec 2,
    for P2C-194; it replaces `the foot falls where it falls`): this file's own stricter place of round 3 is out.
    .settled says how far the list went from where it stood and what top it reached."""
    o0 = lst.offset or 0.0; keep = getattr(lst, 'keep', None); lst.settled = (0.0, 'as asked')
    if not o0 and not keep: return lst
    if keep:
        o = lst.place(Box(0, keep[0], lst.content.w, keep[1] - keep[0]))
        lst.settled = (o - o0, 'no place found' if lst.top_cut else 'the foot falls in letters' if lst.foot_cut else 'the top through no letters and no label, the foot by its test')
        return lst
    H = win_h(lst); most = max(0.0, lst.height() - H)
    lo = max(0.0, min(o0 - H / 2, most)); hi = max(lo, min(most, o0 + H / 2))
    near = min(max(o0, lo), hi); span = max(near - lo, hi - near)
    for pictures, lvl in ((True, 'the top between rows or in padding'), (False, 'the top through no letters')):
        for i in range(int(span / SETTLE) + 2):
            for o in ((near,) if i == 0 else (near - i * SETTLE, near + i * SETTLE)):
                if lo - 0.01 <= o <= hi + 0.01 and _top_clear(S, lst, o, pictures=pictures):
                    lst.offset = o; lst.settled = (o - o0, lvl); return lst
    lst.offset = near; lst.settled = (near - o0, 'no place found')
    return lst


def _foot(S, lst, give):
    """How far the foot of a list's window moves (pt; down is more) so that at the list's rest position, its top,
    every thing at the foot stands (_is_low). Down by the least that does it, where `give` holds it, and where a
    line of words is cut by LINE_GIVE or less; else up by the least that does it. To the half point, as a box is
    laid. None: it stands. The height is the window's as the library settled it (win_h())."""
    H = win_h(lst)
    if lst.height() <= H + 0.05: return None
    low = _low(S, lst)
    if not low: return None
    most = min(give or 0, LINE_GIVE) if any(c[3] == 'line' for c in low) else (give or 0)
    for i in range(1, int(most * 2 + 0.01) + 1):
        if H + i / 2 >= lst.height() - 0.05: return i / 2             # the list's end: nothing is cut
        if not _low(S, lst, H=H + i / 2): return i / 2
    for i in range(1, int(H * 2)):
        if not _low(S, lst, H=H - i / 2): return -i / 2
    return -math.ceil(max(H - c[0] for c in low) * 2 - 1e-6) / 2


def lay_h(lst):
    """The height a list's window was given, before at_rest() moved its foot: what a list sizes from its window (a
    picture's share of it, a plan of tiles) it sizes from this, so that moving the foot moves nothing in the list."""
    return getattr(lst, 'lay_h', lst.b.h)


_grown = {}

def at_rest(S, box, fill, *, ring=False, name='list', give=None, grow=False, ease=0):
    """w.fitted() with the window's foot set by P2C-147 (j), P2C-161 (d) and P2C-186 (b): at the list's rest
    position a row, a tile or a button cut by the foot shows a third of its height or more, or nothing of it (a
    plate, left as it falls above the third); a line of words on the list's bare ground shows whole or not at
    all; a group's head shows with a third or more of the first thing of its group, or it does not show; a head
    on its pill is whole or hidden whole (P2C-186 (e); a fill names heads the style does not tell: lst.heads);
    and no bare band stands under the last whole row. Where the foot as it falls does not give that:
    (0) a line of words that lacks LINE_GIVE or less: the foot goes down by it, into `give` (P2C-183 (b));
    (1) of P2C-161 (d), every row 6% lower or less, is not taken in the Codex: its rows of words are as high as
        their words ask ((d) (3)) and its picture tiles keep the kit's one shape at the column's width;
    (2) the rows grow until whole rows fill the window: with grow=True (rows of words laid with rise()) their
        height first, by GROW_H at the most, then the gaps (every gap laid with gap()) up to twice; a list of
        picture tiles or of unlike blocks grows its gaps alone. Where only lines of words are left cut along
        that path, the growth is taken at which the foot then moves least;
    where that does not do it and the list has one thing whose size is the writer's own PROPOSAL (ease=: the
    points it may give or take; a land page's painting), that thing gives until the cut thing shows a third, or
    takes until the cut thing shows nothing;
    where a whole head stands alone and neither the growth nor the foot's `give` can show a third of its group's
    first row, the head stands alone and whole (.alone_ok = True; the lead's word for the Loadout's `STARTER`,
    P2C-193 (au)): the least growth at which nothing else is low is taken, and no band is left where it was;
    then the foot moves by what is left (_foot()): down by the least that cures it where S.pad_s or less does
    and the design box holds it (`give`: into the inset of the panel the list stands in, S.panel_in, of which
    11 pt or more stay; give=0 for a window that stands in no panel); else up by the least that cures it, and
    the thing then shows nothing. A moment that shows the list scrolled keeps the rows and the window of its
    rest position, and the place it is scrolled to is set by settle() (P2C-186 (b), a window's top; P2C-190
    (c); the foot falls where it falls there). The content of a list that scrolls ends with the tail its end stop asks (_tail()); a fill that shows
    the list at its end stop sets lst.at_end = True, and the list then stands where the drag leaves it; where that
    hides the chosen row (lst.keep), the list takes the chosen row's brought place from there (the lead's ruling B of 2:57 AM MT, Dec 2).
    The sliver first, then the third (the lead's order of 10:57 PM MT, Dec 1, as dk/README.md gives it): the window
    fixes its own foot (w.Scroll's settle(): no sliver of a line of words; no foot is cured by hand here), and
    every test above is counted in the window that remains (win_h()). Where the third then moves the foot, the
    room is laid again to the height asked and the window is asked again; where the two do not come to rest
    together the sliver rule governs (.third_open = True: the window stands as the library settles it in the
    room given, and a plate at its foot may show under a third). .foot_moved (the window against the room given),
    .hk, .gk, .ek, .alone_ok, .tail_h and .settled say what was done."""
    give = max(0, min(S.pad_s if give is None else give, S.box.y1 - box.y1))

    def lay(hk, gk, b=box, ek=0.0):
        def fill_as_given(lst):
            lst.lay_h = box.h; lst.hk = hk; lst.gk = gk; lst.ek = ek; fill(lst)      # what a list sizes from its window's height it sizes from the height it was given (lay_h())
        lst = w.fitted(S, b, fill_as_given, ring=ring, name=name); lst.hk = hk; lst.gk = gk; lst.ek = ek; lst.alone_ok = alone[0]
        return lst

    def scrolls(lst): return lst.height() > lst.b.h + 0.05

    def rest(hk, gk, ek, lst):
        """The foot at rest for one growth: the third moves the foot, the room is laid again to the height asked and
        the window is asked again (the library's settle()), until both stand. -> (the list, True where they do not
        come to rest together: the list is then the first, as the library settles it in the room given)."""
        b = box; up = False; first = lst
        for _ in range(8):
            d = _foot(S, lst, 0 if up else max(0, box.h + give - win_h(lst)))   # down by `give` in all, not at each move
            if d is None: return lst, False
            up = up or d < 0; b = Box(b.x, b.y, b.w, win_h(lst) + d); lst = lay(hk, gk, b, ek)       # the room follows the window: the height the third asks, and the window is asked again
        return first, True
    alone = [False]                                                   # True: a head stands alone at the foot, because the gaps cannot give a third of its group's first row
    lst = lay(1.0, 1.0); hk = gk = 1.0; ek = 0.0
    if callable(ease): ease = ease(lst)                               # the points the list's own fill says it may give or take (a land page beside its words: its gaps)
    sig = (S.name, S.text_scale, name, box.w, box.h, give, grow, ease, tuple(tuple(round(v, 1) for v in k['box']) for k in lst.kids if 'box' in k))
    if sig in _grown:                                                 # the same list in the same window (another moment of the screen): the same growth
        hk, gk, ek, alone[0] = _grown[sig]; lst.alone_ok = alone[0]
        if (hk, gk, ek) != (1.0, 1.0, 0.0): lst = lay(hk, gk, ek=ek)
    elif scrolls(lst) and _low(S, lst) and not (all(c[3] == 'line' for c in _low(S, lst)) and (_foot(S, lst, give) or 0) > 0):      # lines that lack LINE_GIVE or less: the edge gives them, nothing grows (P2C-186 (b))
        # (2): along the path (the heights, then the gaps) to the first point where nothing shows under a third, then
        # on while nothing new is cut, so that the last whole row comes to the foot
        n = GROW_STEPS
        path = ([(1 + GROW_H * i / n, 1.0) for i in range(1, n + 1)] if grow else []) + [(1 + (GROW_H if grow else 0), 1 + (GROW_GAP - 1) * i / n) for i in range(1, n + 1)]
        seen = [(1.0, 1.0, lst)]; cured = None
        for h_, g_ in path:
            t = lay(h_, g_)
            if not scrolls(t): break                                  # grown past a list that scrolls: not this way
            cuts, whole = _cuts(S, t); low = [c for c in cuts if _is_low(c)]
            if cured is None:
                seen.append((h_, g_, t))
                if not low: cured = (h_, g_, len(cuts), t)
            elif low or len(cuts) != cured[2]: break
            else: cured = (h_, g_, len(cuts), t)
        if cured is not None: hk, gk, _, lst = cured
        else:
            # whole rows do not fill the window by all the ruling gives. What is left is the foot's: the least growth
            # at which the foot, moved down by `give` or less, shows a third of the cut thing; else the most growth
            # (the last whole row then stands lowest) and the foot moves up to the top of the cut thing
            def downs():
                # the first growth at which the foot, moved down, comes to rest with the library's own foot (since stamp
                # 24 the window's settle() keeps a label whole or hidden whole at the foot: a plate shown by a third may
                # show half a label, and the window then rises again; such a growth is no cure)
                return next(([c] for c in seen if give and (_foot(S, c[2], give) or 0) > 0 and not rest(c[0], c[1], 0.0, c[2])[1]), [])
            down = downs()
            ok = None
            if not down and any(c[3] == 'head' and c[2] >= 1 for _, _, t in seen for c in _cuts(S, t)[0]):
                # neither the gaps nor the foot's give can show a third of the first row of a head's group. The head
                # then stands alone and whole rather than leave a bare band where it was (the lead's word for the
                # Loadout's `STARTER`, P2C-193 (au): it `stands, unless the sections' gaps can give a third of the
                # first tile row`; a head on its pill is its box's plate, P2C-190 (a)): the least growth at which
                # nothing else is low. A head the foot cuts is still cured whole or hidden whole (P2C-186 (e)).
                alone[0] = True
                for _, _, t in seen: t.alone_ok = True
                ok = next(((h_, g_, t) for h_, g_, t in seen if not _low(S, t)), None)
                down = [] if ok else downs()
            hk, gk, lst = ok or (down[0] if down else seen[-1])
            if not ok and not down:
                # only lines of words are left at the foot somewhere along the path: the growth at which the foot
                # moves up least (the gaps grow until as good as nothing of the line shows, P2C-186 (b))
                ups = [(-(_foot(S, t, 0) or 0), i) for i, (h_, g_, t) in enumerate(seen) if all(c[3] == 'line' for c in _low(S, t))]
                if ups: hk, gk, lst = seen[min(ups)[1]]
            if not ok and not down and ease:
                # the thing with no size of its own: it gives, the gaps as they were, until the cut thing shows a
                # third; else it takes, the gaps grown, until the cut thing shows nothing
                tries = []
                low = _low(S, seen[0][2]); less = math.ceil(max(c[4] for c in low) * 2 - 1e-6) / 2
                if less <= ease: tries.append((1.0, 1.0, -less))
                low = _low(S, seen[-1][2]); more = math.ceil(max(win_h(seen[-1][2]) - c[0] for c in low) * 2 - 1e-6) / 2
                if more <= ease: tries.append((seen[-1][0], seen[-1][1], more))
                if less > ease and give and 0 < less - give <= ease: tries.append((1.0, 1.0, -(less - give)))      # with the foot's own give: the thing gives what is then left
                for h_, g_, e_ in tries:
                    t = lay(h_, g_, ek=e_)
                    if scrolls(t) and (not _low(S, t) or (e_ < 0 and e_ > -less and (_foot(S, t, give) or 0) > 0)): hk, gk, ek, lst = h_, g_, e_, t; break
    _grown[sig] = (hk, gk, ek, alone[0])
    def done(lst):
        lst.foot_moved = win_h(lst) - box.h
        t = lst.tail_h = _tail(S, lst)
        if t: lst.tail(t)                                              # the content ends with its tail (the library's call, stamp 23)
        if getattr(lst, 'at_end', False):                              # a moment that shows the list at its end stop: where the drag leaves it, not settled
            lst.offset = max(0.0, lst.height() - win_h(lst)); lst.settled = (0.0, 'as asked')      # the end stop is the settled window's (the library's element() agrees since stamp 24)
            keep = getattr(lst, 'keep', None)                          # the chosen row, where the fill names one
            if keep and not (keep[0] + lst.ring >= lst.offset - 0.05 and keep[1] + lst.ring <= lst.offset + win_h(lst) + 0.05):
                # the lead's ruling B of 2:57 AM MT, Dec 2 (PROPOSAL of Project Planner, for P2C-194): at rest a list
                # never leaves its chosen row out of view; an end stop that hides the chosen row takes the chosen row's
                # brought place (the shortest move from the end stop). Seen on round 3: `list_scrolled_sideways_phone_t125.webp`
                # (Achievements), the chosen `Keeper of the Bestiary` showed its lit rim alone over 96 pt of bare tail
                lst.at_end = False; return settle(S, lst)
            return lst
        return settle(S, lst)

    lst, third_open = rest(hk, gk, ek, lst); lst.third_open = third_open
    if third_open:                                                    # the sliver rule governs: the window stands as the library settles it, and its note says so
        el = lst.element
        def element():
            e = el(); e['note'] = NOT_BOTH + (' | ' + e['note'] if e.get('note') else ''); return e
        lst.element = element
    return done(lst)


NOT_BOTH = ('NOT BOTH: the window\'s own foot (no sliver of a line, a label whole or hidden whole: the library\'s settle(), P2C-193 (aa), the lead\'s ruling of '
            '2:57 AM MT, Dec 2, for P2C-194) and the third of a cut plate (P2C-147 (j)) do not come to rest together here; the window\'s own foot governs '
            '(P2C-193 (ab)), and a plate at the foot shows under a third: its rim alone')


def count_pill(S, box, words):
    """The open tab's count: the library's pill at the right end of its room, as wide as pill_w says."""
    e = w.pill(S, box, words, align='right', name='count'); pw = pill_w(S, words)
    if pw > e.b.w + 0.5:
        nb = Box(box.x1 - pw, e.b.y, pw, e.b.h); e.b = nb; e['box'] = nb.list()
    return e


def icon(S, box, name, what):
    """One icon of the kit, as high as its box."""
    return el(box, what, icon=icon_id(name), icon_h=box.h)


_art = {}


def art_path(pid, max_px=640, *, S=None, box=None):
    """dk.art.path(), asked once for a picture at a size. Where the plan's picture holds no more pixels than the
    cache's 640 the library reads it from the plan again at every call for a larger box, and at_rest() lays a
    list many times: the answer is the same each time, so it is kept."""
    key = (pid, next((v for v in (640, 1280, 2560) if v >= max(box.w, box.h) * S.k - 0.5), 2560) if S is not None and box is not None else max_px)
    if key not in _art: _art[key] = art.path(pid, max_px, S=S, box=box)
    return _art[key]


_px = {}


def art_px(path):
    """(px wide, px high) of a picture file given from the repo's root, read once from its head."""
    if path not in _px:
        from PIL import Image
        from dk import shapes
        with Image.open(path if os.path.isabs(path) else os.path.join(shapes.ROOT, path)) as im: _px[path] = im.size
    return _px[path]


# ------------------------------------------------------------------ the plan's enemy files (read only)
PLAN = os.path.join(strings.REPO, 'game-plan')
_cache = {}


def _lines(name):
    if name not in _cache:
        with open(os.path.join(PLAN, name), encoding='utf-8') as f: _cache[name] = f.read().split('\n')
    return _cache[name]


def roster(shown):
    """A regular's or a named elite's card in ENEMIES-rosters.md, by its shown name: a dict of land, the three class
    words (health, damage, speed), lore and the lore's line number."""
    ls = _lines('ENEMIES-rosters.md')
    for n, line in enumerate(ls):
        if re.match(r'#### \d+\. ' + re.escape(shown) + r'( \(|$)', line):
            out = {}
            for k in range(n + 1, len(ls)):
                if ls[k].startswith('#'): break
                m = re.match(r'- Land: ([^|]+)\|.*Stats: (\w+) health, (\w+) (?:damage|cleave)[^,]*, (\w+) speed', ls[k])
                if m: out.update(land=m.group(1).strip(), health=m.group(2), damage=m.group(3), speed=m.group(4))
                m = re.match(r'- Bestiary entry: (.+)', ls[k])
                if m: out.update(lore=m.group(1).strip(), lore_line=k + 1)
            return out
    raise KeyError(f'no card for {shown} in ENEMIES-rosters.md')


def lord(shown):
    """A lord's section in ENEMIES-lords.md: the two sentences under its heading and their line number, and its
    attack cards as {letter and number: (name, line number)}."""
    ls = _lines('ENEMIES-lords.md')
    for n, line in enumerate(ls):
        if re.match(r'## .+: ' + re.escape(shown) + r'\s*$', line):
            out = {'attacks': {}}
            for k in range(n + 1, len(ls)):
                if ls[k].startswith('## '): break
                if 'lore' not in out and ls[k].strip() and not ls[k].startswith(('-', '#')): out.update(lore=ls[k].strip(), lore_line=k + 1)
                m = re.match(r'### (\w\d)\. (.+), ' + re.escape(shown), ls[k])
                if m: out['attacks'][m.group(1)] = (m.group(2), k + 1)
            return out
    raise KeyError(f'no section for {shown} in ENEMIES-lords.md')


DAMAGE_ORDER = ('Graze', 'Hit', 'Heavy', 'Crushing')          # the damage classes, weakest first
GAIT_ORDER = ('Slow', 'Walk', 'Run', 'Sprint')                # the gaits, slowest first


def lord_classes(shown):
    """P2C-97 (h): a lord's three class words, read from his data by the one rule of every entry, not typed:
    HEALTH his health class; DAMAGE the class of his strongest strike; SPEED his fastest gait between attacks.
    From ENEMIES-lords.md: the health class and the gaits of the lords' common line (`Health class Lord`, `Walk or Slow
    between marks unless listed`); a gait his own section lists `between marks` comes before the common line's; the
    strongest class the `Strike` lines of his section name. Returns ((health, damage, speed), {word: line number})."""
    ls = _lines('ENEMIES-lords.md'); at = {}
    common = next((n for n, x in enumerate(ls) if re.search(r'Health class \w+', x) and 'between marks' in x), None)
    if common is None: raise KeyError('ENEMIES-lords.md: no line states the lords\' health class and gait between marks')
    health = re.search(r'Health class (\w+)', ls[common]).group(1); at['health'] = common + 1
    start = next((n for n, x in enumerate(ls) if re.match(r'## .+: ' + re.escape(shown) + r'\s*$', x)), None)
    if start is None: raise KeyError(f'no section for {shown} in ENEMIES-lords.md')
    end = next((k for k in range(start + 1, len(ls)) if ls[k].startswith('## ')), len(ls))
    gait = lambda x: [g for g in GAIT_ORDER if re.search(r'\b' + g + r'\b[^.]*between marks', x)]
    damage = None; gaits = []
    for k in range(start + 1, end):
        if ls[k].startswith('- **Strike**'):
            for c in re.findall(r'\b(' + '|'.join(DAMAGE_ORDER) + r')\b', ls[k].split('. ')[0]):
                if damage is None or DAMAGE_ORDER.index(c) > DAMAGE_ORDER.index(damage): damage = c; at['damage'] = k + 1
        for g in gait(ls[k]): gaits.append(g); at['speed'] = k + 1
    if not gaits: gaits = gait(ls[common]); at['speed'] = common + 1
    if damage is None or not gaits: raise KeyError(f'{shown}: ENEMIES-lords.md names no strike class or no gait for him')
    return (health, damage, max(gaits, key=GAIT_ORDER.index)), at


def attacks(body):
    """The shown names of a body's attacks as the lead rules them (P2C-43 (d), P2C-61 (a), (b)): the text tool's own
    table (strings.attack_rows(), the plan's names with the ruled spelling), [(shown name, the lord's card or '')]
    in the plan's order. No name is typed in a module."""
    shown = row(body)['shown name']
    out = [(r['name'], r['code']) for r in strings.attack_rows() if r['body'] == shown]
    if not out: raise KeyError(f'no attack of {shown} in strings.attack_rows()')
    return out


_phases = {}


def lord_phases(body):
    """P2C-61 (d): the attacks a lord's entry names on each of his three phases, [[shown name, ...] x 3], by the
    ruling's rule as the text tool reads it from the fight orders (strings.lord_phases()); None for a body that is
    no lord."""
    if not _phases: _phases.update({x['lord']: x['phases'] for x in strings.lord_phases()})
    return _phases.get(row(body)['shown name'])


_widest = {}


def widest(key, style, size):
    """The tool's widest fill of a key in that style and size (measure.widest_fill), asked once."""
    k = (key, style, size)
    if k not in _widest: _widest[k] = measure.widest_fill(key, style, size)[0]
    return _widest[k]


OWN = ('the lead\'s ruling of 2:57 AM MT, Dec 2 (own words, for P2C-194; P2C-71\'s mark): a text that shows one '
       'entry\'s own value, in a pane filled anew when the entry changes, takes the lines of its own words')


class LL(w.L):
    """A line of words by key whose room also holds the key with its blanks at their longest values (what
    `python3 -m dk.measure --fit-layout --longest` reads), so a later value never outgrows the box. Both the words
    drawn and the longest are measured in the style they are drawn in (a gold line is wider than a plain one).
    own_words=True with note= (P2C-71; the lead's ruling of 2:57 AM MT, Dec 2: OWN): the line shows one entry's own
    value and takes the lines of its own words; the key's longest value is left out. far=: the same entry's words
    at the longest value they reach in place (a count at its own target), which the room then holds too."""
    def __init__(self, *a, far=None, **kw):
        super().__init__(*a, **kw); self.far = far

    def _st(self):
        return self.style or (style_for(self.role, 'dark', self.tone) if self.tone else None)

    def _both(self, S):
        if self.own.get('own_words'):                                  # measured as free words: w.L lays a key for its longest fill too
            out = [Words('free', x.text) for x in ([self.w] + ([w.words(self.far)] if self.far is not None else []))]
        else:
            out = [self.w]
            if self.w.kind == 'key' and strings.used(self.w.ref):
                out.append(Words('free', widest(self.w.ref, self._st() or style_for(self.role), S.drawn(self.role))))
        return [w.L(x, self.role, icon=self.icon, lines=self.lines, style=self._st()) for x in out]

    def width(self, S): return max(x.width(S) for x in self._both(S))

    def n(self, S, width):
        return max(max(1, lines_of(S, x.w, self.role, self.room(S, width), self._st())) for x in self._both(S))

    def word_fits(self, S, width): return all(x.word_fits(S, width) for x in self._both(S))

    def make(self, S, box, on='dark', align='left', name=None):
        """As w.L draws it; where the room is a line or more higher than the words drawn (it holds the longest value), the words
        stand at the room's top, so no empty line parts them from the line above."""
        e = super().make(S, box, on=on, align=align, name=name)
        if box.h >= S.line_h(self.role, lines_of(S, self.w, self.role, self.room(S, box.w), self._st()) + 1, self.pitch or LINE_H) - 0.5: e['valign'] = 'top'      # at the line's own pitch (round 3: a task line at pitch 1.1 stood half a line low, `list_save_a_ipad.webp`, Achievements)
        return e


def land_lesson(land_name):
    """A land page's short lesson in SCREENS-menus.md (the table under `Bestiary land pages, lords and elites`):
    (the lesson's words, the line number)."""
    for k, line in enumerate(_lines('SCREENS-menus.md')):
        c = [x.strip() for x in line.split('|')]
        if len(c) >= 6 and c[1] == land_name and c[4] and not c[4].startswith('UI'): return c[4], k + 1
    raise KeyError(f'no land page row for {land_name} in SCREENS-menus.md')


class Col:
    """Blocks one under the other in a list's own space (a w.Scroll's content): each takes the height it asks."""
    def __init__(self, S, lst, x=0, width=None, top=0):
        self.S, self.lst, self.x, self.w, self.y = S, lst, x, lst.content.w - x if width is None else width, top

    def put(self, h, make, gap=None, width=None):
        b = Box(self.x, self.y, self.w if width is None else width, h)
        self.lst.add(make(b)); self.y += h + globals()['gap'](self.lst, self.S.pad_s if gap is None else gap)     # P2C-161 (d): a gap may stand at up to twice itself
        return b

    def line(self, ln, gap=None, width=None, name=None):
        """One line of words (w.L or LL), as high as its words need in the column."""
        width = self.w if width is None else width
        return self.put(ln.h(self.S, width), lambda b: ln.make(self.S, b, name=name), gap, width)
