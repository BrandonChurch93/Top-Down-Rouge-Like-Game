"""The list of packs (list id `packs`; RULINGS-G2 P2C-184 (d), (f), (g), (l) and P2C-185 (a), (b)). The Store's header
with Back and the title and no wallet; one card for each pack, newest first, an owned pack in its place: the pack's
picture whole (16 by 9), its name, its one line, and in ONE place the store's own price string or `Owned` with the tick.
A card opens the pack's page (module `pack_page`) and never starts a purchase. At the foot `RESTORE PURCHASES`
and beside it its answer (RULINGS-G2 P2C-192 (g)).
Run:  python3 make.py packs --text-scale all
No sheet is painted for this screen: every part is the library's and the Store's (no new kit piece, P2C-184).
The three packs are SAMPLES (P2C-185 (b)): no pack is written yet. Their things are read from the Store's catalogue, their
pictures are land paintings already under art/ with the word SAMPLE across them, their prices are sample strings.
The module also holds what the pack's page shares with it (the sample packs, the picture, the price place).
"""
from dk import art, chrome, shapes, strings, widgets as w
from dk.box import Box, r05
from dk.chrome import Screen
from dk.el import F, K, N, LayoutError, part, picture
from screens import store                          # read only: the Store's catalogue helpers and its rest rule

ID = 'packs'
TITLE = 'Packs, the list'
SHEETS = []                                        # none painted (P2C-184: built from the Store's parts)

PIC = (16, 9)                                      # STATED P2C-185 (a): a pack's picture is 16 by 9, shown whole
PRICE_ROOM = 'Rp 2.490.000,0'                      # STATED P2C-185 (b): the price place is counted with room for 14 characters (this string is 14, counted only, never drawn)
ROW_PIC_W = 160                                    # PROPOSAL: the picture's width on a row card (the sideways phone): 160 by 90 pt at Text size 100%
COLS = {'upright_phone': (1, 'tall'), 'sideways_phone': (1, 'row'), 'ipad': (2, 'tall'), 'computer': (3, 'tall')}   # PROPOSAL, see PROPOSALS
WAIT = 'icon.stat.hourglass'                       # STAND-IN: the kit has no waiting mark (MEASURED parts/parts.json, Dec 1, 2026, 5:03 PM MT)
WAIT_NOTE = 'STAND-IN: the kit\'s `icon.stat.hourglass` stands in for a waiting mark; the kit has none (P2C-184 (f) 1 asks one)'
SAMPLE_NOTE = 'STAND-IN: a land painting already under art/ with SAMPLE across it stands in for a pack\'s picture; no pack is painted (P2C-185 (b))'


def _of(table, n, skip=0):
    """The first n things of a catalogue table the Store sells for gold from the start and that are painted."""
    ids = [i for i in strings.names.ids() if strings.names.get(i).get('table') == table
           and strings.names.get(i)['row'].get('opened by', '').startswith('Start') and store.art_of(i)]
    return ids[skip:skip + n]


def _things(n_each, tables=None, skip=0):
    return [i for t in (tables or store.TABLES) for i in _of(t, n_each, skip)]


# P2C-185 (b): the three sample packs. `price` is the store's own string (None: owned). Newest first: A, B, the long one.
PACKS = {
    'a': dict(name='Sample Pack A', line='Sample only. Not a real pack.', things=_things(1), price='$0.00', owned=False, art='LA1'),
    'b': dict(name='Sample Pack B', line='Sample only. Not a real pack.', things=_things(1, store.TABLES[:2], skip=1), price=None, owned=True, art='LA2'),
    'long': dict(name='Sample pack of 25 letters', line='Sample line at the longest a line may be: 45.', things=_things(2, skip=2),
                 price='Rp 249.000,00', owned=False, art='LA3'),
}
ORDER = ['a', 'b', 'long']

