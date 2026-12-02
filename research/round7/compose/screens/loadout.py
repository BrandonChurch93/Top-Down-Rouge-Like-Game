"""The Loadout (list id `loadout`; SCREENS-menus.md lines 21 to 22, 481, 500, 509, 544, 560; RULINGS-6 Part 3: WL, FX,
M44 to M47; RULINGS-G2 G2R-13 Part 1, points 18, 27, 29, 30, 33, its lists of corrections, G2R-13a, Part 2:
P2-3, P2-36, P2-47, P2-52, its corrections P2C-8, P2C-16, P2C-28, P2C-43, P2C-45 (h) to (n), P2C-95, which
completes (h), (j), (k), and P2C-113 (a), which completes (m): found weapons two side by side where they hold
at 100%, found_pair()).
What rides out, shown large on the page; the rider's row with the way to the Outfitter; the mounts, the starters and
the found weapons, each group on the thin frame `box.block` with its head at the frame's top left or at the row's
side (P2C-45 (j)); one line inside the mount group that names the mount in focus; RIDE OUT. The head, the preview
and RIDE OUT do not scroll. iPad and computer: nothing scrolls at 100%; the starters' form gives first, then the
mount tiles down to their floor (fit_wide). Sideways phone (P2C-95 (a)): the nine mounts in one row at the touch
floor, the pickers' column as wide as that row asks, the figure in the rest; the column scrolls, and the rider's
row, the whole mount group and the starters' top stand in view at rest. Upright phone: the column scrolls where
it does not hold with the preview at its least. A mount tile is as wide as its row gives (P2C-95 (b)); the tiles
show heads cut from the things' own pictures until portraits are drawn (P2C-95 (c); HEAD_AT, STAND-IN).
Run:  python3 make.py loadout --text-scale all
"""
import math, os

from dk import art, chrome, shapes, strings, tiles, widgets as w
from dk.box import Box, Fr
from dk.chrome import Screen
from dk.el import F, K, LayoutError, N, el, icon_id, nest, num, part, r05

ID = 'loadout'
TITLE = 'Loadout'
SHEETS = ['UI73', 'UI38']           # Round 6 UI73-1 to UI73-4, which follow Round 5 UI38-1 to UI38-4

# The plan gives the Loadout no layout table (LR-U15). The sizes are the library's named values; the few numbers
# below say what stands where, each with its source.
PANES = (4, 5)                      # PROPOSAL: sideways phone, iPad, computer: the preview's pane to the pickers' pane, 4 to 5 (Round 5 UI38-1, -2, -4: preview left, pickers right)
# P2-47, P2C-9: the upright preview's least height and its height over a scrolling column are the library's named
# values `S.loadout_preview_min` (120) and `S.loadout_preview` (150, Round 6 UI73-3_m2).
MOUNT_COLS = (9, 5, 3)              # the nine mounts stand nine in a row (Round 5 UI38-1), five over four (Round 6 UI73-3_m1) or three by three, the first whose tile at the well's shape is S.row_min high or more; the sideways phone: nine in a row (Round 5 UI38-4; P2C-95 (a))
STARTER_COLS = 4                    # the four starters stand four in a row, as painted (part2/SHARED.md N10; G2R-13 fourth list, point 25)

R6 = '/home/user/workspace/r6_drafts/references/drafts/round-6/clean/Rouge lite Game - Round 6 '   # the board's reference pictures (upright phone), read from git
REF_A = R6 + 'UI73-3_m1 take 2 - Clean - 934x1684.webp'
REF_B = R6 + 'UI73-3_m2 take 2 - Clean - 852x1846.webp'

# The saves the list names (SCREENS-menus.md lines 456, 457, 544). Greatsword and Destrier are equipped in both; no
# lord is beaten in either; the look is the default (line 456).
SAVES = {
 'A': dict(wallet=1997, land='LA1', level=4, owned=('greatsword', 'mount_destrier'), revealed=(), lords=(),
           weapon='greatsword', mount='mount_destrier', look='armour_default'),
 'B': dict(wallet=4825, land='LA1', level=10, owned=('greatsword', 'mount_destrier'), revealed=('pyre_nova', 'rune_stones'), lords=(),
           weapon='greatsword', mount='mount_destrier', look='armour_default'),
}
LOOK_ART = {'armour_default': 'knight'}      # STATED art_index.json: KN1-1 is also the picture of armour_default


def moments():
    A = 'Save A: wallet 1,997, Borderland Keep, Level 4'

    def mo(mid, entry, note, ref=None, shapes=None, **state):
        d = {'id': mid, 'entry': entry, 'state': dict({'save': 'A', 'at': None}, **state), 'note': note}
        if ref: d['ref'] = ref
        if shapes: d['shapes'] = shapes
        return d
    return [
        mo('save_a', 'Land view, START on Level 4',
           f'{A}. Greatsword and Destrier equipped; three starters at 200; Found weapons empty. Rider, mounts, starters and found weapons are '
           f'all open; where they are higher than their room the column scrolls, and the preview and RIDE OUT do not', ref=REF_A),
        mo('locked_mount_focus', 'Loadout, the White Hart tile tapped or focused',
           f'{A}. The line inside the mount panel names the White Hart, locked, Beat The Gloaming Queen, no price; the preview and RIDE OUT '
           f'do not change (M46)', ref=REF_A, at='mount_ninth', ring='at'),
        mo('save_b_found', 'Land view, START on Level 10',
           'Save B: wallet 4,825, Level 10. Found weapons: Pyre Nova and Rune Stones, each coin 400 and BUY, in a box of their own, apart '
           'from the starters. Where the column scrolls it is scrolled to its end, with the scroll bar',
           ref=REF_B, save='B', scroll='end'),
        mo('upright_second_picker', 'Loadout, the column scrolled to the starters',
           f'{A}. The list wrote this moment for one picker at a time (M45). With every picker open (part2/menus_b.md, loadout 3 (c)) it '
           f'shows the column scrolled until the starters are in view, the Knight\'s Lance tapped',
           shapes=['upright_phone'], at='knight_lance', ring='at'),
        mo('picker_scrolled', 'Loadout, the ninth mount focused',
           f'{A}. The ninth mount (Gryphon) in view and focused; the line inside the mount panel names it and its lock',
           shapes=['upright_phone', 'sideways_phone'], at='mount_gryphon', ring='at'),
        mo('focus_ride_out', 'Loadout with a controller, D-pad down from the pickers',
           f'{A}. The ring is on RIDE OUT; the line inside the mount panel keeps the worn mount',
           ring='ride', device='pad'),
    ]


# ------------------------------------------------------------------ the things, read from the catalogue
def _row(item): return strings.names.get(item)['row']


def _table(name): return [i for i in strings.names.ids() if strings.names.get(i).get('table') == name]


def price(item):
    """The price in the catalogue's own words (GAME-PLAN-catalogue.md owns it), as a whole number."""
    return int(_row(item)['price (gold)'].replace(',', ''))


def _lord(land):
    """The lord of a land (`LA7`): the row of that land's table whose role is Lord."""
    for i in strings.names.ids():
        r = strings.names.get(i)
        if (r.get('table') or '').startswith(land + ':') and r['row'].get('kind and role') == 'Lord': return i
    raise KeyError(f'no lord for {land}')


def standing(item, save):
    """Where a mount or a weapon stands in a save: ('equipped',), ('owned',), ('price', gold) or ('lord', lord id)."""
    if item in (save['weapon'], save['mount']): return ('equipped',)
    if item in save['owned']: return ('owned',)
    by = _row(item)['opened by']
    if by.startswith('First clear'):
        land = by.split()[2]
        return ('owned',) if land in save['lords'] else ('lord', _lord(land))
    return ('price', price(item))


def mounts(): return [i for i in _table('Stable') if i.startswith('mount_')]
def starters(): return [i for i in _table('Weapons') if _row(i)['opened by'].endswith('starter')]
def found(save): return [i for i in _table('Weapons') if i in save['revealed']]
def armours(): return _table('Armour')


def deed_line(S, words, lines=1, icon=None):
    """The deed that wins a locked thing, in the role `lock`, in the bright ink (P2-3)."""
    return w.L(words, 'lock', icon=icon, lines=lines)


def place_line(S, words, lines=1):
    """Where that deed is done, in the role `lock`, in the second ink (P2-3)."""
    return w.L(words, 'lock', tone='dim', lines=lines)


def state_line(S, s, role='fine', lines=2, price_role='count'):
    """A thing's state in words: Equipped, Owned, coin and price, or its lock line (LR243)."""
    if s[0] == 'equipped': return w.L(K('menu.loadout.equipped'), role, tone='gold')
    if s[0] == 'owned': return w.L(K('menu.loadout.owned'), role)
    if s[0] == 'price': return w.L(K('menu.store.price', price=num(s[1])), price_role, tone='gold', icon='coin')
    return w.L(K('menu.loadout.mount_lock', lord=N(s[1])), role, tone='dim', icon='padlock', lines=lines)


# ------------------------------------------------------------------ the head: Back, title and wallet over the painting (point 27)
def _wallet_of(head): return next(e for e in head if e.get('name') == 'wallet')


