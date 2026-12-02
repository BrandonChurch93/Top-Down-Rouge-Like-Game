"""A pack's page (list id `pack_page`; RULINGS-G2 P2C-184 (e), (f), (l) and P2C-185 (a), (b)). The Store's header with Back and
the title and no wallet; the pack's picture whole (16 by 9), its name and its one line; under `IN THIS PACK` every thing of
the pack as a tile with its name and its kind; the thing in focus shown by the Store's own preview; and ONE action: the gold
`main` button that carries the store's price string alone (no BUY, no PURCHASE). An owned pack reads `Owned` with the tick in
the action's place. The ten states of P2C-184 (f) are the moments s01 to s10.
Run:  python3 make.py pack_page --text-scale all
No sheet is painted for this screen: every part is the library's and the Store's (no new kit piece, P2C-184).
The packs are SAMPLES (P2C-185 (b)), held by screens/packs.py; the store's own purchase sheet is not ours and is a marked box.
"""
import math

from dk import chrome, strings, widgets as w
from dk.box import Box, Fr, r05
from dk.chrome import Screen
from dk.el import F, K, N, LayoutError, part
from screens import packs as P
from screens import store                          # read only: the Store's preview, its tiles' numbers and its rest rule

ID = 'pack_page'
TITLE = 'Packs, a pack\'s page'
SHEETS = []                                        # none painted (P2C-184: built from the Store's parts)

SIDE_W = store.SIDE_W                              # the sideways phone's left frame: the Store's own width there (P2C-102 (a): 293)
PREVIEW_LEAST = 0.3                                # PROPOSAL: iPad and computer: the least share of the contents frame's room the preview keeps
PREVIEW_OVER_TILE = 1.5                            # PROPOSAL: iPad and computer: the preview's picture room is this many times a tile's height or more, else the tiles' window gives up a row
KINDS = ['menu.packs.kind_weapon', 'menu.packs.kind_armour', 'menu.packs.kind_dye', 'menu.packs.kind_banner', 'menu.packs.kind_card_frame', 'menu.packs.kind_horse_cloth']
KIND = dict(zip(store.TABLES, KINDS))              # STATED P2C-192 (h) (3): a tile names its thing's kind in the singular (six keys of the pack pages; it changes P2C-184 (l))
SHEET_NOTE = 'THE STORE\'S OWN SHEET'            # the system's purchase sheet (Apple, Google, Steam): not ours, never drawn by the game

PROPOSALS = [
    'PROPOSAL, where the parts stand. Upright phone: a frame at the top with the picture (345 by 194 pt), the name and the line; under it `IN THIS PACK` and '
    'the tiles in two columns, which scroll; at the foot a pane with the line\'s room and the price button across it, as the Store\'s BUY spans its pane. '
    'Sideways phone: a frame at the left (293 pt, the Store\'s own) with the picture, the name and the line; `IN THIS PACK` and the tiles at the right; the '
    'price button at the foot\'s right end (272 pt), its line at its left. iPad and computer: two frames, 4 to 5: at the left the pack (picture, name, line, '
    'and at the frame\'s foot the price button across it), at the right `IN THIS PACK`: the preview over the tiles. Why: the price stands with the pack and '
    'never under one thing\'s preview, where it would read as that thing\'s price; and it is in view at rest on every shape and Text size (P2C-153 (b)), '
    'because nothing it stands in scrolls.',
    'PROPOSAL, the preview. iPad and computer: the Store\'s own preview (the medallion for a weapon, the figure on its turning plinth for a look) stands in the '
    'contents frame over the tiles, with the thing\'s name and kind under it; the first thing is selected when the page opens. The two phones: no room holds '
    'the picture and a preview at once, so at rest the tiles stand alone, and a thing tapped or focused is shown by the Store\'s preview in the picture\'s own '
    'box until the focus leaves the tiles (touch: until the frame is tapped). The other arrangement (not drawn): the two phones show the tile alone, always. '
    'P2C-192 (h) (5), the lead\'s PROPOSAL, built: with keys or a controller on a phone the first focus stands on the pack\'s frame, so the page opens on the '
    'pack\'s picture with every device; the frame takes no press. The computer (P2C-192 (h) (1)): the tiles stand in three columns and the preview takes the '
    'row they give up.',
    'PROPOSAL, where a notice stands: the passing notice plate (`plate.notice`). iPad and computer: straight over the action\'s place, a gap above it, on the '
    'bare ground of the pack\'s frame: where the eye is after the press, and it covers nothing; where its head would come over the pack\'s line it slides '
    'down into the bare room over the price, and where the tallest of the four does not hold whole there either, all four stand as on the phones. The two phones: at the top of the pack\'s frame, over the '
    'picture\'s head, because all that lies over the action there is a control (a tile) and the library lays no notice on a control (P2C-147 (g)). Where the plate over the '
    'picture\'s head would hide more than half of the picture, the picture is not drawn while the notice stands and the plate is centred in the picture\'s room '
    '(Project Planner, 9:31 PM MT, Dec 1). It takes '
    'no press. The other arrangement (not drawn): the top of the pack\'s frame on every shape.',
    'PROPOSAL, the lines that stay: `Purchases are turned off on this device.` and `Cannot reach the store.` stand in the line\'s room straight over the button, '
    'as the Store\'s `Need N more gold.` does (SHARED N11); the room is kept in every state, so the button never moves. Store not reached: `TRY AGAIN` is a '
    '`second` button in the price button\'s place (one action; the gold `main` is the price alone).',
    'PROPOSAL, `Owned` and `Pending`: the words alone in the button\'s place, with no plate, `Owned` with the tick: nothing there reads as a thing to press.',
    'PROPOSAL, focus: the first focus stands on the first tile (the two phones: on the pack\'s frame), never on the price; the order is the pack\'s frame (phones), the tiles, the price, Back. With keys or a controller the '
    'legend names Back, and the plinth\'s two turns where the Store\'s legend names them (P2C-70 (e)).',
    'PROPOSAL, the contents\' tiles: the Store\'s wide tile (the picture at the left, the name over the kind in `fine`, the kind in the singular: P2C-192 (h) (3)) in two columns, on the computer in three (P2C-192 (h) (1)), so that '
    'six things stand in view at once at Text size 100% on all four shapes; one column where a name does not hold in two. The other arrangement (not drawn): '
    'the Store\'s tile with the name under the picture, two things across, four in view on the upright phone and two on the sideways phone.',
]