PROPOSALS = [
    'STATED P2C-192 (g) (1), (2), (7), built as the writer proposed: how the cards stand. Upright phone: one column of tall cards, the picture across the card (321 by 180.5 pt) over the name, the line '
    'and the price place: two packs stand whole and the list scrolls. Sideways phone: one column of row cards, the picture at the left (160 by 90 pt), '
    'the name over the line, the price place at the right end, as Vampire Survivors lays its own list: two rows stand whole. iPad: two columns of tall '
    'cards. Computer: three columns of tall cards. Why: the painting is what sells a pack, so it is as large as the shape lets two packs be seen at once. '
    'The other arrangement (not drawn): row cards on every shape, three or more packs in view and each picture about a quarter of the size.',
    'STATED P2C-192 (g) (1): the price place: at the card\'s foot, at its right end, in `number`: the store\'s price string; or `Owned` with the tick; or, while the '
    'price is not read yet, the waiting mark. One place, one thing in it. It is no button and has no plate: the whole card is the control and opens the page.',
    'PROPOSAL, the store not reached: the price place of a pack not owned stands EMPTY (nothing stands in for a price that is not known, and a waiting mark '
    'would promise one); a note with `Cannot reach the store.` and `TRY AGAIN` stands over the list, under the header, and the list starts under it. '
    'An owned pack still reads `Owned`. The other arrangement (not drawn): the waiting mark stays in the price place.',
    'STATED P2C-192 (g) (3), (4): `RESTORE PURCHASES` is a `second` button at the foot\'s trailing end on every shape, as wide as its word asks; it spans '
    'nowhere. The restore\'s answer is a line in the foot\'s row at the button\'s leading side, set against the button, on up to two lines (`small`); where it asks more than two lines there (the upright phone at 125% and 150%) it stands on a row of its own over the button (P2C-193); it '
    'stays until the list is left or the button is pressed again; the row has one height in every state at a Text size. No tooltip is drawn on this page. '
    'Which answer shows when: P2C-189 (g).',
    'PROPOSAL, focus: the first focus stands on the first card; the order is the cards, `RESTORE PURCHASES`, Back. Nothing on this screen starts a purchase.',
]


def moments():
    def mo(mid, entry, note, **state): return {'id': mid, 'entry': entry, 'state': state, 'note': note}
    return [
        mo('three_packs', 'Main menu, Packs', 'Three sample packs, newest first: Sample Pack A at $0.00, Sample Pack B owned, the pack with the longest name and line at Rp 249.000,00'),
        mo('prices_not_read', 'Main menu, Packs, before the store answers', 'The prices are not read yet: the waiting mark in the price place of the two packs not owned; Sample Pack B reads Owned', prices='wait'),
        mo('store_not_reached', 'Main menu, Packs, the store does not answer', 'Cannot reach the store. and TRY AGAIN over the list; the cards, their pictures and Owned still show', prices='none'),
        mo('restore_restored', 'Packs, RESTORE PURCHASES pressed', 'The answer Purchases restored. in the foot\'s row, against the button', answer='menu.packs.restored'),
        mo('restore_none', 'Packs, RESTORE PURCHASES pressed', 'The answer Nothing to restore. in the foot\'s row, against the button', answer='menu.packs.restore_none'),
        mo('restore_failed', 'Packs, RESTORE PURCHASES pressed', 'The answer Could not restore. Try again. in the foot\'s row, against the button', answer='menu.packs.restore_failed'),
        mo('focus_first_card', 'Main menu, Packs, with a controller', 'The focus ring on the first card; the legend names Back',
           focus='card', device={'computer': 'pad', 'touch': 'pad'}),
    ]


# ------------------------------------------------------------------ shared with the pack's page
def shape_of(S, st):
    dev = (st.get('device') or {}).get('touch' if S.is_touch else 'computer')
    return S.using(device=dev) if dev and dev != S.device else S


def pic_box(room):
    """The largest 16 by 9 box in `room`, centred at its top: the picture is shown whole, never cropped or stretched (P2C-185 (a))."""
    wd = min(room.w, room.h * PIC[0] / PIC[1]); wd = int(wd * 2) / 2
    return Box(r05(room.cx - wd / 2), room.y, wd, r05(wd * PIC[1] / PIC[0]))