def title_head(S, scr, title, coins):
    """The head of a view painted without a bar (point 27; the Loadout and the Outfitter): Back as the arrow box, the
    title in `title` with a short rule at each side where the row has the room, the wallet's plate at the right
    (rule WL; part2/SHARED.md S9; part2/menus_b.md, loadout 2). The library's header with bar=False.
    Returns (the head, the same head with the wallet at its longest value)."""
    head = scr.add(chrome.header(S, title, coins=coins, bar=False))
    t = head.title
    # The rules are kept or dropped by the shape and the Text size, never by the wallet's figure: their room is
    # counted with the wallet at its longest value (the placeholder table's price).
    far = chrome.header(S, title, coins=int(strings.placeholders()['price'].replace(',', '')), bar=False)
    room = min(far.title.x - (head.row.x + S.iconbox + S.pad), _wallet_of(far).b.x - S.pad - far.title.x1) - S.pad_s
    rw = min(room, 3 * S.pad_s + t.w / 2)
    if rw >= 2 * S.pad_s and abs(far.title.x - t.x) < 0.5:
        scr.add(w.rule(S, Box(t.x - S.pad_s - rw, t.y, rw, t.h), name='title rule 1'),
                w.rule(S, Box(t.x1 + S.pad_s, t.y, rw, t.h), name='title rule 2'))
    return head, far


def header(S, scr, save):
    """The Loadout's head (M47): the head of title_head(), and the land and level under the title in `small`.
    Returns the room under it."""
    head, far = title_head(S, scr, K('menu.loadout.title'), save['wallet']); t = head.title
    line = w.L(K('menu.main.land_line', land=N(save['land']), level=num(save['level'])), 'small')
    left = head.row.x + S.iconbox + S.pad; right = _wallet_of(far).b.x - S.pad
    if line.need(S, right - left) == 1:      # under the title, between Back and the wallet at its longest
        lw = min(right - left, line.width(S)); lb = Box(min(max(t.cx - lw / 2, left), right - lw), t.y1, lw, line.h(S, lw))
    else:                                    # its longest fill does not hold on one line there: under the row, across the page
        lb = Box(head.row.x, max(t.y1, head.row.y1), head.row.w, line.h(S, head.row.w))
    scr.add(line.make(S, lb, align='center', name='land and level'))
    top = max(head.body.y, lb.y1 + S.pad_s / 2)
    return Box(head.body.x, top, head.body.w, head.body.y1 - top)


# ------------------------------------------------------------------ the preview: rider, mount and weapon as one (M44)
def cap_room(S):
    """The room a turn arrow's cap takes under the arrow (the library's)."""
    return w.turn_cap_room(S)


def key_legend(S, within, turns):
    """The caps legend at the foot of the page, at the left, when keys or a controller were used last (M25): Back,
    and the plinth's turns where the turn arrows do not carry their caps themselves. .rest is the room above it;
    on touch it draws nothing and takes no room."""
    items = [({'keys': '[', 'pad': ('LT', 'cap.trigger')}, K('menu.remap.turn_plinth_left')),
             ({'keys': ']', 'pad': ('RT', 'cap.trigger')}, K('menu.remap.turn_plinth_right'))] if turns else []
    return chrome.legend(S, items + [({'keys': 'Esc', 'pad': ('B', 'cap.round')}, K('menu.common.back'))], within)


class Low(LayoutError):
    """The preview is too low for its turn arrows: the screen is laid again another way (the caps in the legend)."""


def turning(S, inner, pid, caps, name):
    """The library's turning preview (line 509): the figure on its plinth, a turn arrow in its box at each lower
    corner, each with its cap under it when keys or a controller were used last (M25). Low is raised where the room
    does not hold an arrow with its cap; the screen is then laid again with caps=False and the legend names the keys."""
    if not w.turning_fits(S, inner, caps):
        raise Low(f'the preview\'s figure has {inner.w:g} by {inner.h:g} pt: too low for its turn arrows' + (' with their caps' if caps else ''))
    return w.turning(S, inner, pid, caps=caps, name=name)


def preview(S, box, save, caps=True):
    """What rides out, on the turning plinth (SCREENS-menus.md lines 481, 509): the rider in the look, on the mount,
    with the weapon in hand, standing on the page with no frame (Round 6 UI73-3), a turn arrow at each lower
    corner. It changes when a thing is equipped, never when a thing is focused (M46).
    ART OWED: the rider in this look on this mount with this weapon in hand (KN1-1 stands in: Knight's Plate on the
    Destrier, but the hand holds a lance where Save A rides with the Greatsword, line 481); the painted hall behind
    the figure. The plinth is the kit's (order 3.32 `plinth`, loaded Dec 1): no stand-in since the kit switch."""
    return turning(S, box, LOOK_ART.get(save['look'], save['look']), caps, 'preview rider, mount and weapon')


# ------------------------------------------------------------------ the tiles' pictures: heads (P2C-95 (c))
# STAND-IN. ART OWED: ten head portraits (the nine mounts, the knight's helm), as Round 5 UI38 and Round 6 UI73-3
# paint the tiles. Until they are drawn a tile shows a box cut from the thing's own passed picture: a mount's head
# and neck, the rider's helm and shoulders. Each box is (left, top, right, foot) in shares of the picture's width
# and height, read by the writer from the picture. PROPOSAL: the ten boxes.
HEAD_AT = {
    'mount_destrier':       (0.57, 0.24, 0.86, 0.60),
    'mount_giant_boar':     (0.61, 0.32, 0.91, 0.72),
    'mount_war_wolf':       (0.66, 0.36, 0.93, 0.77),
    'mount_aurochs':        (0.65, 0.34, 0.94, 0.71),
    'mount_sabre_cat':      (0.62, 0.35, 0.88, 0.69),
    'mount_war_bear':       (0.67, 0.40, 1.00, 0.72),
    'mount_wingless_drake': (0.65, 0.32, 0.96, 0.61),
    'mount_ninth':          (0.75, 0.06, 0.97, 0.52),
    'mount_gryphon':        (0.63, 0.30, 0.90, 0.64),
    'knight':               (0.43, 0.07, 0.65, 0.42),
}
HEAD_SAID = 'STAND-IN: the head is cut by a box from the thing\'s own picture (P2C-95 (c)); art owed: its head portrait'
CACHES = (640, 1280, 2560)          # the art cache's sizes (dk/art.py), the long side in px


def _px(path):
    """(px wide, px high) of a picture of the art cache."""
    from PIL import Image
    with Image.open(path if os.path.isabs(path) else os.path.join(shapes.ROOT, path)) as im: return im.size


def head_art(S, pid, room):
    """(the picture's path, its crop in the file's px or None) for a tile whose picture's room is `room`.
    A thing of HEAD_AT shows its box whole, at the room's centre, and round the box what of the picture the
    room's shape takes in, so no tile shows a bare side (P2C-95 (b), (c)); the crop never leaves the picture. A
    thing with no box (a look with no portrait box) is laid whole. The file is the smallest of the art cache
    that draws the crop at its own pixels or under, up to what the source has (RULINGS-5 L14)."""
    at = HEAD_AT.get(pid)
    if not at or room.w < 1 or room.h < 1: return art.path(pid), None
    for px in CACHES:
        path = art.path(pid, max_px=px); iw, ih = _px(path)
        bw, bh = (at[2] - at[0]) * iw, (at[3] - at[1]) * ih; k = room.w / room.h
        cw, ch = (bw, bw / k) if bw / bh >= k else (bh * k, bh)             # the box, grown to the room's shape
        if cw > iw: cw, ch = iw, iw / k
        if ch > ih: cw, ch = ih * k, ih
        cx = min(max(0, (at[0] + at[2]) / 2 * iw - cw / 2), iw - cw); cy = min(max(0, (at[1] + at[3]) / 2 * ih - ch / 2), ih - ch)
        if room.w / cw * S.k <= 1.001: break
    return path, [round(cx), round(cy), round(cw), round(ch)]


def headed(S, t, pid, said=False):
    """A library tile `t` laid with the picture of `pid`: its picture shows the thing's head (HEAD_AT), filling
    the picture's room. said: this tile carries the STAND-IN sentence (one a group)."""
    path, crop = head_art(S, pid, t.pic)
    if crop:
        pic = next(k for k in t['children'] if k.get('picture'))
        pic['picture'], pic['crop'], pic['fit'] = path, crop, 'cover'
        if said: pic['note'] = HEAD_SAID
    return t


# ------------------------------------------------------------------ a group: its frame and its head (P2C-45 (j))
GROUP_FRAME = 'box.block'     # P2C-45 (j): the thin frame `box.block` takes the row plate's place when it lands. P2C-143 (c),
                              # sheet item 58: `plate.stat` at block size ends the `box.block` stand-in, and nothing stands in
                              # after it. Before Part B the groups stood on `plate.row`.


def grp_in(S):
    """From the edge of a group's frame to what it holds, over and under (G2R-6: the frame's band and its air)."""
    return w.frame_in(S, GROUP_FRAME)


def grp_side(S):
    """From the left and the right edge of a group's frame to what it holds: S.pad, or grp_in(S) where that is
    more (G2R-12 (a), as the row plate's side)."""
    return max(S.pad, grp_in(S))


HEADS = ('menu.loadout.rider', 'menu.loadout.mount', 'menu.loadout.starter')


def side_w(S):
    """One width for the heads that stand at a row's left side, the widest of the three words, so what stands
    beside them lines up down the column (the library's w.section_head_w)."""
    return w.section_head_w(S, [K(k) for k in HEADS])


def head_h(S):
    """A head at the frame's top left: the library's `lead` form, its line in `section` and the air under it."""
    return w.section_head_h(S, 'lead')


def group_h(S, body_h, side):
    """The height of a group whose content is body_h high: the frame's inset over and under, and the head's
    line where the head stands at the top left."""
    return 2 * grp_in(S) + body_h + (0 if side else head_h(S))


def group_w(S, width, side, hw=None):
    """The width a group that wide leaves its content: the frame's side insets, and the side head's column
    (side_w(S) wide, or hw)."""
    return width - 2 * grp_side(S) - (((hw or side_w(S)) + S.pad) if side else 0)