def moments():
    def mo(mid, entry, note, **state): return {'id': mid, 'entry': entry, 'state': state, 'note': note}
    A = 'Sample Pack A, six things, $0.00'
    return [
        mo('s01_price_not_read', 'Packs, tap Sample Pack A, before the store answers', f'{A}. State 1: the waiting mark in the price\'s place; the button is not pressable', act='wait'),
        mo('s02_store_not_reached', 'Packs, tap Sample Pack A, the store does not answer', f'{A}. State 2: Cannot reach the store. and TRY AGAIN; the picture and the contents still show', act='unreachable'),
        mo('s03_purchases_off', 'Packs, tap Sample Pack A, purchases off on the device', f'{A}. State 3: Purchases are turned off on this device.; the price shown, the button dimmed', act='off'),
        mo('s04_pressed', 'A pack\'s page, the price pressed', f'{A}. State 4: the button waits under the store\'s own sheet (a marked box: not ours)', act='pressed'),
        mo('s05_bought', 'A pack\'s page, the purchase done', f'{A}. State 5: the action\'s place reads Owned; the notice Sample Pack A added.', act='owned', notice='added'),
        mo('s06_cancelled', 'A pack\'s page, the purchase cancelled (and the page at rest)', f'{A}. State 6: the price again, no message. This is also the page at rest', act='price'),
        mo('s07_failed', 'A pack\'s page, the purchase failed', f'{A}. State 7: the notice Purchase not completed.; the price again', act='price', notice='failed'),
        mo('s08_waiting_approval', 'A pack\'s page, the purchase waits for approval', f'{A}. State 8: the notice Waiting for approval. ...; the action\'s place reads Pending', act='pending', notice='waiting'),
        mo('s09_already_owned', 'Packs, tap Sample Pack B', 'Sample Pack B, two things, owned. State 9: the action\'s place reads Owned', act='owned', pack='b'),
        mo('s10_refunded', 'A pack\'s page, the pack refunded', f'{A}. State 10: the notice Sample Pack A is no longer owned and was removed.; the price again', act='price', notice='removed'),
        mo('thing_in_focus', 'A pack\'s page, with a controller, the focus on the second tile', f'{A}. The tile in focus and the Store\'s preview of its thing',
           act='price', thing=1, focus='tile', device={'computer': 'pad', 'touch': 'pad'}),
        mo('opened_with_controller', 'Packs, press Sample Pack A, with a controller', f'{A}. The page as it opens with a controller: on the two phones the focus stands on the pack\'s frame and the picture shows; on the iPad and the computer on the first tile',
           act='price', focus='open', device={'computer': 'pad', 'touch': 'pad'}),
        mo('thing_tapped', 'A pack\'s page, the second tile tapped (touch; the computer: clicked)', f'{A}. The tile chosen and the Store\'s preview of its thing: on the two phones in the picture\'s own box',
           act='price', thing=1),
        mo('long_pack', 'Packs, tap the pack with the longest name', 'The longest name (25) and line (45), twelve things, Rp 249.000,00: the fullest page; the tiles scroll', act='price', pack='long'),
    ]


