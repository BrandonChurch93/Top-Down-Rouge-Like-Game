"""Worked example 2: the Store (SCREENS-menus.md, Round 6 Store, Loadout and prompts; line 541 as amended by LR-K7).
A view that fills the screen: header, six tabs, a list that scrolls, a fixed preview and one docked action.
Run:  python3 make.py _example_store
"""
from dk import art, chrome, strings, widgets as w
from dk.box import Fr
from dk.chrome import Screen
from dk.el import K, N, num

ID = 'UI40'
TITLE = 'Store'
SHEETS = ['UI40']                   # the Round 6 sheet this module replaces

TABS = ['menu.store.tab_weapons', 'menu.store.tab_armour', 'menu.store.tab_dyes',
        'menu.store.tab_banners', 'menu.store.tab_card_frames', 'menu.store.tab_horse_cloth']

# The plan's own numbers, named here with their source (a module has no other bare number).
TAB_ROWS = 2                        # STATED RULINGS-G2 third corrections list, point 18: the upright Store's tabs take two rows; a view names its rows, one where it names none
PREVIEW_H = 172                     # STATED SCREENS-menus.md line 541 as amended by LR-K7: preview y 236 to 408
NAME_H = 48                         # STATED the same line: name and status from y 690, Buy at y 746, 8 pt between
CARD_W = 135                        # PROPOSAL: the least width of a stock card at 100% text (a two-line name fits)
SIDE_W = 272                        # STATED SCREENS-menus.md line 542: sideways, left preview and Buy 272 pt wide

# Save B (SCREENS-menus.md line 457): wallet 4,825, Keep Levels 1 to 9 cleared, Vane not beaten.
WALLET = 4825
STOCK = [('armour_tourney_champion', 'price'), ('armour_old_legion', 'price'),
         ('armour_borderland_keep', 'lord', 'enemy_la1_castellan_vane'),
         ('armour_crowned_marshal', 'achievement', 'achievement_dawnbringer', 9, 80),
         ('armour_lion_knight', 'price'), ('armour_raven_knight', 'price')]


def moments():
    return [{'id': 'buy', 'entry': 'Main menu, Store, Armour tab', 'state': {'tab': 1, 'selected': 0, 'scroll': 0},
             'note': 'Tourney Champion selected, 700 gold, wallet 4,825: Buy is shown'},
            {'id': 'locked', 'entry': 'Store, Armour tab, tap Borderland Keep', 'state': {'tab': 1, 'selected': 2, 'scroll': 0},
             'note': 'A lord-locked look: no Buy, and the dock keeps its room so nothing moves'}]


def price(item):
    """The price in the catalogue's own words (GAME-PLAN-catalogue.md owns it), as a whole number."""
    return int(strings.names.get(item)['row']['price (gold)'].replace(',', ''))


def status(S, entry, long=False):
    """One line that says where a look stands: its price, or what opens it. long=True is the line in the detail."""
    kind = entry[1]
    if kind == 'price':
        return w.L(K('menu.store.price', price=num(price(entry[0]))), 'count', tone='gold', icon='coin')
    if kind == 'lord':
        return w.L(K('menu.store.lock_lord', lord=N(entry[2])), 'lock', lines=2)      # P2-3: the role `lock`; the tile draws the padlock itself
    if long:
        return w.L(K('menu.store.achievement_task', goal=strings.goal(entry[2]), done=entry[3], count=entry[4]), 'lock', tone='dim', lines=2)      # P2-54: the goal sentence; P2-3: the role `lock`
    return w.L(K('menu.store.achievement'), 'small', tone='dim')


def build(S, m):
    st = m['state']; sel = STOCK[st['selected']]
    scr = Screen(S, f'{TITLE}, Armour tab, {m["id"]}', ID)
    scr.add(w.backdrop(S))

    # 1. Header: Back arrow, title, wallet. .body is the room under it.
    head = scr.add(chrome.header(S, K('menu.store.title'), coins=WALLET))

    # 2. Six tabs, every one in view (LR-K7). The widget lays them by the ruled order (RULINGS-G2 G2R-13 correction
    #    13): one size for the set, and the rows the view names. The upright Store names two (point 18): 3 by 2 there,
    #    one row on the rest. The module picks no size and no width; it names its rows and asks for the height.
    rows = TAB_ROWS if S.is_upright else None
    tabs_box, room = head.body.cut_top(w.tabs_h(S, TABS, head.body.w, rows=rows), S.gap)
    scr.add(w.tabs(S, tabs_box, TABS, selected=st['tab'], rows=rows))

    # 3. Split the room: the list of stock, and the pane of the one look that is shown (preview, name, action).
    if S.is_upright:
        pane, stock = room, None                                # preview above the stock; name and Buy below it
    elif S.is_phone:
        pane, stock = room.across([SIDE_W, None], S.pad)        # sideways: preview left, stock right
    else:
        stock, pane = room.across([Fr(5), Fr(4)], S.pad)        # iPad and computer: stock left, preview right

    # 4. The one action, docked at the foot of the pane. A locked look shows its lock line there, in place of Buy
    #    (LR-K6 (2), RULINGS-3 F3): one place for the selected thing, locked or not. Nothing pops up.
    if sel[1] == 'price':
        above = scr.add(chrome.dock(S, pane, [(K('menu.store.buy'), 'main', {'focus': not S.is_touch})])).rest
    else:
        above = scr.add(chrome.lock_line(S, pane, status(S, sel, long=True))).rest

    # 5. Above it: the name, with the price under it when there is one, and the preview. The name's room is the
    #    plan's 48 pt, or more when the words need more (a larger text size); the preview gives the room up.
    look = [w.L(K('menu.store.item_name', item=N(sel[0])), 'name', lines=2)] + ([status(S, sel)] if sel[1] == 'price' else [])
    name_box, above = above.cut_bottom(max(S.pt(NAME_H), sum(ln.h(S, pane.w) for ln in look)), S.gap)
    if S.is_upright:
        preview, stock = above.cut_top(PREVIEW_H, S.gap)
    else:
        preview = above
    scr.add(w.card(S, preview, art=art.path(sel[0], S=S, box=preview), tapped=False, wide=False, label='preview'),   # a card that is only looked at
            w.lines(S, name_box, look, name='selected look'))

    # 6. The stock: tapped cards in a list that scrolls. The cards are laid in the list's own space. A card is
    #    CARD_W wide or more: two columns on the upright phone, three elsewhere, fewer only if a word needs it.
    #    Ask for the columns and the height with the cards' own words, so both follow the text size.
    lst = w.Scroll(S, stock, offset=st['scroll'], name='stock')
    cards = [dict(art=art.path(e[0]), name=N(e[0]), lines=[status(S, e)]) for e in STOCK]
    cols = w.grid_cols(S, lst.content.w, S.pt(CARD_W), most=3, cards=cards)
    for i, (cell, card) in enumerate(zip(lst.grid(cols, len(cards), w.card_h(S, lst.content.w, cols, cards=cards)), cards)):
        lst.add(w.card(S, cell, state='selected' if i == st['selected'] else None, **card))
    scr.add(lst)
    return scr.layout()
