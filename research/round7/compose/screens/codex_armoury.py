"""Codex: Armoury (list/screens_menus.json `codex_armoury`): weapons, evolved forms, relics and fusions, and how
each is made or found. Nothing is sold here.

Plan: SCREENS-menus.md 29-30, 189, 483, 503, 564, 586; GAME-PLAN-systems.md (the weapon table); GAME-PLAN-text.md
(the `menu.codex.` keys). Rulings: RULINGS-6 Part 3 (WL, FX, M67); RULINGS-G2 G2R-13 Part 1 and Part 2 (P2-3, P2-5,
P2-13, P2-29, P2-31, P2-44, P2-52; SHARED N9; `codex_armoury Q1, Q3, Q4, Q5` in part2/menus_c.md).
Count:  python3 make.py codex_armoury --text-scale all --no-render

The view (Q3): four chips that jump the one list; in the list a `rules` head before each section but the first
(P2C-97 (d), P2C-116 (c), every shape: the lit chip names it) and the entries as picture tiles, five to a row; the chosen entry's detail in a panel of its own, under the list on the upright
phone and beside it on the other shapes.

STAND-IN after the kit switch of Dec 1 (P2C-147 (p); each names its part; the list is look/RULES.md, Stand-ins):
- the size of the detail's picture tile on the iPad and the computer: no named value yet, so S.supplies_well stands
  there (the two phones have `codex_armoury_well`: 103 pt upright, 70 pt sideways, P2-31). No part: a value the
  library names.
- the rule under the entry's name: the kit's first `divider` (kit order 2.11, not redrawn yet).
Ended by the switch: the picture tile (`well.art`, `well.art.chosen`, `well.art.locked`, `icon.padlock`), the lit
chip (`chip`), the notice's plate (`plate.notice`). The recipe's plus and arrow are the tool's glyphs and are
accepted as drawn by code (P2C-143 (c), item 78): not stand-ins.
"""
import math
import re

from dk import art, strings, tiles, widgets as w
from dk.box import Box
from dk.el import K, N, caps, el, num

from . import _codex as cx

ID = 'codex_armoury'
TITLE = 'Codex: Armoury'
SHEETS = ['UI77', 'UI42']

COLS = 5                            # MEASURED on UI77-1_m1 take 2, UI77-2_m1 take 2, UI42-1_m1, UI42-2_m1: five tiles to a row on every shape
def chips_wrap(S, heads, width):
    """P2C-97 (c), P2C-99 (d): the four section chips stand in view at once, in one row: the library's chip row of the
    twelfth stamp (the words at one size, a word of two words on two lines where it must: `Evolved` over `Forms`).
    PROPOSAL: on every shape, not the upright phone alone: the one-line row scrolled sideways on the sideways phone and
    the iPad too (MEASURED at 100%: 436 pt of chips in 324, 615 in 441).
    PROPOSAL: where the library's row does not hold one row (a larger Text size) the chips flow onto rows on the iPad
    and the computer, and on the phones they stay one row that scrolls sideways (G19, as the Bestiary's land row).
    MEASURED: the rows are 104 pt at 125% and 160 at 150% for the row's 48; on the upright phone they take the detail
    from 357 to 301 and 244 pt, on the sideways phone the list's window from 203 to 147 and 91. One answer for a
    shape and a Text size: it hangs on the four words, never on the save."""
    if not S.is_phone: return 'row'
    g = w.chips(S, Box(0, 0, width, w.chips_h(S, heads, width, wrap='row')), heads, wrap='row')
    return 'row' if g.rows == 1 else False


ROWS_UPRIGHT = 2                    # PROPOSAL: upright phone: the list's window is as high as a section's head and this many rows; the detail has the rest, so a recipe's lines are all in view. P2C-97 (d): the first section has no head, so the window shows two rows and about 0.6 of a third
INDEX_W = 0.5                       # the other shapes: the list's share of the width (MEASURED on UI77-2_m1 take 2: two panels of one width)

SECTIONS = ('weapons', 'evolved', 'relics', 'fusions')