def kind_of(item): return K(KIND[strings.names.get(item)['table']])


def is_weapon(item): return strings.names.get(item)['table'] == store.TABLES[store.WEAPONS]


def tile_lines(item): return [w.L(kind_of(item), 'fine', tone='dim')]


def name_line(pack): return P.name_line(pack, 'head', 2)


def line_line(pack): return w.L(P.line_line(pack).w, 'small', style='text', lines=3)


# ------------------------------------------------------------------ the action
def stay_lines(): return [K('menu.packs.payments_off'), K('menu.packs.unreachable')]


def line_room(S, width): return max(w.L(x, 'small', lines=2).h(S, width) for x in stay_lines())


def plate_h(S, pack='long'): return w.row_h(S, [(P.price_words(pack), 'main')])


def action_room(S, width): return line_room(S, width) + S.pad_s / 2 + plate_h(S)


def lay_action(S, box, pack, act, focus=False, line_at='over'):
    """The ONE action in its room: the gold `main` button with the price string alone (P2C-184 (e)), in every state the same place and size.
    line_at='left' (the sideways phone): box is the plate, and the line's room is at its left (given by the caller)."""
    plate = box.bottom(plate_h(S)); out = []
    if act == 'price': out.append(w.button(S, plate, P.price_words(pack), 'main', focus=focus, name='price'))
    elif act == 'off': out.append(w.button(S, plate, P.price_words(pack), 'main', state='disabled', name='price, purchases off'))
    elif act in ('wait', 'pressed'):
        e = part(plate, w.dead_plate(plate.w, plate.h) or 'button.gold', name='price place, waiting (not pressable)', state='disabled'); out.append(e)
        out.append(P.wait_mark(S, plate, 'center', 'waiting mark in the price\'s place'))
    elif act == 'unreachable': out.append(w.button(S, plate, K('menu.packs.try_again'), 'second', focus=focus, name='try again'))
    elif act == 'owned': out.append(P.owned_line().make(S, plate, align='center', name='owned, in the action\'s place'))
    elif act == 'pending': out.append(w.L(K('menu.packs.pending'), 'number').make(S, plate, align='center', name='pending, in the action\'s place'))
    return out, plate


def stay_line(S, box, act, align='center'):
    """The line that stays while its cause stays, in the line's room (states 2 and 3)."""
    key = {'off': 'menu.packs.payments_off', 'unreachable': 'menu.packs.unreachable'}.get(act)
    if not key: return []
    ln = w.L(K(key), 'small', lines=2)
    return [ln.make(S, box.bottom(ln.h(S, box.w)), align=align, name='the line over the action')]


def notice_words(pack, which):
    nm = F(P.PACKS[pack]['name'], 'a pack\'s name (a sample here)')
    return {'added': K('menu.packs.added', pack=nm), 'removed': K('menu.packs.removed', pack=nm),
            'failed': K('menu.packs.failed'), 'waiting': K('menu.packs.waiting')}[which]


NOTICES = ('added', 'removed', 'failed', 'waiting')
NOTICE_LINES = 3      # PROPOSAL: the sideways phone's frame is 277 pt inside; the longest notice (`menu.packs.waiting`, 70 letters) takes three lines there


PIC_LOWER = 0.06       # round 3 read, taken by Project Planner at 2:57 AM MT, Dec 2: the upright phone: the picture's box gives 6% of its height or less where that shows the last line of the tiles whole at rest (the measure P2C-161 (d) (1) gives a row)
REST_BREATH = 2        # PROPOSAL (round 3 read): pt of ground under the ink of the last line shown at a list's foot, where the picture's step can give it (MEASURED in a look, 2:21 AM MT, Dec 2: `DYE` stood a third of a point over the foot)
HIDE_MOST = 1 / 2      # STATED by Project Planner, 9:31 PM MT, Dec 1 (his PROPOSAL): a notice over the pack's picture leaves most of it clear, or it stands in its place