def pack_picture(S, box, pack, name='pack picture', fit='contain'):
    """A pack's picture in its 16 by 9 box, with SAMPLE across the sample picture (P2C-185 (a): on the sample only). The word stands on a
    dark band of its own so it reads on any painting (P2C-183 (d)).
    fit: `contain` (the picture whole in its 16 by 9 box) or `cover` (the picture cut to a box that is lower than 16 by 9: Project Planner's
    ruling of 2:57 AM MT, Dec 2, for a card whose picture's box gives height so that the cards stand whole; STATED: `No picture stands
    narrower than its name's edge`)."""
    p = PACKS[pack]; out = [picture(box, art.path(p['art'], S=S, box=box), name=f'{name} {pack}', fit=fit)]
    out[0]['note'] = SAMPLE_NOTE
    word = F('SAMPLE', 'the word across a sample pack\'s picture (P2C-185 (a)); it never ships')
    band = box.centre(h=r05(w.L(word, 'head', tone='gold').h(S, box.w) + S.pad_s))
    out.append(w.dim(S, 'panel', box=band, name=f'sample band {pack}'))
    out.append(w.at_edge(w.text(S, band, word, 'head', tone='gold', name=f'sample word {pack}'), 'picture'))      # stamp 24 item 3: the word is part of a picture, and the foot's rules pass it by
    return out


def price_words(pack): return F(PACKS[pack]['price'], 'the store\'s own price string for the pack, as the store gives it (P2C-184 (e); a sample here)')


def price_w(S):
    """The width of the price place: the widest of 14 characters of a price (P2C-185 (b)), `Owned` with its tick and `Pending`, in `number`."""
    return r05(max(w.L(F(PRICE_ROOM, 'price room'), 'number').width(S), owned_line().width(S)) + 1)


def owned_line(): return w.L(K('menu.packs.owned'), 'number', icon='tick')


def wait_mark(S, box, align='right', name='waiting mark'):
    """The waiting mark in the price's place (P2C-184 (f) 1): a stand-in, the kit's hourglass at the line's height."""
    h = r05(S.drawn('number') * 1.2); x = box.x1 - h if align == 'right' else r05(box.cx - h / 2)
    e = part(Box(x, r05(box.cy - h / 2), h, h), WAIT, name=name); e['note'] = WAIT_NOTE
    return e


def price_place(S, box, pack, prices, align='right', name=None):
    """The ONE place on a card that holds the price string, `Owned` with the tick, the waiting mark, or nothing (the store not reached)."""
    p = PACKS[pack]; nm = name or f'price place {pack}'
    if p['owned']: return [owned_line().make(S, box, align=align, name=nm)]
    if prices == 'wait': return [wait_mark(S, box, align, nm)]
    if prices == 'none': return []
    return [w.L(price_words(pack), 'number', tone='gold').make(S, box, align=align, name=nm)]


def name_line(pack, role='name', lines=2): return w.L(F(PACKS[pack]['name'], 'a pack\'s name (2 to 25 characters, P2C-185 (a); a sample here)'), role, tone='gold' if role == 'head' else None, lines=lines)


def line_line(pack, lines=3): return w.L(F(PACKS[pack]['line'], 'a pack\'s one line (45 characters at most, P2C-185 (a); a sample here)'), 'small', style='text', lines=lines)


# ------------------------------------------------------------------ the cards
def _inset(S):
    c = w.card(S, Box(0, 0, 400, 400), tapped=True, wide=False, label='probe')
    return c.inner.x