def group(S, box, word, side, name, framed=True, mid=None, hw=None):
    """A group of the Loadout (P2C-45 (j)): the thin frame (GROUP_FRAME, `box.block`), its content the frame's
    insets from the edge (grp_in over and under, grp_side at the sides), and its head, the library's
    w.section_head:
    side=False: form 'lead', at the frame's top left, its rule to the right of it (Round 6 UI73-3);
    side=True: form 'side', at the row's left side, in a column side_w(S) wide (or hw), at mid height of the
      content's first `mid` pt (left out: of all of it).
    framed=False: no frame and no inset (the four starters across the upright phone, which do not hold inside it).
    Returns (the elements, the content's box)."""
    inner = box.inset(grp_side(S), grp_in(S)) if framed else box
    out = [part(box, GROUP_FRAME, name=name)] if framed else []
    if side:
        head = w.section_head(S, Box(inner.x, inner.y, inner.w, mid if mid is not None else inner.h), word, form='side',
                              width=hw or side_w(S), name=f'head {name}')
        return out + [head], Box(head.rest.x, inner.y, head.rest.w, inner.h)
    head = w.section_head(S, inner, word, form='lead', name=f'head {name}')
    return out + [head], Box(inner.x, head.foot, inner.w, inner.y1 - head.foot)


# ------------------------------------------------------------------ the blocks of the column. Each: (elements, height) at x, y, width
def _rider_plan(S, width):
    """The rider's row in a group that wide: (the side head's column or 0, the content's width, OUTFITTER's width,
    the tile's height and width, the words' column, OUTFITTER beside the words).
    The wide shapes: RIDER at the row's left side (P2C-45 (j)) where OUTFITTER then still holds at the row's
    trailing end: in the column the three heads share (side_w), else in a column as wide as its own word asks.
    Else, and on the upright phone: RIDER over the look's name, its rule to the right, beside the picture, as
    painted (Round 6 UI73-3_m1), which takes no width from the words. Ruled: P2C-95 (a), (e). OUTFITTER is `second` at its least
    width, at the row's trailing end where the words' column then holds the longest word of every armour's name
    (any may be worn); else under the words, across the group (P2C-45 (l))."""
    bw = w.button_w(S, K('menu.loadout.outfitter'), 'second')
    th = S.art_min; tw = tiles.tile_w(th)
    for side in ((side_w(S), w.section_head_w(S, K('menu.loadout.rider')), 0) if not S.is_upright else (0,)):
        cw = group_w(S, width, bool(side), side); col = cw - tw - S.pad_s - bw - S.pad_s
        beside = col > 0 and all(w.L(N(i), 'name', lines=2).word_fits(S, col) for i in armours())
        if beside: break
    if not beside: col = cw - tw - S.pad_s
    return side, cw, bw, th, tw, col, beside


def rider_row(S, x, y, width, save):
    """RIDER, the look that is worn, and the way to the Outfitter. The row is read; the button is pressed. The look
    changes in the Outfitter, never on this screen, so the row is as high as the worn look's name asks.
    ART OWED: a portrait of the rider (art_index.json, portrait_rule). STAND-IN: the tile shows the helm and
    shoulders, cut by a box from the look's own picture (P2C-95 (c); HEAD_AT)."""
    side, cw, bw, th, tw, col, beside = _rider_plan(S, width)
    name = w.L(N(save['look']), 'name', lines=2); eq = w.L(K('menu.loadout.equipped'), 'fine', tone='gold')
    hh = 0 if side else head_h(S)
    wh = hh + name.h(S, col) + eq.h(S, col)
    rh = max(th, wh, S.second_h if beside else 0)
    bh = rh + (0 if beside else S.pad_s + S.second_h)
    h = 2 * grp_in(S) + bh
    box = Box(x, y, width, h); inner = box.inset(grp_side(S), grp_in(S))
    if side: out, inner = group(S, box, K('menu.loadout.rider'), True, 'rider', mid=rh, hw=side)
    else: out = [part(box, GROUP_FRAME, name='rider')]
    row = inner.top(rh)
    look = LOOK_ART.get(save['look'], save['look'])
    out.append(headed(S, w.tile(S, Box(row.x, row.cy - th / 2, tw, th), art.path(look), tapped=False, label='rider'), look, said=True))     # P2C-95 (c): the helm and shoulders
    cb = Box(row.x + tw + S.pad_s, row.cy - wh / 2, col, wh)
    if not side:
        hb, cb = cb.cut_top(hh, 0); out.append(w.section_head(S, hb, K('menu.loadout.rider'), form='lead', name='head rider'))
    nb, eb = cb.cut_top(name.h(S, col), 0)
    bb = Box(row.x1 - bw, row.cy - S.second_h / 2, bw, S.second_h) if beside else Box(inner.x, inner.y1 - S.second_h, inner.w, S.second_h)
    return out + [name.make(S, nb, name='worn look'), eq.make(S, eb, name='worn look state'),
                  w.button(S, bb, K('menu.loadout.outfitter'), 'second')], h


def _mount_state(S, thing, save):
    """A mount's state in words: `Equipped`, `Owned`, or the deed that wins it (`Beat Castellan Vane`)."""
    st = standing(thing, save)
    if st[0] == 'lord': return K('menu.loadout.mount_lock', lord=N(st[1]))
    return K('menu.loadout.equipped' if st[0] == 'equipped' else 'menu.loadout.owned')


def _mount_line(S, thing, save):
    """The focus line on one line (P2C-16, P2C-43 (a)): `menu.loadout.mount_line`, the mount's name, the bullet, its
    state, in the role `lock`, in the bright ink. No place line and no padlock: the tile carries the padlock."""
    return w.L(K('menu.loadout.mount_line', mount=N(thing), state=_mount_state(S, thing, save)), 'lock')


def _mount_pair(S, thing, save):
    """The focus line on two lines (P2C-43 (a)): the name over the state, no mark between, both in `lock`;
    `Equipped` in gold, the rest in the bright ink. The key of the one line is not drawn."""
    st = standing(thing, save)
    return w.L(N(thing), 'lock'), w.L(_mount_state(S, thing, save), 'lock', tone='gold' if st[0] == 'equipped' else None, lines=2)


def _mount_line_side(S, width, save):
    """True where the focus line is one line (P2C-43 (a); P2C-45 (n)): where the line of every one of the nine
    holds in that width at this Text size. One form for the nine on a shape and a Text size, by this count."""
    return all(_mount_line(S, i, save).width(S) <= width + 0.01 for i in mounts())


class FreeTiles:
    """Wordless picture tiles as wide as their row gives and `high` pt high, where that is not the well's own
    shape (P2C-95 (a), (b)): nine in a row at the touch floor on the sideways phone; five over four on the iPad,
    lower than the well's shape so that nothing scrolls. Read as the library's plan is: .cols .rows .n .gap
    .tile_w .tile_h .height, .cells(box), .tile(cell, ...).
    The tile is the library's code-drawn tile (its low form with no words under the picture: rim and ground by
    code in the colours of well.art, STAND-IN, K: well.art is a fixed piece and takes no other shape)."""
    def __init__(self, S, width, n, cols, high):
        self.S, self.width, self.n, self.cols, self.gap = S, width, n, cols, S.gap
        self.rows = (n + cols - 1) // cols
        self.tile_w = self.cell_w = (width - self.gap * (cols - 1)) / cols
        self.tile_h = self.cell_h = high
        self.height = r05(self.rows * high + (self.rows - 1) * self.gap)
        self._noted = set()

    def cells(self, box):
        return Box(box.x, box.y, self.width, 0).grid(self.cols, cell_h=self.cell_h, gap=self.gap, n=self.n)

    def tile(self, cell, art=None, *, selected=False, focus=False, locked=None, label=None):
        note = {k for k in ('low', locked) if k and k not in self._noted}; self._noted |= note
        return w.tile(self.S, cell, art, whole=True, selected=selected, focus=focus, locked=locked,           # the library's part since its fourteenth stamp
                      label=label, note={'locked' if k == locked else k for k in note})


def mount_cols(S, gw):
    """The columns of the nine mounts across gw pt. The sideways phone: nine in one row, as painted (Round 5
    UI38-4; P2C-95 (a)). Else of MOUNT_COLS the first whose tile, at the well's own shape, is as high as a tapped
    thing's floor (S.row_min) or more."""
    if S.is_phone and not S.is_upright: return MOUNT_COLS[0]
    for c in MOUNT_COLS:
        if w.tile_grid(S, gw, len(mounts()), cols=c).tile_h >= S.row_min - 0.01: return c
    return MOUNT_COLS[-1]


def mount_row_w(S):
    """The width the nine mounts ask in one row with each tile at the touch floor (P2C-95 (a)): nine of S.touch
    and the gaps between them."""
    n = len(mounts())
    return n * S.touch + (n - 1) * S.gap


def _mount_tiles(S, gw, cols, cap=None, more=0):
    """The plan of the nine mount tiles in `cols` columns across gw pt. Every tile is as wide as its row gives
    (P2C-95 (b)). It is the kit's tile at the well's own shape where that is as high as a tapped thing's floor
    (S.row_min) or more and its rows take no more than `cap` pt in all; else as high as cap leaves each row, never
    under the floor (P2C-45 (h) 3; P2C-95 (a): 48 by 52 on the sideways phone)."""
    full = w.tile_grid(S, gw, len(mounts()), cols=cols)
    if full.tile_h >= S.row_min - 0.01 and (cap is None or full.height <= cap + 0.01):
        # more: every row higher by that (P2C-161 (d) (2): "the rows grow, their height first", column())
        return FreeTiles(S, gw, len(mounts()), cols, full.tile_h + more) if more else full
    high = full.tile_h if cap is None else min(full.tile_h, math.floor((cap - (full.rows - 1) * full.gap) / full.rows * 2 + 0.02) / 2)
    return FreeTiles(S, gw, len(mounts()), cols, max(S.row_min, high) + more)