def plan_notice(S, over, column, pack, which, bare, pic):
    """The passing notice's place (PROPOSAL), centred on `column`, as wide as its words ask and never wider than the column. over: the action's room
    (the iPad, the computer): the plate's foot a gap over it, on the bare ground of the pack's frame. bare: (top, foot) of that bare ground, from
    under the pack's line to over the action's plate (the line's room over the plate is bare in every state with a notice). The notice never lies
    on the pack's name or line (MEASURED 7:37 PM MT in round 1's pictures at 150%: it covered the line on the iPad and the name and the line on the
    computer, and the count passed): where its head would come over the bare ground's top it slides down to that top, and where the tallest of
    the four does not hold whole there all four stand as on the phones. over None (the two phones, where all that lies over the action is a control and the library lays
    no notice on a control): at the top of the pack's frame, over the picture's head.
    pic: the picture's box. Where the plate over the picture's head would hide more than half of the picture (the share of the picture's box under
    the plate), the picture is not drawn while the notice stands and the plate is centred in the picture's room (Project Planner, 9:31 PM MT, Dec 1).
    Since stamp 23 the library's plate is as high as the lines it draws (Project Planner, 9:12 PM MT, Dec 1) and w.notice_h() is the room kept for the
    key's widest fill. The room is what is planned here; the half is judged by the plate as drawn (STATED by Project Planner, 12:51 AM MT, Dec 2);
    the plate drawn stands in that room where its anchor is: at its top over the picture's head, at its foot over the action (the foot stays a gap
    over the action's room), in its middle in the picture's place.
    Returns (the room's box, its words, its lines, the sentences to say, True where the notice stands in the picture's place, the plate's stand in the room)."""
    words = notice_words(pack, which); most = min(column.w, S.box.w); n = NOTICE_LINES if (S.is_phone and not S.is_upright) else 2
    wd = min(most, w.notice_w(S, words, most=most, skin='notice')); h = w.notice_h(S, words, wd, n, skin='notice')
    x = min(max(r05(column.cx - wd / 2), S.box.x), S.box.x1 - wd)
    y = column.y + S.pad_s; said = []; alone = False; stand = 'top'
    if over is not None:
        top, foot = bare; want = r05(over.y - S.gap - h)
        def high(k):
            ws = notice_words(pack, k); return w.notice_h(S, ws, min(most, w.notice_w(S, ws, most=most, skin='notice')), n, skin='notice')
        tallest = max(high(k) for k in NOTICES)                      # one place for the four notices at a shape and a Text size
        if top + tallest <= foot: y = max(want, top); stand = 'bottom'
        else: said.append(f'CURE, {S.name} at Text size {S.text_scale:g}: the notices stand at the top of the pack\'s frame, over the picture\'s head, as on the phones: '
                          f'the bare ground between the pack\'s line and the action ({foot - top:g}) does not hold the tallest of them ({tallest:g}) whole.')
    dh = min(h, w.notice_h(S, words, wd, n, skin='notice', follow=True))       # the plate as drawn: as high as the lines of the words it shows (stamp 23)
    dy = y + (h - dh if stand == 'bottom' else 0)
    hid = max(0, min(x + wd, pic.x1) - max(x, pic.x)) * max(0, min(dy + dh, pic.y1) - max(dy, pic.y)) / (pic.w * pic.h)
    if hid > HIDE_MOST + 0.001:
        alone = True; y = r05(pic.y + (pic.h - h) / 2); stand = 'center'
        said.append(f'CURE, {S.name} at Text size {S.text_scale:g}: the notice `{which}` stands in the picture\'s place: over the picture\'s head its plate as drawn ({wd:g} by {dh:g} pt) would hide '
                    f'{100 * hid:.0f}% of the picture ({pic.w:g} by {pic.h:g} pt), more than half, so the picture is not drawn while the notice stands and the plate is centred in the '
                    f'picture\'s room (Project Planner, 9:31 PM MT, Dec 1; the half is judged by the plate as drawn: his mail of 12:51 AM MT, Dec 2){"" if h <= pic.h + 0.01 else f"; NOT SOLVED: the notice\'s room is {h - pic.h:g} pt higher than the picture\'s room"}.')
    return Box(x, y, wd, h), words, n, said, alone, stand


# ------------------------------------------------------------------ the preview and the tiles
def turn_caps(S): return store.turn_caps(S)


def show(S, box, item):
    """The Store's own preview of a thing in `box`: the medallion for a weapon; a look on its turning plinth, and where the turning preview
    does not hold in the box, the figure on its plinth alone."""
    if is_weapon(item): return store.medallion(S, box, item)
    try: return store.look_show(S, box, item, caps=turn_caps(S))
    except LayoutError: return [w.on_plinth(S, box, store.DEFAULT_ART.get(item, item), name=f'preview art {item}')]