# ------------------------------------------------------------------ the records, read from the plan
def _records():
    """The 18 weapons in the order of the systems file's weapon table, each with its element, where it comes from,
    its relic and its evolved form; and the six fusions with their two parents."""
    by_name = {strings.names.get(i)['name']: i for i in strings.names.ids() if strings.names.get(i)['table'] in ('Weapons', 'Armoury and build IDs', 'Relics')}
    evolved = {cx.row(i)['base id']: i for i in cx.ids(prefix='evolved_')}
    ws = []
    for n, line in enumerate(cx._lines('GAME-PLAN-systems.md')):
        c = [x.strip() for x in line.split('|')]
        if len(c) >= 11 and c[1].isdigit() and c[3] in ('Steel', 'Fire', 'Frost', 'Storm', 'Holy', 'Blight') and c[2] in by_name:
            wid = by_name[c[2]]; found = re.match(r'Found, (LA\d) level (\d+)', c[4])
            ws.append(dict(id=wid, element=c[3].lower(), relic='relic_' + by_name[c[9]].split('relic_')[-1], evolved=evolved[wid],
                           found=(found.group(1), int(found.group(2))) if found else None, line=n + 1))
    fus = [dict(id=i, parents=tuple(cx.row(i)['parent ids'].split(', '))) for i in cx.ids(table='Armoury and build IDs') if cx.row(i).get('fusion id') == i]
    return ws, fus


WEAPONS, FUSIONS = _records()
W = {x['id']: x for x in WEAPONS}
EVOLVED = {x['evolved']: x for x in WEAPONS}
RELICS = cx.ids(table='Relics')
FUSION = {x['id']: x for x in FUSIONS}
assert len(WEAPONS) == 18 and len(RELICS) == 12 and len(FUSIONS) == 6, (len(WEAPONS), len(RELICS), len(FUSIONS))

LISTS = {'weapons': [x['id'] for x in WEAPONS], 'evolved': [x['evolved'] for x in WEAPONS], 'relics': RELICS, 'fusions': [x['id'] for x in FUSIONS]}

REFS = {'early': cx.R6 % ('UI77-1_m1 take 2', '852x1846'), 'later_reveal': cx.R6 % ('UI77-1_m2 take 2', '852x1846')}    # the boards' painted pictures


def moments():
    def m(mid, entry, note, **state):
        fx = f' {cx.FX}: {state["fx"]}.' if state.get('fx') else ''
        d = {'id': mid, 'entry': entry, 'note': note + fx, 'state': dict({'save': 'A', 'evolved': (), 'fused': ()}, **{k: v for k, v in state.items() if k != 'shapes'})}
        if state.get('shapes'): d['shapes'] = state['shapes']
        return d
    return cx.with_refs([
        m('early', 'UI77-1, UI77-2; UI42-1, UI42-2 m1', 'Save A: no found weapon is revealed; the eight found weapons are dark tiles. Greatsword is chosen: '
          'Greatsword and Whetstone make Crimson Oath; under the recipe the next weapon to find: Not yet found, Found on Borderland Keep, Level 5.',
          select='greatsword'),
        m('later_reveal', 'UI77-1, UI77-2; UI42-1, UI42-2 m2', 'Save B: Pyre Nova and Rune Stones are revealed and not bought. Pyre Nova is chosen: its entry is shown '
          'and says where to buy it; nothing is sold here.', save='B', select='pyre_nova'),
        m('later_reveal_recipe', 'UI77-1, UI77-2; UI42-1, UI42-2 m2 (the recipe detail)', 'Save B, Greatsword chosen: Greatsword and Whetstone make Crimson Oath, '
          'with rank 5 and a chest named.', save='B', select='greatsword', evolved=('evolved_crimson_oath',), fx='Crimson Oath has been made once'),
        m('sections_scrolled', 'never drawn (SCREENS-menus.md 586)', 'Save B, the index scrolled to Relics and Fusions; Unbroken Charge is chosen: '
          'Knight\'s Lance and Iron Bulwark, both at rank 5.', save='B', select='unbroken_charge', fused=('unbroken_charge',), scroll='fusions',
          fx='Unbroken Charge has been made once'),
        m('focus_entry', 'never drawn', 'Save A, a controller in use: the focus ring on an entry of the index (Greatsword, which is chosen).',
          select='greatsword', focus='entry', device='pad'),
        m('focus_tab', 'never drawn', 'Save A, a controller in use: the focus ring on the ARMOURY tab.', select='greatsword', focus='tab', device='pad',
          shapes=['upright_phone', 'computer']),
    ], REFS)