def _mount_parts(S, width, save, cap=None, more=0):
    """The mount group's plan across that width. The head stands at the row's left side where the nine then stand
    in one row with tiles at their floor or more (P2C-45 (j)), else at the top left; on the sideways phone at the
    top left (P2C-95 (a): the row is as wide as the column, and a side head would take its width from the figure)."""
    side = not S.is_upright and not S.is_phone and mount_cols(S, group_w(S, width, True)) == MOUNT_COLS[0]
    gw = group_w(S, width, side); cols = mount_cols(S, gw)
    plan = _mount_tiles(S, gw, cols, cap, more)
    one = _mount_line_side(S, gw, save); l1 = S.line_h('lock')
    nh, sh = (l1, 0) if one else (l1, max(_mount_pair(S, i, save)[1].h(S, gw) for i in mounts()))
    bh = plan.height + S.pad_s + nh + sh
    return dict(side=side, gw=gw, plan=plan, one=one, nh=nh, sh=sh, h=group_h(S, bh, side), over=group_h(S, bh, side) - plan.height)


def mount_panel(S, x, y, width, save, at, ring, where, cap=None, more=0):
    """The nine mounts as picture tiles in the catalogue's order, in one group (P2C-45 (j)). Each tile is as wide
    as its row gives and shows the mount's head and neck (P2C-95 (b), (c); HEAD_AT). The worn one has the gold
    rim and a gold tick badge at its upper right (P2C-28); a locked one stands in full colour with the padlock
    at the centre of its picture's foot (point 30; P2C-8). No tile carries a name or a word: one line under the
    tiles, inside the group, names the mount in focus, or the worn mount when no other has the focus: its name,
    the bullet, and its state or the deed that wins it, on one line (P2C-16, P2C-43 (a); loadout 4). Where the
    longest of the nine does not hold on one line in the group, the name stands over the state, one form for the
    nine. Its room is kept at one height.
    cap: the most the tiles' rows may take in all; the tiles give down to their floor (P2C-45 (h) 3).
    more: every row of tiles higher by that, where the column's rest position asks it (P2C-161 (d) (2); column())."""
    ids = mounts(); p = _mount_parts(S, width, save, cap, more); plan = p['plan']; h = p['h']; where['mount rows'] = plan.rows; where['mount tile h'] = plan.tile_h - more
    where['mount pitch'] = plan.tile_h + plan.gap
    out, body = group(S, Box(x, y, width, h), K('menu.loadout.mount'), p['side'], 'mount group', mid=plan.height)
    for n, (cell, i) in enumerate(zip(plan.cells(Box(body.x, body.y, body.w, plan.height)), ids)):
        s = standing(i, save); where[i] = cell
        out.append(headed(S, plan.tile(cell, art.path(i), selected=s[0] == 'equipped', focus=ring and i == at,
                                       locked='known' if s[0] == 'lord' else None, label=f'mount {N(i).text}'), i, said=n == 0))
        if s[0] == 'equipped': out.append(w.tick_badge(S, cell))            # the library's (STAND-IN, K: the kit has no tick badge)
    shown = at if at in ids else save['mount']
    lb = Box(body.x, body.y + plan.height + S.pad_s, body.w, p['nh'] + p['sh'])
    if p['one']: out.append(_mount_line(S, shown, save).make(S, lb, name='mount in focus'))
    else:
        n, s = _mount_pair(S, shown, save)
        out += [n.make(S, lb.top(p['nh']), name='mount in focus'), s.make(S, lb.bottom(p['sh']), name='mount in focus state')]
    if at in ids: where['line of', at] = Box(lb.x, where[at].y, lb.w, lb.y1 - where[at].y)      # the tile in focus down to its line
    where['mount group'] = Box(x, y, width, h); where['mount tiles'] = (body.y, plan.height)
    return out, h


def _starter_lines(S, i, save):
    return [w.L(N(i), 'fine', lines=2), state_line(S, standing(i, save), price_role='fine')]


STARTER_FORMS = ('tall', 'low', 'wide')


def starter_plan(S, width, save, form='tall', high=None):
    """(plan, the head at the side, framed) for the four starters in a group that wide, or None where the form
    does not hold there. The forms, in the order they give (P2C-45 (h) 2):
    'tall': tall tiles, four in a row (ruling 25): the picture, the name under it in `fine` with two lines' room
      in every tile (part2/SHARED.md N10), `Equipped` or coin and price under the name in `fine`, inside the rim.
    'low': low tiles, four in a row, `high` pt high (the Store's form): a lower picture with the same words under
      it, the picture half of the room inside the rim or more (point 19 (d)); None where it would be less.
      high=None: at the least height that keeps the picture that half.
    'wide': wide tiles two by two, the name in `small` Bold and the state at the picture's right.
    Four in a row: the head at the row's left side where the form holds beside it (the wide shapes; (j)), else at
    the top left. Where four tall tiles do not hold inside the plate's inset and do hold across the group's whole
    width (the upright phone at 100%: `Greatsword` asks 348 pt of the 349), they stand across it with no frame,
    under the same head."""
    ids = starters(); lines = [_starter_lines(S, i, save) for i in ids]
    if form == 'wide':
        try:
            return w.tile_grid(S, group_w(S, width, False), len(ids), cols=2, names=[N(i) for i in ids], name_at='right', name_role='small',
                               lines=[[state_line(S, standing(i, save), price_role='fine')] for i in ids]), False, True
        except LayoutError: return None

    def plan(gw):
        try:
            if form == 'tall':
                p = w.tile_grid(S, gw, len(ids), cols=STARTER_COLS, name_at='under', tall=True, lines=lines)
                return p if p.tall else None
            p = w.tile_grid(S, gw, len(ids), cols=STARTER_COLS, name_at='under', high=high or S.row_min, lines=lines)
            return p if high is None or p.tile_h <= high + 0.01 else None
        except LayoutError: return None
    for side in ((True, False) if not S.is_upright else (False,)):
        p = plan(group_w(S, width, side))
        if p: return p, side, True
    p = plan(width)
    return (p, False, False) if p else None


def starter_fall(S, width, save):
    """The starters where four tall tiles hold in no way (a word too wide at a Text size): the library's plan as
    it comes back, wide tiles in two columns or in one (25 (c2)), under the head at the top left."""
    ids = starters()
    return w.tile_grid(S, group_w(S, width, False), len(ids), cols=STARTER_COLS, name_at='under', tall=True,
                       lines=[_starter_lines(S, i, save) for i in ids]), False, True


def starter_h(S, width, save, form='tall', high=None):
    got = starter_plan(S, width, save, form, high)
    if not got: return None
    plan, side, framed = got
    return group_h(S, plan.height, side) - (0 if framed else 2 * grp_in(S))


def starter_panel(S, x, y, width, save, at, ring, where, form='tall', high=None):
    """The four starters in their group (P2C-45 (j)). The worn one has the gold rim and reads `Equipped`; one that
    is not owned shows coin and price and no BUY word (line 481)."""
    ids = starters(); plan, side, framed = starter_plan(S, width, save, form, high) or starter_fall(S, width, save)
    h = group_h(S, plan.height, side) - (0 if framed else 2 * grp_in(S))
    out, body = group(S, Box(x, y, width, h), K('menu.loadout.starter'), side, 'starter group', framed=framed)
    wide = form == 'wide' and plan.name_at == 'right'
    for cell, i in zip(plan.cells(Box(body.x, body.y, body.w, plan.height)), ids):
        where[i] = cell; ls = _starter_lines(S, i, save)
        kw = dict(name=N(i), lines=ls[1:]) if wide else dict(lines=ls)
        out.append(plan.tile(cell, art.path(i), selected=standing(i, save)[0] == 'equipped',
                             focus=ring and i == at, label=f'starter {N(i).text}', **kw))
    return out, h


def findable(): return [i for i in _table('Weapons') if i not in starters()]


def _found_name(i):
    """A found weapon's name as a tile's name is drawn: cream (P2C-25 (c)); its tile is read and never in focus."""
    return w.L(N(i), 'name', style=tiles.name_style())


def found_pair(S, inner_w, cols=2):
    """The found weapons two side by side, as painted (Round 5 UI38-4; P2C-45 (m), P2C-113 (a)): the picture at the
    left, and at its right the name over coin, price and BUY. It stands where the pair holds in half the width at
    Text size 100%, counted for every weapon that can be found and the placeholder table's price, so the answer is
    one for a shape and never a save's; at 125% and 150% the weapons stand one under the other (found_plan()).
    cols=1: the same form one under the other, as wide as the room, at any Text size (found_box() asks it where
    found_plan() falls to tall tiles under the preview).
    Returns None, or (the tile's width, its height, the width it asks, the price line's width, BUY's width).
    The form is the Loadout's alone and is laid here from the library's parts: the wide tile with no words (its
    rim, its ground and its picture's square), the name's line, the price line, `w.button` in its touch space."""
    if S.text_scale != 1 and cols == 2: return None
    bw = w.button_w(S, K('menu.store.buy'), 'small', True)
    far = state_line(S, ('price', int(strings.placeholders()['price'].replace(',', '')))).width(S)
    name = max(_found_name(i).width(S) for i in findable())
    words_h = S.line_h('name', 1) + w.tap_h(S, S.small_h)          # the name's one line over BUY's touch space
    th = words_h                                                    # then with the rim, whose reach is read from the tile's height
    for _ in range(3): th = math.ceil(2 * (words_h + 2 * tiles.wide_rim(S, th))) / 2
    inner = tiles.wide_boxes(S, Box(0, 0, 1000, th))[0]
    asks = 2 * tiles.wide_rim(S, th) + inner.h + S.pad_s + max(name, far + S.pad_s + bw)          # the picture's square is as high as the room inside the rim
    cw = r05((inner_w - S.gap) / 2 - 0.25) if cols == 2 else inner_w          # cols=1: the same form, one under the other (found_box())
    return (cw, th, asks, far, bw) if asks <= cw + 0.01 else None