GRID_STEPS = ((2, 'right', None), (1, 'right', None))     # PROPOSAL: the Store's wide tile (the picture at the left, the name over the kind), two columns, then one
# STATED P2C-192 (h) (1): the computer: three columns, so that two rows hold six things and the preview is doubled. MEASURED Dec 1, 2026, 6:45 PM MT: in the role
# `name` (42 px) a word of a name asks more than a third of the frame gives (166.5 px), so the computer's tiles carry their names in `small` Bold (26 px), the
# library's other role for a tile's name (Part 2, P2-49), at every Text size: three columns at 100%, two at 125% and 150%.
GRID_STEPS_COMPUTER = ((3, 'right', 'small'), (2, 'right', 'small'), (1, 'right', 'small'))


def grid_steps(S): return GRID_STEPS_COMPUTER if S.name == 'computer' else GRID_STEPS


def rows_in_view(g): return 2 if g.cols >= 3 else 3      # six things in view where the names hold: three rows of two, or two rows of three


def grid(S, width, things, high=None):
    """The contents' tiles: the Store's wide tile, one size for the grid."""
    names = [N(i) for i in things]; lines = [tile_lines(i) for i in things]; err = None
    for cols, at, role in grid_steps(S):
        try: g = w.tile_grid(S, width, cols=cols, names=names, lines=lines, name_at=at, name_role=role, **(dict(high=high) if high else {}))
        except LayoutError as e:
            err = err or e; continue
        g.step = (cols, at, role); return g
    raise err


def tiles_need(S, box, things, rows=None):
    """The height `rows` rows of the contents' tiles ask of a window as wide as `box`, the ring's reach over and under them.
    rows left out: the rows that hold six things (rows_in_view)."""
    probe = w.Scroll(S, Box(box.x, box.y, box.w, 4 * S.row_min), ring=True, name='contents'); g = grid(S, probe.content.w, things)
    rows = rows or rows_in_view(g)
    return rows * g.cell_h + (rows - 1) * g.gap + 2 * probe.ring