# ------------------------------------------------------------------ what a save knows
def known(item, st):
    """True when the entry is shown; False when it is a dark shape. A found weapon is dark until it is revealed
    (SCREENS-menus.md 189); an evolved form and a fusion until they are made."""
    if item in W: return not W[item]['found'] or item in cx.SAVES[st['save']]['revealed']
    if item in EVOLVED: return item in st['evolved']
    if item in FUSION: return item in st['fused']
    return True


def on_sale(item, st):
    """A found weapon that is revealed and not bought (Save B: Pyre Nova and Rune Stones)."""
    return item in W and bool(W[item]['found']) and item in cx.SAVES[st['save']]['revealed']


def desc(item):
    if item in W: return K(f'card.weapon.{item}.desc')
    if item in EVOLVED: return K(f'card.evolved.{item}.desc')
    if item in FUSION: return K(f'card.fusion.{item}.desc')
    return K(f'card.relic.{item[len("relic_"):]}.desc')


# ------------------------------------------------------------------ parts only this screen uses
def next_to_find(st, but=None):
    """Q4 (P2-44): the next found weapon the player has not found, the first by land and level; None when none is left."""
    left = [x for x in WEAPONS if x['found'] and not known(x['id'], st) and x['id'] != but]
    return min(left, key=lambda x: (int(x['found'][0][2:]), x['found'][1]))['id'] if left else None


def well_h(S): return S.painted('codex_armoury_well') or S.supplies_well       # P2-31: 103 pt upright, 70 pt sideways (UI77-1_m1 take 2, UI77-2_m1 take 2); iPad and computer not read yet: STAND-IN there, a value the library names (no part)


def mark_w(S): return S.icon / 2 + 2 * S.pad_s          # a plus or an arrow between two tiles of a recipe, with its air


def _tile(S, box, item, st, *, show=None, tapped=True, selected=False, focus=False, label=None):
    """One thing in a picture tile (point 29). Known: in full colour. Not yet met: its silhouette with the padlock
    at the foot's centre (point 30, P2-13). show: True or False draws it lit or dark whatever the save knows (the
    form inside a base weapon's recipe is lit, Q5; the partner of a dark weapon is dark)."""
    ok = known(item, st) if show is None else show
    return w.tile(S, box, cx.art_path(item, S=S, box=tiles.pic_box(S, box)) if box.h > S.card_well else cx.art_path(item), locked=None if ok else 'unknown',
                  tapped=tapped, selected=selected, focus=focus, label=label or (N(item).text if ok else f'not met {item}'))


def grid(S, width, n):
    """One section's tiles, COLS to a row, S.gap apart (the least between two things that are tapped)."""
    return w.tile_grid(S, width, n, cols=COLS, gap=S.gap)


def list_box(S, inner):
    """The list's window: the panel's room, and into the panel's own inset the focus ring's reach at the left and
    half of the scroll bar at the right. So the tiles stand in line with the chips, and five to a row keep the
    least height of a thing that is tapped with S.gap between them on the phones (MEASURED on the upright phone:
    inside the room alone a tile is 53.5 by 51 pt, under S.row_min)."""
    r = w.ring_reach(S); s = S.scroll_w / 2
    return Box(inner.x - r, inner.y, inner.w + r + s, inner.h)