def card_plan(S, width, form, air=0):
    """One size of card for the list: the picture's box and the words' rooms inside a card `width` wide, for the pack whose words ask the most.
    The price place. A tall card: a row of its own at the card's foot, as wide as the card's room, the string at its right end: a string that
    asks more than the 14 characters counted runs on to the left in its own row and takes nothing from the name or the picture. A row card:
    a column at the card's right end as wide as 14 characters or the widest string of the list, whichever is more: a longer string takes its
    width from the words' column (the name and the line take one more line and the card its height), never from the picture (P2C-187 (b)).
    air: height added to (or, under zero, taken from) the bare ground of the card: the list's rest (P2C-161 (d)). A tall card shares it in
    equal parts between the gap over the name, the gap over the price place and the gap under it (P2C-192 (g) (1))."""
    pin = _inset(S); iw = width - 2 * pin; g = S.pad_s / 2
    pw = max([price_w(S)] + [r05(w.L(price_words(k), 'number', tone='gold').width(S) + 1) for k in ORDER if PACKS[k]['price']])
    if form == 'tall':
        pic = pic_box(Box(pin, pin, iw, 9999)); full = pic.h
        nh = max(name_line(k).h(S, iw) for k in ORDER); lh = max(line_line(k).h(S, iw) for k in ORDER); ph = owned_line().h(S, iw)
        take = max(0, -air - S.pad_s)             # what the bare ground cannot give (it gives S.pad_s at the most) the picture's box gives in height: the box keeps its width and the picture is cut to it (STATED by Project Planner, 2:57 AM MT, Dec 2)
        if take: pic = Box(pic.x, pic.y, pic.w, r05(full - take)); air = air + (full - pic.h)
        a3 = int(air / 3 * 2) / 2                 # P2C-192 (g) (1): what a card grows is shared in equal parts by the gap over the name, the gap over the price place and the gap under it
        name = Box(pin, r05(pic.y1 + S.pad_s + a3), iw, nh); line = Box(pin, name.y1 + g, iw, lh); price = Box(pin, r05(line.y1 + g + a3), iw, ph)
        return dict(h=r05(price.y1 + pin + air - 2 * a3), pic=pic, name=name, line=line, price=price, price_w=pw, pic_full=full, pic_fit='cover' if take else 'contain')
    pic_w = S.pt(ROW_PIC_W); ww = iw - pic_w - pw - 2 * S.pad
    nh = max(name_line(k).h(S, ww) for k in ORDER); lh = max(line_line(k).h(S, ww) for k in ORDER)
    ih = max(r05(pic_w * PIC[1] / PIC[0]), nh + g + lh) + max(0, air)
    pic = pic_box(Box(pin, pin, pic_w, ih)); pic = Box(pic.x, r05(pin + (ih - pic.h) / 2), pic.w, pic.h)
    words = Box(pic.x1 + S.pad, r05(pin + (ih - nh - g - lh) / 2), ww, nh + g + lh)
    return dict(h=r05(ih + 2 * pin), pic=pic, name=Box(words.x, words.y, ww, nh), line=Box(words.x, words.y + nh + g, ww, lh),
                price=Box(pin + iw - pw, pin, pw, ih), price_w=pw)


def lay_card(S, at, plan, pack, prices, focus=False):
    """One pack's card at `at` (the content's space). The name stands on the card's ground, never on the painting (P2C-185 (a))."""
    def mv(b): return Box(at.x + b.x, at.y + b.y, b.w, b.h)
    out = [w.card(S, at, tapped=True, wide=False, focus=focus, label=f'pack {pack}')]
    out += pack_picture(S, mv(plan['pic']), pack, fit=plan.get('pic_fit', 'contain'))
    out.append(name_line(pack).make(S, mv(plan['name']), align='left', valign='top', name=f'pack name {pack}'))
    out.append(line_line(pack).make(S, mv(plan['line']), align='left', valign='top', name=f'pack line {pack}'))
    out += price_place(S, mv(plan['price']), pack, prices)
    return out


REST_LEAST = 1 / 3      # STATED P2C-147 (j), P2C-161 (d): at a list's rest the row cut by the window's foot shows a third of its height or more, or nothing
ROW_LOWER = 0.06        # STATED P2C-161 (d) (1): the rows may be lowered by 6% or less so that the cut row shows a third
GAP_MOST = 2            # STATED P2C-161 (d) (2): after their height the rows' gaps may grow, up to twice the gap


def rest_cut(boxes, high, ring):
    """The row cut by the window's foot where the list rests unscrolled: (what it shows, its height, the foot of the last whole row, its top),
    in the content's space; None where no row is cut. The module's own (it asks nothing of the Store's module)."""
    rows = sorted({(round(b.y, 2), round(b.h, 2)) for b in boxes}); above = 0
    for y, h in rows:
        if y + ring >= high - 0.01: break
        if y + h + ring > high + 0.01: return (r05(high - y - ring), h, above, y)
        above = y + h
    return None