def plan_tiles(S, box, things, sel, focus):
    """The tiles as a list that scrolls, planned and not yet on the screen: at rest by P2C-161 (d) (packs.settle): a tile is as high as its words ask
    and is never lowered. Returns (the list, the grid, the rows' height, the tiles' boxes by thing, the sentences to say)."""
    probe = w.Scroll(S, box, ring=True, name='contents'); W = probe.content.w; ring = probe.ring; notes = []
    g = grid(S, W, things); h0 = g.cell_h
    if g.step != grid_steps(S)[0]:
        notes.append(f'CURE, {S.name} at Text size {S.text_scale:g}: the contents\' tiles stand in {g.cols} column{"s" if g.cols > 1 else ""}, not {grid_steps(S)[0][0]} (a name did not hold).')

    def cells(h, rgap):
        return [Box(c.x, c.y + (k // g.cols) * (h - h0 + rgap - g.gap), c.w, h)
                for k, c in enumerate(Box(0, 0, W, 0).grid(g.cols, cell_h=h0, gap=g.gap, n=len(things)))]
    h, rgap, high, said = P.settle(cells, box.h, ring, g.gap, h0)
    if h != h0:
        g2 = grid(S, W, things, high=h)
        if g2.step == g.step and abs(g2.cell_h - h) < 0.01: g = g2
        else: h, rgap, high, said = P.settle(cells, box.h, ring, g.gap, h0, grow=False)
    if said: notes.append(f'CURE, {S.name} at Text size {S.text_scale:g}: the contents: {said}.')
    lst = w.Scroll(S, Box(box.x, box.y, box.w, high), ring=True, name='contents'); at = {}
    for i, b in zip(things, cells(h, rgap)):
        at[i] = b
        lst.add(g.tile(b, store.art_of(i), name=N(i), lines=tile_lines(i), selected=(i == sel), focus=(focus and i == sel)))
    return lst, g, h, at, notes, high, h0


def lay_tiles(S, scr, box, things, sel, focus):
    """The tiles in a list that scrolls (plan_tiles). The foot at rest is the library's (w.Scroll.settle(): the line rule and, since stamp 24, the
    label rule, B); a thing selected is brought into view by the library's place (lst.place(): the top's and, since stamp 24, the foot's test, C)."""
    lst, g, h, at, notes, _high, h0 = plan_tiles(S, box, things, sel, focus)
    for n in notes: scr.propose(n)
    win = P.rest_foot(S, scr, lst, list(at.values()), 'contents')         # the library's settled window (stamp 23): the foot that shows no sliver of a line
    P.end_tail(S, scr, lst, h, 'contents', list(at.values()))
    if sel: lst.place(at[sel])
    scr.add(lst)
    return g


def tiles_cut(S, box, things, sel, focus, breath=0):
    """How many lines of words the settled foot of the tiles' window would cut through their letters at rest in `box`, with nothing laid on the
    screen: for the picture's step alone (PIC_LOWER; taken by Project Planner, 2:57 AM MT, Dec 2). The foot is the library's (lst.settle()) and the
    ink is the library's (w.ink_lines()); ink cut by a device px or less counts as whole. breath: pt of ground a shown line keeps under its ink; a
    line with less counts as cut. A list that does not scroll cuts nothing."""
    lst = plan_tiles(S, box, things, sel, focus)[0]; win = lst.settle(); F = win.h; tol = 1 / S.k
    if lst.height() <= F + 0.01: return 0
    return len({(round(a, 2), round(f, 2)) for a, _m, f, _w in w.ink_lines(S, lst.kids, win.y) if a < F - tol and f > F + tol - breath})


def legend_items(S, sel):
    items = []
    if sel and not is_weapon(sel) and not turn_caps(S) and S.shows_focus:
        items += [({'keys': w.TURN_KEYS[0], 'pad': (w.TURN_PAD[0], 'cap.trigger')}, K('menu.remap.turn_plinth_left')),
                  ({'keys': w.TURN_KEYS[1], 'pad': (w.TURN_PAD[1], 'cap.trigger')}, K('menu.remap.turn_plinth_right'))]
    return items + P.BACK


def _frame(S, box, label, focus=False): return w.card(S, box, tapped=False, wide=False, label=label, focus=focus)


def pack_rooms(S, inner, pack, pic_h=None):
    """The rooms of the pack in its frame's room: (the picture's box, the name's room, the line's room)."""
    g = S.pad_s / 2
    nh = name_line(pack).h(S, inner.w); lh = line_line(pack).h(S, inner.w)
    room = Box(inner.x, inner.y, inner.w, pic_h if pic_h is not None else inner.h - nh - lh - 2 * g - S.pad_s + g)
    pic = P.pic_box(room)
    if pic.h < S.art_min: raise LayoutError(f'the pack\'s picture would be {pic.h:g} pt high, under the least picture ({S.art_min:g})')
    name = Box(inner.x, pic.y1 + S.pad_s, inner.w, nh); line = Box(inner.x, name.y1 + g, inner.w, lh)
    return pic, name, line


def lay_pack(S, scr, inner, pack, sel, pic_h=None, drawn=True):
    """The pack in its frame's room: the picture whole at the top (or, on the phones, the Store's preview of the thing selected in the picture's
    own box), the name in `head` (gold, centred, on up to two lines) and the line under it. drawn False: the picture is not drawn (a notice
    stands in its place). Returns the foot of the line."""
    pic, name, line = pack_rooms(S, inner, pack, pic_h)
    if not drawn: pass                                               # a notice stands in the picture's place (plan_notice)
    elif sel and S.is_phone: scr.add(show(S, pic, sel))
    else: scr.add(P.pack_picture(S, pic, pack))
    scr.add(name_line(pack).make(S, name, align='center', valign='center', name='pack name'))
    scr.add(line_line(pack).make(S, line, align='center', valign='top', name='pack line'))
    return line.y1, pic


def sheet(S, scr):
    """State 4: the store's own sheet over the page (not ours): the dim layer and a marked box where the system lays it."""
    scr.add(w.dim(S, 'menu'))
    b = S.box
    box = Box(b.x, r05(b.y + b.h * 0.5), b.w, r05(b.h * 0.5)) if S.is_upright else b.centre(r05(b.w * 0.5), r05(b.h * 0.7))
    scr.add(w.placeholder(S, box, SHEET_NOTE))


def build(S, m):
    st = m['state']; S = P.shape_of(S, st); pack = st.get('pack', 'a'); act = st['act']; things = P.PACKS[pack]['things']
    sel = things[st['thing']] if 'thing' in st else (None if S.is_phone else things[0])
    # P2C-192 (h) (5), the lead's PROPOSAL: with keys or a controller on a phone the first focus stands on the pack's frame, so the page opens on the pack's picture
    focus = bool(st.get('focus')) and S.shows_focus and sel is not None; on_pack = bool(st.get('focus')) and S.shows_focus and sel is None
    scr = Screen(S, f'{TITLE}, {m["id"]}', ID)
    scr.add(w.backdrop(S))
    head = scr.add(chrome.header(S, K('menu.packs.title')))          # the Store's header, no wallet (P2C-184 (d))
    g = S.pad_s / 2; which = st.get('notice'); note = None

    def noted(inner, column, pic_h=None, over=None, plate=None):
        """The notice's place, known before the pack is laid: where it stands in the picture's place the picture is not drawn."""
        if not which: return None
        pic, _name, line = pack_rooms(S, inner, pack, pic_h)
        return plan_notice(S, over, column, pack, which, (r05(line.y1 + S.gap), r05(plate.y - S.gap)) if over is not None else None, pic)

    if S.is_upright:
        body = scr.add(chrome.legend(S, legend_items(S, sel), head.body)).rest
        pin = 2 * S.card_in; pw = body.w - pin
        pane, rest = body.cut_bottom(pin + action_room(S, pw), S.gap)
        nh = name_line(pack).h(S, pw); lh = line_line(pack).h(S, pw)
        full = r05(pw * P.PIC[1] / P.PIC[0])
        # the give-way order: the picture's box is lowered (the picture stays whole, P2C-185 (a)) until the head and one row of tiles stand under it
        least = w.section_head_h(S, 'rules') + S.gap + tiles_need(S, rest, things, 2)
        ph = full
        while ph > S.art_min and rest.h - (pin + ph + S.pad_s + nh + g + lh) - S.gap < least: ph -= 4
        if ph < full: scr.propose(f'CURE, {S.name} at Text size {S.text_scale:g}: the picture\'s box is {ph:g} pt high, not {full:g}, so that two rows of tiles stand whole under it.')

        def tiles_box(p): return rest.cut_top(pin + p + S.pad_s + nh + g + lh, S.gap)[1].cut_top(w.section_head_h(S, 'rules'), S.gap)[1]
        cut = tiles_cut(S, tiles_box(ph), things, sel, focus)
        if cut:                                                      # round 3 read, taken by Project Planner at 2:57 AM MT, Dec 2: the picture gives way once more, by PIC_LOWER or less, where that shows the last line whole
            steps = [d for d in range(4, int(PIC_LOWER * full + 0.01) + 1, 4) if ph - d >= S.art_min]

            def first(breath): return [d for d in steps if not tiles_cut(S, tiles_box(ph - d), things, sel, focus, breath)][:1]
            for d in first(REST_BREATH) or first(0):                 # the first step that leaves REST_BREATH of ground under the last line shown; else the first that cuts nothing
                scr.propose(f'CURE, {S.name} at Text size {S.text_scale:g}: the picture\'s box is {ph - d:g} pt high, not {ph:g} ({100 * d / ph:.1f}% lower; {100 * PIC_LOWER:g}% is the most), so that the '
                            f'contents\' foot at rest cuts no line of words through its letters: it cut {cut} (round 3 read; taken by Project Planner, 2:57 AM MT, Dec 2: where a line can be shown whole '
                            f'at no cost to another part, it is).')
                ph -= d
        top, mid = rest.cut_top(pin + ph + S.pad_s + nh + g + lh, S.gap)
        tf = scr.add(_frame(S, top, 'the pack', on_pack)); note = noted(tf.inner, tf.inner, ph); lay_pack(S, scr, tf.inner, pack, sel, pic_h=ph, drawn=not (note and note[4]))
        hb, tiles = mid.cut_top(w.section_head_h(S, 'rules'), S.gap)
        scr.add(w.section_head(S, hb, K('menu.packs.contents'), form='rules'))
        lay_tiles(S, scr, tiles, things, sel, focus)
        pf = scr.add(_frame(S, pane, 'the action')); abox = pf.inner
        els, plate = lay_action(S, abox, pack, act)
        scr.add(els); scr.add(stay_line(S, Box(abox.x, abox.y, abox.w, plate.y - g - abox.y), act))
    elif S.is_phone:
        ph_ = plate_h(S); row, above = head.body.cut_bottom(ph_, S.gap)
        bw = min(S.main_max_w, row.w); plate_box = row.right(bw); left = Box(row.x, row.y, row.w - bw - S.pad, row.h)
        its = legend_items(S, sel)
        try: lg = chrome.legend(S, its, left)
        except LayoutError:                                          # the legend with the two turns asks a second row the foot's row does not have
            its = P.BACK; lg = chrome.legend(S, its, left)
            scr.propose(f'CURE, {S.name} at Text size {S.text_scale:g}: the key legend names Back alone and does not name the plinth\'s two turns (its second row did not hold in the foot\'s row; the Store\'s own last cure).')
        scr.add(lg)
        lgw = min(left.w, P.legend_w(S, its)); lgw = lgw + S.pad if lgw else 0
        els, plate = lay_action(S, plate_box, pack, act)
        scr.add(els)
        if left.w - lgw > 0: scr.add(stay_line(S, Box(left.x + lgw, left.y, left.w - lgw, left.h).centre(h=min(left.h, line_room(S, left.w - lgw))), act, align='right'))
        side = min(S.pt(SIDE_W), above.w * store.SIDE_MOST)
        fb, cb = above.across([side, None], S.pt(store.SIDE_GAP))
        ff = scr.add(_frame(S, fb, 'the pack', on_pack)); note = noted(ff.inner, ff.inner); lay_pack(S, scr, ff.inner, pack, sel, drawn=not (note and note[4]))
        cf = scr.add(_frame(S, cb, 'in this pack'))
        hb, tiles = cf.inner.cut_top(w.section_head_h(S, 'lead'), 0)
        scr.add(w.section_head(S, hb, K('menu.packs.contents'), form='lead'))
        lay_tiles(S, scr, tiles, things, sel, focus)
    else:
        body = scr.add(chrome.legend(S, legend_items(S, sel), head.body)).rest
        fb, cb = body.across([Fr(4), Fr(5)], S.pad)
        ff = scr.add(_frame(S, fb, 'the pack'))
        abox, rest = ff.inner.cut_bottom(action_room(S, ff.inner.w), S.pad_s)
        els, plate = lay_action(S, abox, pack, act)
        note = noted(rest, ff.inner, None, abox, plate); lay_pack(S, scr, rest, pack, None, drawn=not (note and note[4]))
        scr.add(els); scr.add(stay_line(S, Box(abox.x, abox.y, abox.w, plate.y - g - abox.y), act))
        cf = scr.add(_frame(S, cb, 'in this pack'))
        hb, rest = cf.inner.cut_top(w.section_head_h(S, 'lead'), 0)
        scr.add(w.section_head(S, hb, K('menu.packs.contents'), form='lead'))
        nm = w.L(N(sel), 'name', lines=2); kd = w.L(kind_of(sel), 'fine', tone='dim')
        wh = max(w.L(N(i), 'name', lines=2).h(S, rest.w) for i in things) + kd.h(S, rest.w)
        # the tiles' window holds six things whole (three rows of two; the computer two rows of three, P2C-192 (h) (1)); the preview takes the rest, and never under PREVIEW_LEAST of the room
        # and where a larger Text size makes the words under the preview and the tiles higher, the window gives up whole rows, down to one, until the
        # preview's picture room is PREVIEW_OVER_TILE times a tile's height or more (MEASURED 7:02 PM MT: the computer at 150% left the ring 84.5 px beside tiles 145 px high)
        gr = grid(S, w.Scroll(S, Box(rest.x, rest.y, rest.w, 4 * S.row_min), ring=True, name='contents').content.w, things); most = rows_in_view(gr)
        for rows in range(most, 0, -1):
            pvh = r05(max(rest.h * PREVIEW_LEAST, rest.h - S.pad - tiles_need(S, rest, things, rows)))
            if rows == 1 or pvh - wh - g >= PREVIEW_OVER_TILE * gr.cell_h: break
        if rows != most:
            scr.propose(f'CURE, {S.name} at Text size {S.text_scale:g}: the contents\' window holds {rows} whole row{"s" if rows > 1 else ""} of tiles, not {most}, '
                        f'so that the preview\'s picture room ({pvh - wh - g:g}) is {PREVIEW_OVER_TILE:g} times a tile\'s height ({gr.cell_h:g}) or more.')
        pv, tiles = rest.cut_top(pvh, S.pad)
        words, sh = pv.cut_bottom(wh, g)
        scr.add(show(S, sh, sel))
        scr.add(w.lines(S, words, [nm, kd], align='center', valign='top', name='the thing selected'))
        lay_tiles(S, scr, tiles, things, sel, focus)

    if act == 'pressed': sheet(S, scr)
    if note:
        scr.add(w.notice(S, note[0], note[1], lines=note[2], valign=note[5], skin='notice', name=f'notice {which}'))
        for line in note[3]: scr.propose(line)
    for line in PROPOSALS: scr.propose(line)
    return scr.layout()