def index(S, box, st):
    """The list's panel: the four chips, then the four sections as one list that scrolls (Q3). The lit chip is the
    section at the window's top."""
    panel = w.panel(S, box, name='list panel'); inner = panel.inner; sel = st['select']
    heads = [K(f'menu.codex.section_{sec}') for sec in SECTIONS]
    wrap = chips_wrap(S, heads, inner.w)
    cb, lb = inner.cut_top(w.chips_h(S, heads, inner.w, wrap=wrap), S.gap)
    tops = {}; at = {}

    def fill(lst):
        cw = lst.content.w; y = 0
        lst.heads = tuple(f'section {sec}' for sec in SECTIONS[1:])      # P2C-186 (b): a section's head never stands alone at the list's foot (cx._cuts() tells these heads by name; seen alone on round 3, `later_reveal_ipad.webp`)
        for sec, head in zip(SECTIONS, heads):
            tops[sec] = y
            if sec != SECTIONS[0]:                                 # P2C-97 (d), P2C-116 (c): no head over the first section on any shape (the lit chip names it); the three later heads stay
                lst.add(w.section_head(S, Box(0, y, cw, w.strip_h(S)), head, form='rules', name=f'section {sec}')); y += w.strip_h(S) + cx.gap(lst, S.gap)
            items = LISTS[sec]; plan = grid(S, cw, len(items)); more = cx.gap(lst, plan.gap) - plan.gap      # P2C-161 (d) (2): the gaps grow, up to twice, where whole rows then fill the window
            for i, (cell, item) in enumerate(zip(plan.cells(Box(0, y, cw, 0)), items)):
                cell = Box(cell.x, cell.y + (i // plan.cols) * more, cell.w, cell.h)
                at[item] = cell; ok = known(item, st)
                lst.add(plan.tile(cell, cx.art_path(item), selected=item == sel, focus=st.get('focus') == 'entry' and item == sel,
                                  locked=None if ok else 'unknown', label=N(item).text if ok else f'not met {item}'))
            y += plan.height + more * (-(-len(items) // plan.cols) - 1) + cx.gap(lst, S.pad)
        most = max(0, lst.height() - lst.b.h); c = at[sel]; lst.keep = (c.y, c.y1)      # settle(): the chosen entry stays whole in view
        if st.get('scroll'): lst.offset = min(most, tops['relics'])      # where the list stood: Relics at the top; settle() then takes the shortest move to a place where the chosen entry is whole in view
    lst = cx.at_rest(S, list_box(S, lb), fill, ring=True, name='list')
    lit = max(i for i, sec in enumerate(SECTIONS) if tops[sec] <= lst.offset + 0.5)
    return [panel, w.chips(S, cb, heads, selected=lit, wrap=wrap, name='sections'), lst]


def index_h(S, width):
    """Upright phone: the height of the list's panel: the chips, a section's head and ROWS_UPRIGHT rows (the split
    stands, P2C-97 (d): where the first section has no head, its room shows more of the third row)."""
    iw = width - 2 * S.panel_in; plan = grid(S, iw - S.scroll_w / 2 - S.pad_s - w.ring_reach(S), 18); whole = math.floor(ROWS_UPRIGHT)
    rows = plan.height_of(whole) + S.gap + (ROWS_UPRIGHT - whole) * plan.cell_h
    heads = [K(f'menu.codex.section_{sec}') for sec in SECTIONS]
    return math.ceil(2 * S.panel_in + w.chips_h(S, heads, iw, wrap=chips_wrap(S, heads, iw)) + S.gap + w.strip_h(S) + S.gap + rows)


def group(S, col, head, things, lines, st, name):
    """A recipe in a box of its own, its `pill` head astride the top rail (point 33): three picture tiles in a line
    with a plus and an arrow between them, each a link to its entry (plan line 483); under them the lines, centred.
    things: (id, show) for the two parts and what they make; show as _tile() takes it."""
    over = w.section_pill_h(S) / 2; top = max(S.panel_in, over + S.pad_s / 2); iw = col.w - 2 * S.panel_in; step = mark_w(S)
    th = min(S.card_well, math.floor((iw - 2 * step) / 3 / w.WELL_ASPECT * 2) / 2); tw = w.well_w(S, th)
    if th < S.art_min: raise cx.LayoutError(f'{name}: three tiles and two marks do not hold in {iw:g} pt')
    hs = [ln.h(S, iw) for ln in lines]; h = over + top + th + S.pad_s + sum(hs) + S.panel_in

    def make(b):
        box = Box(b.x, b.y + over, b.w, b.h - over); out = [w.panel(S, box, name=f'{name} box'), w.section_head(S, box, head, form='pill', rail=True, name=f'{name} head')]
        x = box.x + S.panel_in + (iw - 3 * tw - 2 * step) / 2; y = box.y + top; sign = S.icon / 2
        for i, (item, show) in enumerate(things):
            if i:
                out.append(cx.icon(S, Box(x + S.pad_s, y + (th - sign) / 2, sign, sign), 'arrow' if i == 2 else 'plus', f'{name} {"arrow" if i == 2 else "plus"}')); x += step
            out.append(_tile(S, Box(x, y, tw, th), item, st, show=show, label=f'{name} link {i + 1}')); x += tw
        y += th + S.pad_s
        for i, (ln, lh) in enumerate(zip(lines, hs)):
            e = ln.make(S, Box(box.x + S.panel_in, y, iw, lh), align='center', name=f'{name} line {i + 1}'); y += lh
            # a line whose room holds a longer value than it draws, with a line after it: the words stand at the room's foot,
            # so the recipe and `Rank 5 and a chest` read as one and the spare line lies under the form's name
            if 0 < i < len(lines) - 1 and e.get('valign') == 'top': e['valign'] = 'bottom'
            out.append(e)
        return out
    col.put(h, make, gap=S.pad)


def _unmade(hint): return [w.L(K('menu.codex.unmet'), 'name', tone='plain', lines=2), w.L(K(hint), 'body', lines=4)]


def evolve_group(S, col, weapon, st, of):
    """Weapon and relic make the evolved form (Q5). In a base weapon's recipe the form is lit and named, with the
    recipe and `Rank 5 and a chest`. The form's own entry, until it is made once: its silhouette and the hint. A
    found weapon that is still dark keeps its relic and its form dark too."""
    x = W[weapon]; seen = known(weapon, st); lit = seen and (known(x['evolved'], st) or of != x['evolved'])
    things = [(weapon, None), (x['relic'], seen or of == x['relic']), (x['evolved'], lit)]
    lines = ([w.L(N(x['evolved']), 'name', lines=2),
              cx.LL(K('menu.codex.recipe_evolve', weapon=N(weapon), relic=N(x['relic'])), 'body', tone='bold', lines=4, own_words=True, note=cx.OWN),
              w.L(K('menu.codex.rank_note'), 'body', tone='bold', lines=2)] if lit else _unmade('menu.codex.hint_evolve'))
    group(S, col, K('menu.codex.section_evolved'), things, lines, st, f'evolve {weapon}')


def fuse_group(S, col, fusion, st, of):
    """Two weapons make the fusion: its silhouette and the hint until it is made once (Q5); then its name and the
    recipe. A weapon that is still dark does not name its partner."""
    f = FUSION[fusion]; made = known(fusion, st); dark = of in W and not known(of, st)
    things = [(p, False if (dark and p != of) else None) for p in f['parents']] + [(fusion, None)]
    lines = ([w.L(N(fusion), 'name', lines=2),
              cx.LL(K('menu.codex.recipe_fuse', weapon_a=N(f['parents'][0]), weapon_b=N(f['parents'][1])), 'body', tone='bold', lines=4, own_words=True, note=cx.OWN)]
             if made else _unmade('menu.codex.hint_fuse'))
    group(S, col, K('menu.codex.section_fusions'), things, lines, st, f'fuse {fusion}')


def _where(item):
    land, level = W[item]['found']
    return K('menu.codex.found_where', land=N(land), level=num(level))


def dark_card(S, col, item, st):
    """Q4 (P2-44): the next weapon to find, on a row plate: its silhouette with the padlock, an upright hairline,
    `Not yet found` over where it is found, the pair in `lock` (P2-3: the first line bright, the place in the
    second ink). A tap chooses that weapon's dark cell."""
    th = S.card_well; tw = w.well_w(S, th); hair = 2 * S.pad_s; ww = col.w - 2 * w.row_side(S) - tw - hair
    lines = [w.L(K('menu.codex.unmet'), 'lock', lines=2), cx.LL(_where(item), 'lock', tone='dim', lines=4)]
    lh = sum(ln.h(S, ww) for ln in lines); h = 2 * w.row_in(S) + max(th, lh)

    def make(b):
        c = b.inset(w.row_side(S), w.row_in(S)); tb, rest = c.cut_left(tw, 0); hb, wb = rest.cut_left(hair, 0)
        kids = [_tile(S, tb.centre(h=th), item, st, show=False, tapped=False, label='next to find picture'),
                w.rule(S, hb, across=False, name='next to find hairline'), w.lines(S, wb.centre(h=lh), lines, valign='top', name='next to find words')]
        return el(b, 'row next to find', role='row', part='plate.row', children=kids)
    col.put(h, make, gap=S.pad)


_beside = {}


def _head_beside(S, side):
    """True where the head of EVERY entry the Armoury can show holds its words at the picture's right in `side` pt:
    each of the 54 names in capitals and the name of an entry not met, every word whole; each description; the line
    that says where a dark weapon is found. Counted from the catalogue, not from the entry in view, so the head
    takes one form on a shape at a Text size (PART2-CORRECTIONS-1 section C)."""
    k = (S.name, S.text_scale, round(side, 1))
    if k not in _beside:
        every = [i for ids in LISTS.values() for i in ids]
        ls = [w.L(K('menu.codex.entry_name', item_caps=caps(N(i))), 'head', tone='gold', lines=3) for i in every]
        ls += [w.L(K('menu.codex.unmet'), 'head', tone='gold', lines=3)] + [w.L(desc(i), 'body', lines=8) for i in every]
        ls += [cx.LL(_where(i), 'lock', lines=4) for i in W if W[i]['found']]
        _beside[k] = all(x.word_fits(S, side) for x in ls)
    return _beside[k]


def entry_head(S, col, item, st):
    """The chosen entry's head: its picture tile at the left; at its right the name in `head`, gold; the rule with
    a diamond; a weapon's material on the small pill; what it does in `body`. Where a word of any entry's name does not
    hold beside the picture (_head_beside), the picture stands over the words, for every entry alike."""
    ok = known(item, st); th = well_h(S); tw = w.well_w(S, th)
    name = w.L(K('menu.codex.entry_name', item_caps=caps(N(item))) if ok else K('menu.codex.unmet'), 'head', tone='gold', lines=3)   # P2C-43 (c)
    text = w.L(desc(item), 'body', lines=8) if ok else None
    if not ok and item in W and W[item]['found']: text = cx.LL(_where(item), 'lock', lines=4)
    kind = K(f'card.element.{W[item]["element"]}') if ok and item in W else None
    side = col.w - tw - S.pad
    beside = _head_beside(S, side); ww = side if beside else col.w          # one form for a shape and a Text size, never by the entry (section C)

    under = 0 if beside else S.pad_s / 2          # centred words: the pill stands under the rule's diamond, so it keeps clear of it

    def words_h():
        return name.h(S, ww) + S.divider_h + ((under + w.kind_pill_h(S) + S.pad_s / 2) if kind else 0) + (text.h(S, ww) if text else 0)

    def words(b, align):
        out = []; nb, b = b.cut_top(name.h(S, ww), 0); out.append(name.make(S, nb, align=align, name='entry name', valign='bottom'))   # the room holds the longest name; a short one stands on its rule, the air over it
        db, b = b.cut_top(S.divider_h, 0); out.append(w.divider(S, db, name='entry rule'))
        if kind:
            _, b = b.cut_top(0, under); kb, b = b.cut_top(w.kind_pill_h(S), S.pad_s / 2); out.append(w.kind_pill(S, kb, kind, align=align, name='entry material'))
        if text: out.append(text.make(S, b.top(text.h(S, ww)), align=align, name='entry words'))
        return out
    pic = lambda b: _tile(S, b, item, st, tapped=False, label=f'{N(item).text if ok else "not met"} picture')
    if beside:
        col.put(max(th, words_h()), lambda b: [pic(b.left(tw).top(th)), words(Box(b.x + tw + S.pad, b.y, side, b.h).top(words_h()), 'left')], gap=S.pad)
    else:
        col.put(th, lambda b: pic(b.centre(w=tw)), gap=S.pad_s)
        col.put(words_h(), lambda b: words(b, 'center'), gap=S.pad)


def detail(S, box, item, st):
    """The chosen entry in its panel: the head; the line that a revealed weapon is on sale, on the notice plate
    (P2-5; no coin and no price: nothing is sold here); the recipes it is part of, each in its own box; and, under
    an entry the player knows, the next weapon to find (Q4)."""
    panel = w.panel(S, box, name='detail panel'); ok = known(item, st)

    def fill(lst):
        col = cx.Col(S, lst)
        entry_head(S, col, item, st)
        if ok and on_sale(item, st):
            words = K('menu.codex.found_on_sale')
            # P2C-143 (s), item 109: the flat skin `plate.notice` (P2C-4), not the lesson's: the line teaches nothing and waits for nobody
            col.put(w.notice_h(S, words, col.w, lines=2, skin='notice'), lambda b: w.notice(S, b, words, lines=2, skin='notice', name='revealed'), gap=S.pad)
        evolves = [item] if item in W else [EVOLVED[item]['id']] if item in EVOLVED else [x['id'] for x in WEAPONS if x['relic'] == item]
        fuses = [f['id'] for f in FUSIONS if item in f['parents']] if item in W else [item] if item in FUSION else []
        for wid in evolves: evolve_group(S, col, wid, st, item)
        for fid in fuses: fuse_group(S, col, fid, st, item)
        nxt = next_to_find(st, but=item) if ok else None
        if nxt: dark_card(S, col, nxt, st)
    return [panel, cx.at_rest(S, panel.inner, fill, name='detail')]


# ------------------------------------------------------------------ the screen
def build(S, m):
    st = m['state']; save = cx.SAVES[st['save']]
    if st.get('device') and S.is_touch: S = S.using(device=st['device'])
    scr, room = cx.shell(S, f'{TITLE}, {m["id"]}', ID, cx.ARMOURY, save['wallet'], focus_tab=st.get('focus') == 'tab')
    if S.is_upright: ib, db = room.cut_top(index_h(S, room.w), S.gap)
    else: ib, db = room.across([math.floor(room.w * INDEX_W - S.pad / 2), None], S.pad)
    scr.add(index(S, ib, st))
    scr.add(detail(S, db, st['select'], st))

    scr.propose(f'Upright phone: the list\'s window is as high as a section\'s head and {ROWS_UPRIGHT:g} rows of tiles and its bar says that it scrolls; '
                'the detail has the rest of the height, so the chosen entry and every line of its first recipe are in view; it scrolls where more follows. '
                'The first section has no head on any shape, the lit chip names it (P2C-97 (d), P2C-116 (c)), so on the upright phone two rows '
                'and about 0.6 of a third are in view.')
    scr.propose('The four section chips stand in view at once in one row on every shape (P2C-97 (c) names the upright phone; the one-line '
                'row scrolled sideways on the sideways phone and the iPad too): the words at one size, `Evolved` over `Forms` where the row '
                'asks. At a larger Text size, where they do not hold one row: on the iPad and the computer the chips flow onto rows (the '
                'library\'s rule); on the phones they stay one row that scrolls sideways (G19; taken, P2C-116 (b); the lit chip is brought whole into view), because the rows take 56 and 112 pt from '
                'the detail on the upright phone and from the list on the sideways phone (203 to 147 and 91 pt).')
    scr.propose('A recipe is three picture tiles in a line with a plus and an arrow, as painted; the name of what is made stands under '
                'the line in `name`, then the recipe and `Rank 5 and a chest` in `body` Bold, centred. A name inside each tile, under its '
                'picture, holds on no shape at `name` (MEASURED: a word of a name is wider than 48 pt, 86 pt, 191 px), and a name under a '
                'tile\'s rim is not a ruled place (third list, 19 (a)).')
    scr.propose('The line `Revealed. Buy it in the Store or Loadout.` stands on the notice plate (P2-5): a pill holds one short count, '
                'and the sentence takes two lines at a larger Text size.')
    scr.propose('The next weapon to find (Q4) stands under the detail of every entry the player knows, not under Greatsword alone; '
                'under a dark entry it is left out, as that entry says where it is found itself.')
    scr.propose('A found weapon that is still dark keeps its relic, its evolved form and its fusion partner dark too. Why: a reveal '
                'stays a reveal.')
    return scr.layout()