def settle(cells, high, ring, gap, h0, lower=0, grow=True, whole_lower=0):
    """A list's rest (P2C-147 (j), P2C-161 (d)): the row cut by the window's foot shows a third or more of its height, or nothing.
    cells(h, row gap): the rows' boxes in the content's space. (0) where the rows lowered by `whole_lower` pt or less (6% or less) let the whole list
    stand in the window, they are lowered and nothing scrolls (PROPOSAL, round 3 read: the computer at 150% with the store not reached showed three
    cards whose feet were cut and a bar that scrolled 18 px); else (1) the rows are lowered, by `lower` pt at the most (6% or less, and never
    under what their words ask), where that makes the cut row show a third; (2) else the rows grow until whole rows fill the window, their
    height first (grow) and then their gaps, up to twice the gap; (3) what is left moves the window's foot.
    Returns (the rows' height, the row gap, the window's height, the sentence or None)."""
    def cut(h, rg): return rest_cut(cells(h, rg), high, ring)

    def under(c): return c is not None and c[0] / c[1] < REST_LEAST - 0.001

    def rest(h, rg):
        c = cut(h, rg); rows = len({round(b.y, 2) for b in cells(h, rg) if b.y1 <= c[3] + 0.01})
        return high - (ring + c[2] + min(ring, max(0, c[3] - c[2]))), rows
    def whole(h): return max(b.y1 for b in cells(h, gap)) + 2 * ring <= high + 0.01
    if whole_lower and not whole(h0):              # (0) PROPOSAL of the Packs writer (round 3 read): where the rows lowered by `whole_lower` or less let the WHOLE list stand in the window, they are lowered and nothing scrolls
        h = h0 - 0.5
        while h >= h0 - whole_lower - 0.001:
            if whole(h):
                return h, gap, high, (f'the rows are {h:g} high, not {h0:g} ({100 * (1 - h / h0):.1f}% lower), so that the whole list stands in the window and nothing scrolls '
                                      f'(P2C-161 (d) (1): 6% or less; at {h0:g} the list asked {max(b.y1 for b in cells(h0, gap)) + 2 * ring - high:g} more than the window has)')
            h -= 0.5
    was = cut(h0, gap)
    if not under(was): return h0, gap, high, None
    tail = f'(P2C-161 (d): it showed {was[0]:g} of {was[1]:g} pt)'
    h = h0 - 0.5
    while h >= h0 - lower - 0.001:
        c = cut(h, gap)
        if not under(c):
            shows = f'shows {c[0]:g} of {c[1]:g} pt, a third or more' if c else 'is no longer cut'
            return h, gap, high, f'the rows are {h:g} high, not {h0:g} ({100 * (1 - h / h0):.1f}% lower), so that the row cut by the window\'s foot {shows} {tail}'
        h -= 0.5
    h = h0; rg = gap; parts = []
    bare, rows = rest(h, rg)
    if grow and rows and bare >= 0.5 * rows: h = h0 + int(bare / rows * 2) / 2; parts.append(f'the rows are {h:g} high, not {h0:g}')
    if under(cut(h, rg)):
        bare, rows = rest(h, rg)
        if rows > 1 and bare >= 0.5 * (rows - 1):
            rg = gap + min((GAP_MOST - 1) * gap, int(bare / (rows - 1) * 2) / 2); parts.append(f'the gap between rows is {rg:g}, not {gap:g}')
    c = cut(h, rg)
    if under(c):
        new = r05(ring + c[2] + min(ring, max(0, c[3] - c[2]))); parts.append(f'the window\'s foot moves up by {high - new:g} pt, what is left'); high = new
    return h, rg, high, f'{" and ".join(parts)}, so that whole rows fill the window and nothing of the next row shows at rest {tail}'


TAIL_SAID = ('PROPOSAL of the Packs writer, after Project Planner\'s mails of Dec 1, 7:45 PM and 8:36 PM MT (going into P2C-193 (e)): P2C-186 (b) holds at a '
             'list\'s end stop, so where the window\'s top would cut letters there the content ends with bare ground under its last row: the least, by half '
             'points and less than one row, that sets the cut clear of every room of words. It shows at the end stop only')


def word_rooms(e, oy=0):
    """The rooms of words in a thing laid in a list, as (top, foot) in the content's space: every line of words, a figure among them. A picture and a
    mark are none (Project Planner, 8:36 PM MT, Dec 1: no tail is owed for a picture or an icon alone), nor is the stand-in's `SAMPLE`."""
    b = e.get('box')
    if not b: return []
    y = oy + b[1]; words = e.get('text') or e.get('text_key') or e.get('name_id')
    own = [(y, y + b[3])] if words and not str(e.get('name', '')).startswith('sample word') else []
    return own + [s for k in e.get('children') or [] for s in word_rooms(k, y)]