def found_plan(S, inner_w, fs):
    """The found weapons one under the other, each with BUY as the `small` gold button at its kind's size. The
    library's wide tile in one column: the picture at the leading edge, the name beside it, coin and price, then
    BUY at the trailing end (G2R-13 fourth list, point 25 (e): the one-row form stands in one column only). Where
    a word of a name does not hold in the wide tile's name room at a Text size (the library's stop), the tall
    tile, two in a row, with BUY at its foot (point 25 (a), (e))."""
    bw = w.button_w(S, K('menu.store.buy'), 'small', True)
    lines = [[state_line(S, ('price', price(i)))] for i in fs]; names = [N(i) for i in fs]
    try:
        plan = w.tile_grid(S, inner_w, len(fs), cols=1, names=names, lines=lines, name_at='right', foot=w.tap_h(S, S.small_h), foot_w=bw, tapped=False)
    except LayoutError:
        plan = w.tile_grid(S, inner_w, len(fs), cols=2, names=names, lines=lines, name_at='under', tall=True, foot=w.tap_h(S, S.small_h), foot_w=bw, tapped=False)
    return plan, lines


def found_box(S, x, y, width, save, at, ring, where):
    """Found weapons, in a box of their own with the `pill` head astride its top rail (point 33), apart from the
    starters and always drawn (line 481), on the thin frame as the groups are (P2C-45 (j)): each found weapon with
    its picture, its name, coin and price and BUY, two side by side where found_pair() holds (an odd last one
    alone at the left at the pair's width), else one under the other; with none, the plan's one line. The tile
    is read; BUY is pressed and takes the focus."""
    iw = width - 2 * grp_side(S); fs = found(save); pair = found_pair(S, iw) if fs else None
    over = w.section_pill_h(S) / 2; top = max(grp_in(S), over + S.pad_s / 2)          # the pill's lower half, then the content
    if not fs:
        note = w.L(K('menu.store.found_none'), 'small', tone='dim', lines=2); ch = max(note.h(S, iw), S.row_min)
    else:
        cols = 2
        if not pair:
            plan, lines = found_plan(S, iw, fs); ch = plan.height
            # PROPOSAL of Project Planner (mail of Dec 2, 2:57 AM MT): "P2C-113 (a)'s form in one column on the iPad at 150%
            # (the preview 292.5 by 200.5)". Seen on round 3: the plan fell to tall tiles two in a row (G2R-13 point 25
            # (a), (e)), 395 pt high under a preview of 170 by 116.5. Asked where the found box stands under the preview
            # (not on a phone, whose found box lies in the scrolling column); by count the iPad at 150% alone.
            if plan.tall and not S.is_phone: pair = found_pair(S, iw, 1); cols = 1
        if pair:
            cw, th = pair[:2]; rows = (len(fs) + cols - 1) // cols; ch = rows * th + (rows - 1) * S.gap
    h = over + top + ch + grp_in(S)
    box = Box(x, y + over, width, h - over)
    cy = box.y + top; cx = box.x + grp_side(S)
    out = [part(box, GROUP_FRAME, name='found weapons'), w.section_head(S, box, K('menu.store.found_heading'), form='pill', rail=True)]
    if not fs:
        out.append(note.make(S, Box(cx, cy, iw, ch), align='center', name='found none'))
        return out, h
    if pair:
        cw, th, _, far, bw = pair; name_h = S.line_h('name', 1); tap = w.tap_h(S, S.small_h)
        for k, i in enumerate(fs):
            cell = Box(cx + (k % cols) * (iw - cw), cy + (k // cols) * (th + S.gap), cw, th); where[i] = cell
            t = tiles.tile(S, cell, art.path(i), name_at='right', tapped=False, label=f'found {N(i).text}', note=True if k == 0 else False)
            wb = tiles.wide_boxes(S, cell)[2].centre(h=name_h + tap)
            nb, rb = wb.cut_top(name_h)
            gw = far + S.pad_s + bw; g = Box(r05(rb.cx - gw / 2), rb.y, gw, rb.h)          # coin, price and BUY, one group under the name's middle
            bb, pb = g.cut_right(bw, S.pad_s)
            out += [t, _found_name(i).make(S, nb, align='center', name=f'found name {N(i).text}'),
                    state_line(S, ('price', price(i))).make(S, pb, align='right', name=f'found price {N(i).text}'),
                    w.button(S, bb, K('menu.store.buy'), 'small', gold=True, focus=ring and i == at, name=f'BUY {N(i).text}')]
        return out, h
    for cell, i, ls in zip(plan.cells(Box(cx, cy, iw, ch)), fs, lines):
        t = plan.tile(cell, art.path(i), name=N(i), lines=ls, label=f'found {N(i).text}'); where[i] = cell
        out += [t, w.button(S, t.foot, K('menu.store.buy'), 'small', gold=True, focus=ring and i == at, name=f'BUY {N(i).text}')]
    return out, h


# What the window's foot may take from the gap under it, in whole points: nothing. A tile cut at the window's
# foot is a touch rectangle and RIDE OUT stands one gap under the window; the tool asks the least gap between
# two touch rectangles there (rules.json gap_min, which is S.gap). MEASURED by the tool on round 2, upright
# phone at 125%: with 6 pt taken the gap was 2 pt (asked >= 8).
FOOT_GIVE = lambda S: 0
# What the upright preview gives of its painted height where the column scrolls under it. PROPOSAL of Project
# Planner (mail of Dec 1, 9:31 PM MT): "the preview gives 10 pt on the upright phone at 125%". With the foot one
# whole gap over RIDE OUT the first starter tile cut at rest showed 9 pt of its 56 there (a third is 18.67) and the
# foot rose to a bare band of 34 pt; with these 10 pt it shows a third. Given only where the foot would rise at
# the painted height (his "5 layouts": with a controller's hint row under RIDE OUT the column's gaps fill the
# window at the painted height, and 10 pt more would open a band of 28 pt there; MEASURED on the trial, 9:34 PM MT).
# Never under S.loadout_preview_min (P2-47).
#
# At 100% (PROPOSAL of Project Planner, mail of Dec 2, 2:57 AM MT): "The preview gives 13.5 pt, so the starters' second line
# stands whole over `RIDE OUT`." Seen on round 3, upright phone with a controller (the caps legend under RIDE OUT
# takes 16 pt of the column): the foot cut the starters' second line at half, 112 pt of the tiles' 125.5 in view.
# Given only where, at the list's first place, the foot cuts a line of words and with these points cuts none.
PREVIEW_GIVE = lambda S: 10 if S.is_upright and S.text_scale == 1.25 else 13.5 if S.is_upright and S.text_scale == 1 else 0


def column(S, box, blocks, st, at, name='pickers', rest=True, grow=None, give=0):
    """The blocks, one under the other, in a list that scrolls where they are higher than its room (the bar's room
    is kept free only then: w.fitted). The list is scrolled to its end (scroll='end'), or no further than brings
    the thing in focus into view. rest=False: the window's foot stays where the column's room ends, whatever it
    cuts at rest (the one case is named where it is called). grow: the one-item list the mount block reads for
    what each row of its tiles gains or loses. give: the whole points the window's foot may take from the gap
    under it (P2C-147 (j); P2C-186 (e): "6 pt or less, in whole points, from the 8 pt gap, 2 left")."""
    where = {}; gap = [S.gap]; tops = []; tail = [0]
    end = st.get('scroll') == 'end'

    def fill(lst):
        where.clear(); y = 0; del tops[:]
        for blk in blocks:
            tops.append(y); els, h = blk(0, y, lst.content.w, where); lst.add(els); y += h + gap[0]
        if tail[0]: lst.add(el(Box(0, y - gap[0], lst.content.w, tail[0]), BARE, note=BARE_SAID + '. ' + END_SAID))
        lst.settle()                                        # stamp 23: the window fixes its foot from the rows as they stand (no sliver of a line of words); its height is read from lst.window from here on
        if end: lst.offset = max(0, lst.height() - lst.b.h)      # given at the room's end stop: the library moves it to the window's (dk/README.md: "an offset given at the old end stop is moved to the new one"; it stops a larger one)
        elif at in where:
            bring(S, lst, where[at], S.shows_focus and st.get('ring') == 'at', also=where.get(('line of', at)))      # a mount: its line under the tiles is in view with it
    # The window keeps no room of its own for a focus ring: every thing that takes the focus stands inside a
    # group, the frame's inset from its edge, which is more than the ring's reach (G2R-7). The groups then
    # stand edge to edge with RIDE OUT.
    # P2-52: the window is cut at its top and its foot only (the library's list), so the ring and the glow of a tile
    # that stands at the window's side are drawn whole.
    lay = lambda: w.fitted(S, box, fill, name=name)
    lst = lay()
    rows = where.get('mount rows'); th = where.get('mount tile h'); halves = lambda v: [h / 2 for h in range(1, int(v * 2 + 0.001) + 1)]

    def lift(was, wider=0, low=0, mt=where.get('mount tiles'), pitch=where.get('mount pitch')):
        """The list as it was laid, read with every gap between its blocks `wider` and every row of mount tiles
        `low` lower (under 0: higher), without laying it again: (how far a thing at that box lies lower, how much
        higher the content is). A lay costs a text fit of every block; the search below reads many."""
        def by(b):
            d = wider * (sum(1 for t in was if t <= b.y + 0.01) - 1)
            if low and rows and b.y >= mt[0] - 0.01:
                d -= low * (rows if b.y >= mt[0] + mt[1] - 0.01 else min(rows - 1, int((b.y - mt[0] + 0.01) // pitch)))
            return d
        return by, wider * (len(was) - 1) - (low * rows if low and rows else 0)
    up = rest_foot(S, lst, GROUP_FRAME) if rest else 0     # P2C-147 (j), P2C-186 (b): what the window's foot cuts at rest
    if up:
        # P2C-161 (d): "there is never a bare band under the last whole row ... the rows grow, their height first and
        # then their gaps up to twice the gap ... The window's foot moves only by what is left after that, a few
        # points." P2C-186 (b): "the gaps between the blocks grow as P2C-161 (d) lets them, until nothing of it shows."
        # The column's rows are groups of three kinds whose tiles' sizes are ruled (P2C-95 (a), (b)). So, in this
        # order (PROPOSAL of the writer for the order: the ruled sizes stand wherever the gaps alone do it):
        # 1. the gaps between the groups grow, by the least that leaves nothing cut short, up to twice the gap;
        # 2. the few points that show a third of the cut row, at the gap as it was, the least of each in this order:
        #    the whole points the foot may take from the gap under it, a gap lower by two points or less (P2C-147
        #    (j): "the writer moves the window's foot or a gap by the few points that takes"), the mount tiles' rows
        #    lower by 6% or less ((d) (1): "if lowering every row's height by 6% or less makes the cut row show a
        #    third, the rows take that height"), never under a tapped thing's floor;
        # 3. (d) (2): the mount tiles' rows grow, each by the least that leaves nothing cut short and by no more
        #    than the gap (PROPOSAL of the writer for the bound: a row gains what a gap may gain), at the widest
        #    gap of 1;
        # 4. the foot is raised only where none of these does it.
        # Since stamp 23 a plan is read by how far the foot would stand over the room's end with it: what the window's
        # own foot rule takes (no sliver of a line of words) and what the third then takes, together. A plan holds
        # where that is nothing; where none holds, the plan that leaves the lowest band stands.
        was = list(tops); tried = [(up + lst.rise, (0, 0, 0))]

        def read(wider=0, low=0, deeper=0):
            lf = lift(was, wider, low); u = rest_foot(S, lst, GROUP_FRAME, lift=lf, deeper=deeper) + lst.b.h - _win_h(lst, lf)
            tried.append((u, (wider, low, deeper))); return u
        best = (up + lst.rise, 0); plan = None
        for more in halves(S.gap):
            u = read(more)
            if u < best[0] - 0.01: best = (u, more)
            if not u: break
        if not best[0]: plan = (best[1], 0, 0)
        if plan is None:
            lows = [0] + ([v for v in halves(0.06 * th) if th - v >= S.row_min - 0.01] if grow is not None and rows else [])
            plan = next(((-less, low, t) for low in lows for less in [0] + halves(2) for t in range(0, int(give) + 1)
                         if not read(-less, low, t)), None)
        if plan is None and grow is not None and rows:
            plan = next(((best[1], -high, 0) for high in halves(S.gap) if not read(best[1], -high)), None)
        if plan is None: plan = min(tried, key=lambda q: q[0])[1]
        gap[0] = S.gap + plan[0]
        if grow is not None: grow[0] = -plan[1]
        if plan[2]: box = box.top(box.h + plan[2])
        lst = lay(); up = rest_foot(S, lst, GROUP_FRAME)       # read again as laid
        # The order with the window's own foot (PROPOSAL of Project Planner for P2C-193, STATED by dk/README.md as ruled
        # Dec 1, 10:57 PM MT): "the sliver first, then the third. (1) The window fixes its foot (`settle()`). (2) The
        # module keeps P2C-161 (d) in the room that remains ... (3) The module asks the window once more; if the foot
        # rises again it counts once more in the lower room, two turns at most. (4) Where both still do not hold, the
        # sliver rule governs and the layout's `note` says so in plain words."
        for turn in (1, 2):
            if not up: break
            box = box.top(lst.window.h - up); lst = lay(); up = rest_foot(S, lst, GROUP_FRAME)
        if up: lst.add(el(Box(0, 0, lst.content.w, 1), 'the third does not hold', note=THIRD_SAID))
    at_end = max(0, lst.height() - _win_h(lst))            # the end stop of the window as it is settled
    # Seen on round 3: a top that top_clear() passes may still show the glow of a chosen tile that lies wholly over
    # it, a group's foot rail alone, or the last points of a row of pictures (_end_shows()).
    clear = lambda v, level=None: top_clear(S, lst, move=False, level=level, lift=(lambda b: 0, v))
    end_clear = lambda v, level=None: clear(v, level) and not _end_shows(S, lst, v, GROUP_FRAME)
    if end and at_end > 0.01 and not end_clear(0):
        # The list's end is a place of rest and the window's top never cuts through letters there: the content ends
        # with a tail of bare ground under the last block, the least that sets the top cut between two things or
        # out of every line of words, less than the height of the thing the cut runs through (BARE_SAID).
        cut = [q for q in _spans(lst.kids, 'plate', GROUP_FRAME) if q[0] + 0.26 < at_end < q[1] - 0.26]
        row = max((q[1] - q[0] for q in cut), default=0) or S.row_min      # a top that cuts nothing and shows a glow: less than a row's floor
        t = next((v for v in halves(row) if v < row - 0.01 and end_clear(v)), None)
        # Where the gap or less more sets the cut between two things, the tail is that: no sliver of a tile's foot
        # under the window's top. Where a glow or a rail shows there, on by the least that shows neither: the
        # reach and one gap at most.
        t2 = t and next((v for v in halves(row) if t <= v <= t + S.gap + 0.01 and v < row - 0.01 and clear(v, 'plate')), None)
        if t2 and not end_clear(t2, 'plate'):
            t2 = next((v for v in halves(row) if t2 < v <= t2 + S.gap + w.ring_reach(S) + 0.01 and v < row - 0.01 and end_clear(v, 'plate')), None)
        if t2: t = t2
        if t: tail[0] = t; lst = lay()
    return lst


def _end_shows(S, lst, more=0, frame=None):
    """What a player sees under the window's top at the list's end, with `more` of tail, that top_clear() passes
    (seen on round 3's pictures, the Loadout's save_b_found and the Outfitter's grid_scrolled):
    'glow': a chosen thing lies wholly over the top and its glow reaches down into view, a gold smear with no tile
    (sideways phone, 150%: the top stood on the chosen starter's foot). The glow's figure is the list's own room
    for ring and glow alike, w.ring_reach() (BRING_SAID's 7 pt).
    'rail': the top stands inside a group's frame (part `frame`) under the last thing of that group, so the
    frame's foot rail shows alone (P2C-186 (b) has the same for a head alone at the foot).
    'speck': the top cuts a picture or an icon and shows under a third of its height: a row of specks over the
    names (sideways phone, 125%: 3.5 pt of 102.5), the feet of a row of tiles (upright phone, 100%: 5.5 of 44.5;
    the Outfitter's computer, 100%: 16 of 94), the foot of the tick badge (iPad, 125%: 7 of 24). PROPOSAL of the
    writer: at the end stop a picture or an icon cut by the window's top shows a third of its height or more, or
    nothing, as P2C-147 (j) has it for the thing cut by the foot at rest.
    None where none of them shows."""
    top = max(0, lst.height() + more - _win_h(lst))
    if top < 0.01: return None
    tops = [e for e in lst.kids if 'box' in e and e['box'][3] > 1 and not str(e.get('name', '')).startswith(_AIR)]
    for e in tops:
        y0 = e['box'][1]; y1 = y0 + e['box'][3]
        if str(e.get('effect') or '').startswith('glow') and y1 - 0.01 <= top < y1 + w.ring_reach(S) - 0.01: return 'glow'
        if frame and e.get('part') == frame and y0 + 0.01 < top < y1 - 0.01 and not any(
                q is not e and q.get('part') != frame and q['box'][1] >= y0 - 0.01 and q['box'][1] + q['box'][3] <= y1 + 0.01 and q['box'][1] + q['box'][3] > top + 0.01
                for q in tops): return 'rail'

    def walk(e, y):
        b = e.get('box')
        if not b: return False
        y0 = y + b[1]
        if (e.get('picture') or e.get('icon')) and 'size' not in e and y0 + 0.01 < top < y0 + b[3] - 0.01 and (y0 + b[3] - top) / b[3] < 1 / 3 - 1e-6: return True
        return any(walk(c, y0) for c in e.get('children') or ())
    return 'speck' if any(walk(e, 0) for e in lst.kids) else None


THIRD_SAID = ("NOT BOTH (P2C-193 (ab) (4)): after two more counts the sliver rule and the third do not both hold at this window's foot, so the "
              "sliver rule governs: no line of words is cut under half its capitals and the row the foot cuts at rest shows under a third")
BARE = "bare ground at the list's end"
BARE_SAID = ("PROPOSAL of Project Planner (mail of Dec 1, 7:45 PM MT, going into P2C-193): at the end stop the list's content ends "
             "with a tail of bare ground under the last row wherever, without it, the top would cut through letters; the "
             "least that sets the top cut between two rows or in a plate's padding, less than one row's height")
END_SAID = ("PROPOSAL of the writer (round 3 read, Dec 2): at the end stop the window's top also shows no glow of a chosen tile that lies "
            "wholly over it, no group's foot rail alone, and of a picture or an icon it cuts a third of the height or more, or nothing")
_AIR = ('ring room', 'bare ground')      # what is laid in a list and is no thing: the ring's room under the last row, the tail at the end


def _spans(kids, level, frame=None, by=None):
    """What a window's top may not cut, as (top, foot) in the list's own space. level 'plate': every thing laid
    in the list but a group's frame, so that the cut falls between two things. level 'letters': every line of
    words, at any depth (a thing's children lie in its box); the lines of one thing are one span, so that the cut
    never falls between a tile's name and the line under it (seen on round 2, upright phone at 150%: a tile's
    state line alone at the window's top, its name hidden). A word in a box much higher than its lines stands at
    the box's middle. by: how far a thing at that box lies lower (column()'s lift)."""
    out = []; by = by or (lambda b: 0)
    if level == 'plate':
        return [(e['box'][1] + by(Box(*e['box'])), e['box'][1] + e['box'][3] + by(Box(*e['box']))) for e in kids if 'box' in e and e['box'][3] > 1
                and not (frame and e.get('part') == frame) and not str(e.get('name', '')).startswith(_AIR)]

    def walk(e, y, to):
        b = e.get('box')
        if not b: return
        y0 = y + b[1]
        if 'size' in e:
            ask = 1.3 * e['size'] * max(1, e.get('lines') or 1)
            to.append((y0 + (b[3] - ask) / 2, y0 + (b[3] + ask) / 2) if b[3] > 1.7 * ask else (y0, y0 + b[3]))
        for c in e.get('children') or (): walk(c, y0, to)
    for e in kids:
        own = []; walk(e, by(Box(*e['box'])) if 'box' in e else 0, own)
        if own: out.append((min(q[0] for q in own), max(q[1] for q in own)))
    return out


BRING_SAID = ("PROPOSAL of Project Planner (mail of Dec 1, 10:31 PM MT, for P2C-193): the list takes the shortest move from where it stood "
              "to a place at which (1) the row in hand is whole in view with what is drawn about it in that moment: the focus ring's "
              "reach over and under where a ring is drawn, and a chosen row's glow where the module draws one, the larger of the two; "
              "(2) the window's top cuts in a plate's padding or between two rows, never through letters. The reach gives way before "
              "another chosen row is cut: rows whole go first, the row in hand first of them. By touch, with no ring and no glow, the "
              "row itself whole is the place")


def bring(S, lst, row, ringed, also=None):
    """The place a list takes where a moment opens on a row or the focus moves to one (BRING_SAID): the library's
    own, lst.place() (stamp 24). row: the row in hand, in the list's own space. ringed: a focus ring is drawn on it
    in this moment. also: a line that comes into view with it (the Loadout's mount line): the box in hand is then
    the row and its line together. The glow is read from what is laid: a thing with an effect inside the row's box.
    PROPOSAL of Project Planner (mail of Dec 2, 5:00 AM MT, for P2C-194): "A brought place takes the foot's test
    (C)": "your `bring()` comes out". The top keeps (2) and the label rule, the foot shows none or half of a line
    and none or all of a label; where no place holds the window's note says `FOOT IN LETTERS` or `TOP IN LETTERS`
    (the library's words). Returns the reach asked about the row."""
    lit = next((e['effect'] for e in lst.kids if e.get('effect') and 'box' in e and e['box'][0] >= row.x - 0.26 and e['box'][1] >= row.y - 0.26
                and e['box'][0] + e['box'][2] <= row.x1 + 0.26 and e['box'][1] + e['box'][3] <= row.y1 + 0.26), None)
    # PROPOSAL of Project Planner (mail of Dec 1, 10:37 PM MT, for P2C-193): "the room about the row in hand is one
    # figure for ring and glow alike, the window's own, 7 pt (`w.Scroll(ring=True)`). `w.glow_reach()` (10) is not
    # the list's room".
    reach = w.ring_reach(S) if ringed or lit else 0
    box = row if also is None else Box(row.x, min(row.y, also.y), row.w, max(row.y1, also.y1) - min(row.y, also.y))
    lst.place(box, reach=reach)
    return reach


def foot_cuts_line(S, lst):
    """True where the window's foot, with the list at the place it stands, runs through the ink of a line of words
    (w.ink_lines(): the line shows neither whole nor not at all)."""
    foot = lst.offset + _win_h(lst)
    return any(a + 0.005 < foot < f - 0.005 for a, m, f, l in w.ink_lines(S, lst.kids, lst.b.y - lst.offset))


def _win_h(lst, lift=None):
    """The window's settled height (stamp 23: the library's foot rule may stand the foot higher than the room given).
    lift (column()'s): the height the library's window settles at with the same things lower by that, asked of a
    list of the library's own in the same room, so that the foot rule stays w.Scroll's."""
    if not lift: return (getattr(lst, 'window', None) or lst.settle()).h
    t = w.Scroll(lst.S, lst.b, name=lst.name)
    for e in lst.kids:
        if 'box' in e:
            b = e['box']; e = dict(e); e['box'] = [b[0], b[1] + lift[0](Box(*b)), b[2], b[3]]
        t.kids.append(e)
    return t.settle().h


def top_clear(S, lst, keep=None, room=0, move=True, level=None, frame=GROUP_FRAME, lift=None):
    """P2C-186 (b): "At a window's top the cut falls in a plate's padding or between two rows, never through
    letters." True where the scrolled list's top cut is clear. move=True: where it is not, the list is scrolled
    back or on by the least that brings the cut between two things (with `room` over the thing where the gap has
    it), or else out of every line of words; the thing in focus (keep) stays whole in view. level: read one
    level only ('plate' or 'letters'). lift (column()'s): the same list with wider gaps, read at its end."""
    y = lst.offset; H = _win_h(lst); most = max(0, lst.height() - H)
    if lift: y = max(0, lst.height() + lift[1] - H); move = False
    if y < 0.01: return True
    for lv in ((level,) if level else ('plate', 'letters')):
        spans = _spans(lst.kids, lv, frame, lift[0] if lift else None)
        hit = lambda v: [s for s in spans if s[0] + 0.26 < v < s[1] - 0.26]
        if not hit(y): return True
        if not move: continue
        back = on = y
        while hit(back): back = min(s[0] for s in hit(back))
        while hit(on): on = max(s[1] for s in hit(on))
        back = math.floor(back * 2 + 0.001) / 2; on = math.ceil(on * 2 - 0.001) / 2
        if lv == 'plate' and room and back - room >= 0 and not hit(back - room) and not any(back - room < s[1] <= back + 0.01 for s in spans): back -= room
        ok = lambda o: -0.01 <= o <= most + 0.01 and (keep is None or (keep.y >= o - 0.01 and keep.y1 <= o + H + 0.01))
        tries = sorted((o for o in (back, on) if ok(o)), key=lambda o: abs(o - y))
        if tries: lst.offset = max(0, tries[0]); return True
    return False


def rest_foot(S, lst, frame=None, lift=None, deeper=0):
    """P2C-147 (j): at a list's rest position (not scrolled) the thing cut by the window's foot shows a third of
    its height or more, or nothing of it; the writer moves the window's foot. Returns how far the foot is raised
    for that, in pt (0: the list does not scroll, or nothing is cut short).
    The things are those laid in the list that do not lie inside another one (a tile with the words on it is
    one thing). A tile, a row or a button shows a third or more, or nothing. A word, a head or a rule (anything
    lower than a row's floor, S.row_min) is whole or not seen (P2C-186 (b): "At rest a head or a line of words
    that is no row shows whole or not at all"). A group's frame (part `frame`) is no thing of its own; it is seen
    only where a tile, a row or a button of its group shows, whole or by a third (P2C-186 (b): "A head never stands
    alone at a list's foot: it shows with a third or more of the first row or tile of its group, or it does not
    show").
    lift=(how far a thing at that box lies lower, how much higher the content is): the same list with wider gaps
    between its blocks, read without laying it again (column()). deeper: the same list with its window's foot
    that many points lower."""
    H = _win_h(lst, lift) + deeper; mv = (lambda b: b.move(0, lift[0](b))) if lift else (lambda b: b)
    if lst.height() + (lift[1] if lift else 0) <= H + 0.01: return 0
    all_ = [(e, mv(Box(*e['box']))) for e in lst.kids if 'box' in e and e['box'][3] > 1 and not str(e.get('name', '')).startswith(_AIR)]
    frames = [b for e, b in all_ if frame and e.get('part') == frame]
    things = [b for e, b in all_ if not (frame and e.get('part') == frame)]
    inside = lambda a, b: a is not b and b.x - 0.01 <= a.x and a.x1 <= b.x1 + 0.01 and b.y - 0.01 <= a.y and a.y1 <= b.y1 + 0.01 and (b.w > a.w + 0.01 or b.h > a.h + 0.01)
    things = [a for a in things if not any(inside(a, b) for b in things)]
    h = H
    while True:
        low = [b for b in things if b.y < h - 0.01 and b.y1 > h + 0.01 and (b.h < S.row_min - 0.01 or (h - b.y) / b.h < 1 / 3 - 1e-6)]
        if low: h = min(b.y for b in low); continue
        bare = [f for f in frames if f.y < h - 0.01 and f.y1 > h + 0.01
                and not any(b.h >= S.row_min - 0.01 and f.y - 0.01 <= b.y < h - 0.01 and b.y1 <= f.y1 + 0.01 for b in things)]
        if bare: h = min(f.y for f in bare); continue
        break
    return math.ceil((H - h) * 2 - 0.001) / 2


def column_h(S, width, blocks):
    """The height of the blocks across that width, one under the other, with nothing scrolling."""
    return sum(blk(0, 0, width, {})[1] for blk in blocks) + S.gap * (len(blocks) - 1)


def fit_wide(S, width, room, save):
    """P2C-45 (h): the iPad's and the computer's column, so that nothing scrolls: (the starters' form, its height
    where it is low, the most the mount tiles' rows may take or None, what gave) for a column `room` pt high, or
    None where it holds in no way (the column then scrolls). What gives, in this order: the starters' form, the
    first that holds of four tall tiles in a row, four low tiles in a row as high as the column leaves, wide
    tiles two by two; then the mount tiles, down to their floor, with the first of the starters' forms that
    then holds."""
    rh = rider_row(S, 0, 0, width, save)[1]

    def first(mp):
        left = room - rh - mp['h'] - 2 * S.gap
        for form in STARTER_FORMS:
            if form == 'low' and mp is not full:
                sh = starter_h(S, width, save, 'low', None)
                if sh is not None and sh <= left + 0.01: return form, None
            elif form == 'low':
                for side in (True, False):                   # as high as the column leaves, under the head it then has
                    high = r05(left - group_h(S, 0, side) - 0.249)
                    got = high > 0 and starter_plan(S, width, save, 'low', high)
                    if got and got[1] == side: return form, high
                continue
            sh = starter_h(S, width, save, form)
            if sh is not None and sh <= left + 0.01: return form, None
        return None
    full = _mount_parts(S, width, save)
    got = first(full)
    if got: return got + (None, 'starters ' + got[0])
    floor = _mount_parts(S, width, save, cap=0); got = first(floor)
    if not got: return None
    form, high = got
    if form == 'low':                                       # the low starters at their least height; the mount tiles take the rest back
        plan, side, _ = starter_plan(S, width, save, 'low', None); high = plan.tile_h
    sh = starter_h(S, width, save, form, high)
    cap = room - rh - sh - 2 * S.gap - floor['over']
    return form, high, cap, 'starters ' + form + ', mount tiles'


# ------------------------------------------------------------------ the screen
def build(S, m):
    st = m['state']
    if st.get('device') and st['device'] != S.device: S = S.using(device=st['device'])
    try:
        return _build(S, m, True)
    except Low:                         # the preview is too low for the caps under its arrows: the legend names their keys
        return _build(S, m, False)


def _build(S, m, caps):
    st = m['state']; save = SAVES[st['save']]
    ring = st.get('ring') if S.shows_focus else None
    if S.shows_focus and not ring: ring = 'ride'                 # P2C-45 (n): with keys or a controller the ring arrives on RIDE OUT
    at = st.get('at'); at_ring = ring == 'at'
    scr = Screen(S, f'{TITLE}, {m["id"]}', ID, ref=m.get('ref'))
    scr.add(w.backdrop(S))
    # Ruled by P2C-95 (d), (e), no longer said as PROPOSALS: RIDER's place and its column on the iPad, the pill head
    # of Found weapons, the give-way order of fit_wide().
    scr.propose('P2C-95 (c): the ten boxes of HEAD_AT (STAND-IN), each read by the writer from the thing\'s picture; a box is shown whole, '
                'with what of the picture round it the tile\'s room takes in.')

    # 1. The head: Back, title, land and level, the wallet (rule WL, M47). The caps legend at the page's foot.
    body = header(S, scr, save)
    body = scr.add(key_legend(S, body, turns=not caps)).rest
    ride = [(K('menu.loadout.ride_out'), 'main', {'focus': ring == 'ride'})]
    rider = lambda x, y, wd, where: rider_row(S, x, y, wd, save)
    grow = [0]                          # what column() adds to each row of mount tiles (P2C-161 (d) (2))
    mount = lambda x, y, wd, where: mount_panel(S, x, y, wd, save, at, at_ring, where, more=grow[0])
    start = lambda x, y, wd, where: starter_panel(S, x, y, wd, save, at, at_ring, where)
    paired = set()                      # the view lays found weapons two side by side: said once as a PROPOSAL

    def finds(x, y, wd, where):
        if found(save) and found_pair(S, wd - 2 * grp_side(S)) and not paired:
            paired.add(1)
            scr.propose('P2C-113 (a): in the pair of found weapons the picture is as high as the tile inside its rim, the name stands centred '
                        'over coin, price and BUY, and those three are one group under the name\'s middle.')
        return found_box(S, x, y, wd, save, at, at_ring, where)

    if S.is_upright:
        # 2. Upright phone (Round 6 UI73-3; P2-47; P2C-45 (l)): the preview, then every picker open in one column in
        #    the painted order (the rider's row, the mounts, the starters, the found weapons), RIDE OUT docked at
        #    the foot. The head, the preview and RIDE OUT do not scroll. Where the column holds with the preview at
        #    its least or more, nothing scrolls and the preview takes what the pickers leave; else the column
        #    scrolls under a preview of the painted height.
        room = scr.add(chrome.dock(S, body, ride)).rest
        blocks = [rider, mount, start, finds]
        spare = room.h - S.gap - column_h(S, room.w, blocks)
        ph = spare if spare >= S.loadout_preview_min - 0.01 else S.loadout_preview
        pv, under = room.cut_top(ph, S.gap)
        col = column(S, under, blocks, st, at, grow=grow, give=FOOT_GIVE(S))
        less = PREVIEW_GIVE(S) if spare < S.loadout_preview_min - 0.01 else 0
        rose = _win_h(col) < under.h - 0.01
        # 125%: the window's foot rose at the painted height: a bare band over RIDE OUT. 100%: the foot cuts a line of
        # words at the list's first place.
        ask = rose if S.text_scale != 1 else col.offset < 0.01 and foot_cuts_line(S, col)
        if less and ask and ph - less >= S.loadout_preview_min - 0.01:
            # The preview gives its points where that brings the foot back to one gap over RIDE OUT (PREVIEW_GIVE), or,
            # since stamp 23, where the band left under the window is then lower (the window's own foot rule may leave a
            # few points); at 100% where the foot then cuts no line of words and has not risen.
            kept = grow[0]; grow[0] = 0
            pv2, under2 = room.cut_top(ph - less, S.gap); col2 = column(S, under2, blocks, st, at, grow=grow, give=FOOT_GIVE(S))
            if S.text_scale != 1: good = under2.h - _win_h(col2) < under.h - _win_h(col) - 0.01
            else: good = _win_h(col2) >= under2.h - 0.01 and not foot_cuts_line(S, col2)
            if good: pv, col = pv2, col2
            else: grow[0] = kept
        scr.add(preview(S, pv, save, caps))
        scr.add(col)
    else:
        # 2. Sideways phone, iPad, computer (Round 5 UI38-1, -2, -4; no Round 6 painting of these shapes): the
        #    preview left; right, the rider's row first, then the mounts and the starters, with RIDE OUT under them
        #    at the bottom right, fixed (line 500).
        if S.is_phone:
            # P2C-95 (a): the pickers' column is as wide as the nine mounts ask in one row at the touch floor, inside
            # the group's frame, with the scroll bar's room; the figure takes the rest.
            probe = Box(0, 0, body.w, 1); bar = probe.w - w.Scroll(S, probe).content.w
            cw = mount_row_w(S) + 2 * grp_side(S) + bar
            left, right = Box(body.x, body.y, body.w - cw - S.pad, body.h), Box(body.x1 - cw, body.y, cw, body.h)
        else:
            left, right = body.across([Fr(PANES[0]), Fr(PANES[1])], S.pad)
        room = scr.add(chrome.dock(S, right, ride)).rest
        if S.is_phone:
            # P2C-45 (k), P2C-95 (a): the column scrolls. At rest the rider's row, the whole mount group with its
            # focus line and the top of the starters stand in view. The found weapons stand at the column's end.
            blocks = [rider, mount, start, finds]
        else:
            # P2C-45 (h), (i): the found weapons under the preview, which takes the left column from the head down
            # to their box; right, nothing scrolls where the column holds by fit_wide()'s give-way order.
            fh = finds(left.x, left.y, left.w, {})[1]; fy = left.y1 - fh
            scr.add(finds(left.x, fy, left.w, {})[0])
            left = Box(left.x, left.y, left.w, fy - S.gap - left.y)
            got = fit_wide(S, room.w, room.h, save)
            if got:
                form, high, cap, _ = got
                mount = lambda x, y, wd, where: mount_panel(S, x, y, wd, save, at, at_ring, where, cap=cap, more=grow[0])
                start = lambda x, y, wd, where: starter_panel(S, x, y, wd, save, at, at_ring, where, form=form, high=high)
            blocks = [rider, mount, start]
        scr.add(preview(S, left, save, caps))
        # Two rulings pull apart on the sideways phone at Text size 100%, written for the lead (RULES.md, Open).
        # P2C-95 (a): "At rest the rider's row, the whole mount group with its focus line and the top of the starters
        # stand in view" (accepted as built, P2C-119). P2C-147 (j): the thing cut by the window's foot shows a third of
        # its height or more, or nothing. The starters show 22 pt of their tiles' 126.5 there (0.17); to show nothing
        # the foot rises 30 pt, to show a third the window lacks 20. It stands as P2C-95 (a) built it until the lead
        # says which governs. At 125% and 150% the foot is raised (P2C-113 (b): the starters lie under the fold).
        scr.add(column(S, room, blocks, st, at, rest=not (S.is_phone and S.text_scale == 1), grow=grow, give=FOOT_GIVE(S)))
    return scr.layout()