def end_tail(S, scr, lst, row, what, rows=()):
    """The list's end stop (P2C-186 (b) there; TAIL_SAID): the tail laid, in pt. Called once, when the list holds all its things and before it is scrolled
    or added to the screen. A list that does not scroll, or whose end cuts no room of words, takes none. rows: the rows' boxes in the content's space:
    the end stop's top never parts a row's words (STATED by Project Planner, 9:31 PM MT, Dec 1): where the least tail would hide some of a row's words
    and show the rest (a kind word without its name), the tail reaches that row's foot and clears the row whole.
    The window's height is the library's settled one (lst.settle(), stamp 23: the foot that shows no sliver of a line), never the room given; the tail
    is the library's (lst.tail()): the content ends with it and nothing is drawn in it."""
    win = lst.settle(); ring = lst.ring; most = lst.height() - win.h          # after settle() the list's things stand moved in by the ring's reach
    if most <= 0.01: return 0
    rooms = [s for k in lst.kids for s in word_rooms(k)]

    def cut(t): return [s for s in rooms if s[0] + 0.01 < most + t < s[1] - 0.01]
    was = cut(0); t = 0
    if not was: return 0
    while cut(t) and t < row: t += 0.5
    head = f'CURE, {S.name} at Text size {S.text_scale:g}: the {what} at the end stop: without a tail the window\'s top would cut a room of words {was[0][1] - was[0][0]:g} pt high, {most - was[0][0]:g} pt into it'
    if cut(t) or t > row - 0.01:
        scr.propose(f'{head}; the tail that would cure it is a row\'s height ({row:g} pt) or more, so none is laid.'); return 0
    least = t; c = most + t
    for top, foot in sorted({(round(b.y + ring, 2), round(b.y1 + ring, 2)) for b in rows}):
        if not top + 0.01 < c < foot - 0.01: continue
        mine = [s for s in rooms if s[0] > top - 0.01 and s[1] < foot + 0.01]
        if any(s[1] < c + 0.01 for s in mine) and any(s[0] > c - 0.01 for s in mine): t = r05(foot - most)
    lst.tail(t)
    third = win.h / 3
    whole = (f'the least tail that clears the letters ({least:g} pt) would leave some of a row\'s words without the rest, so the tail reaches the row\'s foot and '
             f'clears the row whole (Project Planner, 9:31 PM MT, Dec 1); ' if t != least else '')
    scr.propose(f'{head}; {whole}the content ends with {t:g} pt of bare ground, so that the cut runs through no letters (less than a row of {row:g} pt; '
                f'{"OVER" if t > third + 0.01 else "under"} a third of the window of {win.h:g} pt, which is {third:.1f}).')
    return t


def rest_foot(S, scr, lst, rows, what):
    """The window's foot at rest is the library's since stamp 23 (w.Scroll.settle(): no sliver of a line of words; the window's note begins `FOOT ROSE`).
    This gives the settled window and keeps the order ruled for the third (Project Planner, 10:57 PM MT, Dec 1; dk/README.md): the sliver first, then
    the third. Where the foot rose and the cut row then shows under a third of its height (P2C-161 (d)), the sliver rule governs and the sentence, which begins `NOT BOTH`, says so."""
    win = lst.settle(); c = rest_cut(rows, win.h, lst.ring) if lst.rise else None
    if c is not None and c[0] / c[1] < REST_LEAST - 0.001:
        scr.propose(f'NOT BOTH (P2C-193 (ab) (4)), {S.name} at Text size {S.text_scale:g}: the {what} at rest: the window\'s foot stands {lst.rise:g} pt higher than its room so that it '
                    f'shows no sliver of a line of words, and the cut row then shows {c[0]:g} of {c[1]:g} pt, under a third (P2C-161 (d)): the sliver rule governs.')
    return win


def lay_list(S, scr, box, prices, focus):
    """The cards in a list that scrolls, at rest by P2C-161 (d) (settle): a card is as high as its picture and its words ask, so what a card
    gives or takes is bare ground between the picture, the words and the price. The order ruled by Project Planner (10:57 PM MT, Dec 1; dk/README.md):
    the library's window fixes its foot first (the sliver); where the cut card then shows under a third, the rows are counted again in the room that
    remains and the window is asked once more, two turns at most; where both still do not hold the sliver rule governs and rest_foot() says so."""
    cols, form = COLS[S.name]
    probe = w.Scroll(S, box, ring=True, name='packs'); W = probe.content.w; ring = probe.ring; gap = S.gap
    cw = r05((W - (cols - 1) * gap) / cols - 0.25) if cols > 1 else W
    try: plan = card_plan(S, cw, form)
    except LayoutError:
        if cols == 1: raise
        cols = 1; cw = W; plan = card_plan(S, cw, form)
        scr.propose(f'CURE, {S.name} at Text size {S.text_scale:g}: the cards stand in one column (a word of a card did not hold in {COLS[S.name][0]}).')
    h0 = plan['h']

    def cells(h, rgap): return [Box((k % cols) * (cw + gap), (k // cols) * (h + rgap), cw, h) for k in range(len(ORDER))]
    room = box.h; plan0 = plan; turns = 0
    while True:
        h, rgap, high, said = settle(cells, room, ring, gap, h0, lower=min(ROW_LOWER * h0, S.pad_s) if form == 'tall' else 0,
                                     whole_lower=min(ROW_LOWER * h0, S.pad_s + r05(ROW_LOWER * plan0['pic_full'])) if form == 'tall' else 0)
        plan = card_plan(S, cw, form, air=h - h0) if h != h0 else plan0
        air = h - h0
        while plan['h'] > h + 0.01 and air > h - h0 - 2: air -= 0.5; plan = card_plan(S, cw, form, air=air)       # the picture's box stands on half points: never a card higher than counted
        if plan['pic'].h < plan0['pic'].h - 0.01:
            said += (f'; the bare ground of a card gives {S.pad_s:g} at the most, so the picture\'s box gives the rest of its height: the box is {plan["pic"].w:g} by {plan["pic"].h:g}, not '
                     f'{plan0["pic"].w:g} by {plan0["pic"].h:g} ({100 * (1 - plan["pic"].h / plan0["pic"].h):.1f}% lower), as wide as the card\'s room, and the picture is cut to it at its head and foot '
                     f'(STATED by Project Planner, 2:57 AM MT, Dec 2: no scroll, and no picture stands narrower than its name\'s edge)')
        lst = w.Scroll(S, Box(box.x, box.y, box.w, high), ring=True, name='packs')
        rows = cells(plan['h'], rgap)
        for k, (pack, b) in enumerate(zip(ORDER, rows)):
            for e in lay_card(S, b, plan, pack, prices, focus=(focus == 'card' and k == 0)): lst.add(e)
        win = lst.settle(); c = rest_cut(rows, win.h, ring) if lst.rise else None
        if c is None or c[0] / c[1] >= REST_LEAST - 0.001 or turns == 2: break
        turns += 1; room = win.h
    if said: scr.propose(f'CURE, {S.name} at Text size {S.text_scale:g}: {said}.')
    if turns: scr.propose(f'CURE, {S.name} at Text size {S.text_scale:g}: the list of packs at rest: the rows were counted {turns} time{"s" if turns > 1 else ""} more in the room the '
                          f'window\'s foot left (Project Planner\'s order of 10:57 PM MT, Dec 1: the sliver first, then the third in the room that remains, two turns at most): '
                          f'the window is {win.h:g} pt high in a room of {box.h:g}, the cards {plan["h"]:g} (their words ask {h0:g}).')
    rest_foot(S, scr, lst, rows, 'list of packs')
    end_tail(S, scr, lst, plan['h'], 'list of packs', rows)
    scr.add(lst)
    return lst, plan, cols


def restore_words(): return K('menu.packs.restore')


ANSWERS = ('menu.packs.restored', 'menu.packs.restore_none', 'menu.packs.restore_failed')    # P2C-189 (g): one pack or more read as owned; none; the read failed


def answer_line(key): return w.L(K(key), 'small', style='text', lines=2)


def foot(S, scr, room, answer=None, focus=False):
    """The foot's row (P2C-192 (g) (3), (4)): `RESTORE PURCHASES`, a `second` button as wide as its word asks, at the row's trailing end on
    every shape (it spans nowhere: it is not the page's one action); the restore's answer as a line at the button's leading side, set against
    the button; the key legend at the row's leading end (the upright phone: under the row). The row has ONE height in every state at a Text
    size: the button's, or that of the lines the longest answer takes beside the plate, whichever is more.
    Where the longest answer asks more than two lines beside the plate (the upright phone at 125% and 150%), the answer stands on a row of its
    own over the button, across the page, in every state at that Text size (P2C-193, Project Planner's words of 7:42 PM MT, Dec 1).
    Returns (the button, the room above the row)."""
    action = restore_words(); kind = 'second'; bh = w.row_h(S, [(action, kind)])
    if S.is_upright: room = scr.add(chrome.legend(S, BACK, room)).rest
    bw = min(room.w, max(w.button_w(S, action, kind), S.pt(160)))
    lines = [answer_line(k) for k in ANSWERS]; aw = room.w - bw - S.pad
    lgw = 0 if S.is_upright else legend_w(S, BACK); lgw = lgw + S.pad if lgw else 0
    most = max(ln.need(S, aw - lgw) for ln in lines)
    own = most > 2                                                   # P2C-193: the answer on a row of its own over the button where it asks more than two lines beside it
    rh = bh if own else max([bh] + [ln.h(S, aw) for ln in lines])
    bar, above = room.cut_bottom(rh, S.gap); plate = bar.right(bw).centre(h=bh); left = Box(bar.x, bar.y, aw, bar.h)
    if not S.is_upright: scr.add(chrome.legend(S, BACK, left))
    spot = Box(left.x + lgw, bar.y, left.w - lgw, bar.h)
    if own:
        spot, above = above.cut_bottom(max(ln.h(S, room.w) for ln in lines), S.gap)
        scr.propose(f'CURE, {S.name} at Text size {S.text_scale:g}: the restore\'s answer stands on a row of its own over the button ({spot.w:g} by {spot.h:g} pt, the same in every '
                    f'state), not beside it, where it asked {most} lines in {aw - lgw:g} pt (STATED by Project Planner, 7:42 PM MT, Dec 1, for P2C-193).')
    btn = scr.add(w.button(S, plate, action, kind, focus=focus, name='restore purchases'))
    if answer: scr.add(answer_line(answer).make(S, spot, align='right', valign='center', name='restore answer'))
    return btn, above


BACK = [({'keys': 'Esc', 'pad': ('B', 'cap.round')}, K('menu.common.back'))]


def legend_w(S, items):
    """The width the key legend's items take on one row (0 on touch, where no legend is drawn), measured as chrome.legend measures them."""
    if not S.shows_focus: return 0
    its = []
    for it in items:
        g = it[0]; kind = it[2] if len(it) > 2 else None
        if isinstance(g, dict):
            g = g.get(S.device)
            if g is None: continue
            if isinstance(g, tuple): g, kind = g
        its.append((g, it[1], kind) if kind else (g, it[1]))
    h = S.grown(S.cap_h, 'fine')
    return sum(w.legend(S, Box(0, 0, 100000, h), [it]).b.w for it in its) + S.pad * max(0, len(its) - 1)


def unreachable_band(S, scr, room):
    """`Cannot reach the store.` and `TRY AGAIN` (P2C-184 (f) 2) as one band at the top of `room`: the note part (it stays while its cause
    stays) and a small button at its right end. Returns the room under it."""
    words = K('menu.packs.unreachable'); again = K('menu.packs.try_again')
    bw = w.button_w(S, again, 'small') + S.pt(8); nw = room.w - bw - S.pad        # P2C-192 (g) (6): the plate is 8 pt wider than its word asks
    h = max(w.note_h(S, words, nw), S.tap or S.row_min)
    band, rest = room.cut_top(h, S.gap)
    scr.add(w.note(S, Box(band.x, band.y, nw, h), words, name='store not reached'))
    scr.add(w.button(S, Box(band.x1 - bw, band.y, bw, h), again, 'small', name='try again'))
    return rest


def build(S, m):
    st = m['state']; S = shape_of(S, st); focus = st.get('focus') if S.shows_focus else None
    prices = st.get('prices', 'read')
    scr = Screen(S, f'{TITLE}, {m["id"]}', ID)
    scr.add(w.backdrop(S))
    head = scr.add(chrome.header(S, K('menu.packs.title')))          # the Store's header, no wallet (P2C-184 (d))
    btn, body = foot(S, scr, head.body, answer=st.get('answer'))
    if prices == 'none': body = unreachable_band(S, scr, body)
    lay_list(S, scr, body, prices, focus)
    for line in PROPOSALS: scr.propose(line)
    return scr.layout()
