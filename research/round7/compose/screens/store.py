"""The Store, layout B (list id `store`; SCREENS-menus.md lines 485, 501, 509, 539 to 543; RULINGS-6 Part 3: WL, FX,
M51 to M55, M20, M25; RULINGS-G2 G2R-13 Part 1, G2R-13a and Part 2: SHARED N3, N10, N11, S11 and the blocks
`store 1` to `store 6`). Header with the wallet, six tabs, a stock of picture tiles in two columns that scrolls,
a preview, and one fixed pane for the thing that is selected: its name and its one action.
Run:  python3 make.py store --text-scale all
Every size is a role or a part's; the numbers named below are the plan's own, each with its source.
Since Part B (P2C-147 (p)) the module writes no `STAND-IN` note of its own: the ring, the turn arrows and the plinth landed.
The notes its layouts still carry are the library's (dk/tiles.py: the cards' rim and ground by code, for `well.art`; the chosen
card's gold line, for `well.art.chosen`; the locked card, for `well.art.locked`; the NEW tag's first badge, for `tag.new`).
`ART OWED` marks a picture that is not painted (the placeholders `ART` and `TURNED`: no kit part).
"""
import math
import re

from dk import art, chrome, measure, shapes, strings, widgets as w
from dk.box import Box, Fr, r05
from dk.chrome import Screen
from dk.el import F, K, N, LayoutError, icon_w, lines_of, num, part, picture, words

ID = 'store'
TITLE = 'Store, layout B'
SHEETS = ['UI75', 'UI40']           # Round 6 UI75-1 to UI75-4 (six tabs each), which follow Round 5 UI40-1 to UI40-4

TABS = ['menu.store.tab_weapons', 'menu.store.tab_armour', 'menu.store.tab_dyes',
        'menu.store.tab_banners', 'menu.store.tab_card_frames', 'menu.store.tab_horse_cloth']
TABLES = ['Weapons', 'Armour', 'Dyes', 'Banners', 'Card Frames', 'Horse Cloth']    # the catalogue's tables, in tab order
WEAPONS = 0

# The plan's own numbers, named here with their source (the module has no other bare number).
TAB_ROWS = 2                        # STATED correction 13 (the lead, 10:36 PM MT Nov 30): upright phone, two rows of three
PREVIEW_H = 172                     # STATED SCREENS-menus.md line 541 (LR-K7), RULINGS-6 M55, `store 4`: the upright preview, at every Text size
SIDE_W = 293                        # STATED P2C-102 (a), which amends P2C-70 (a)'s 269 (line 542, M52: x 59 to 328): one width on the shape, on touch too
SIDE_GAP = 16                       # STATED line 542: the stock starts at x 344
SIDE_MOST = 0.5                     # PROPOSAL (kept as a cure): at a larger Text size the sideways frame may widen to half the page
COLS = 2                            # STATED G2R-13 point 2 (A8): the stock in two columns on every shape, as painted
WORD_LINES = 3                      # STATED `store 4`: the preview's words in the three-line case (two of the weapon's line, one of the pool note)
RING_ART = 0.62                     # PROPOSAL: a weapon's icon inside the medallion ring, as a share of the ring
DEFAULT_ART = {'armour_default': 'knight', 'dye_default': 'knight'}   # STATED catalogue lines 36 and 62: both are picture KN1-1

# The saves the list names (SCREENS-menus.md lines 456, 457, 465, 470). `deeds` holds only the achievement counts a
# save states; the others are not modelled and are shown with a dash (RULINGS-6 rule FX).
_DEEDS_0 = {'achievement_dawnbringer': 0, 'achievement_unbroken_oath': 0, 'achievement_rider_of_every_beast': 0}
SAVES = {
 'B': dict(wallet=4825, owned=(), revealed=('pyre_nova', 'rune_stones'), lords=(),
           deeds=dict(_DEEDS_0, achievement_dawnbringer=9)),
 'A': dict(wallet=1997, owned=(), revealed=(), lords=(), deeds=dict(_DEEDS_0, achievement_dawnbringer=3)),
 'A_bought': dict(wallet=1297, owned=('armour_tourney_champion',), revealed=(), lords=(),
                  deeds=dict(_DEEDS_0, achievement_dawnbringer=3)),
 'first_defeat': dict(wallet=461, owned=(), revealed=(), lords=(), deeds=dict(_DEEDS_0)),    # RULINGS-6 M54
}
REF = '/tmp/store_ref/UI75-3_%s.webp'           # Round 6 UI75-3 (upright phone), read from git: references/drafts/round-6/clean
FX = 'Layout fixture: values not modelled'      # rule FX: the label of a picture that shows a count no save holds


# What the plan and the rulings leave open, chosen here for the player (each is in the report as a PROPOSAL).
PROPOSALS = [
    'The pane of the selected thing is one size for every thing of a tab that can be bought: it keeps the room of the tallest '
    'name of that tab, the line\'s room and the plate. Why: nothing in the pane moves from card to card. A locked thing whose '
    'reason needs more height than that (a locked achievement at a larger Text size) takes it from the preview or the stock.',
    'A locked or owned thing: its one line (or its lock lines) stands centred in the room the line and the plate take, '
    'with no coin and no price (store 3). Why: one place for the action and for the reason there is none.',
    'Larger Text size, where two columns of tiles with the name under the picture do not hold a name or leave the picture under '
    'half of the tile: the stock keeps two columns as wide tiles (picture left, words right), and at the largest size one '
    'column of them. Why: the words keep their size, and more than one whole row stays in view (M55).',
    'Phones at a larger Text size: the stock takes ONE step of its give-way order for all six tabs, the first at which every tab\'s '
    'cards hold their words and one row of them stands whole in the least window any case of that shape, Text size and device leaves '
    '(a NEW badge over the tabs, the key legend, the highest pane); where none does, the last step, the lowest card. Why: a card that '
    'never stands whole cannot be read in one look (P2C-70 (b)), and the stock does not change its form from tab to tab. At Text size '
    '100% the cards stand as ruled (110 and 149).',
    'A thing that cannot be bought, where its reason leaves the figure less than the least picture (the sideways phone at the largest '
    'Text size): the figure is not drawn, and the thing\'s name stands over its reason. Why: the reason is what the player needs there, '
    'and the thing\'s picture stands on its card beside the frame, in focus. It is the last step and changes the frame for that one thing.',
    'Sideways phone: the preview\'s frame is 293 pt wide (P2C-102 (a), which amends line 542\'s 269) for all six tabs, on touch and with a controller; the Weapons '
    'preview takes the first step of its give-way order there (the medallion beside its words). At a larger Text size it may widen to half '
    'the page. Why: the frame does not jump from tab to tab; larger text takes room from the preview or the stock, never from a touch target (line 541).',
    'The preview gives way in this order where its room is short: the show beside the name and the words; then the pool note '
    'leaves the preview and stands under the Found weapons heading. Why: the words keep their size and the action its place.',
    'iPad and sideways phone: the two turns are named in the key legend, not under the arrows (P2C-70 (e)). '
    'Where the legend\'s second row leaves the preview no room (a controller, the largest Text size), the legend keeps the tabs\' '
    'keys and Back and does not name the turns.',
    'Computer and upright phone: the key legend carries the tabs\' keys and Back; the plinth\'s turns are not said twice, their caps stand '
    'under the turn arrows. Why: the figure keeps its size with them (P2C-70 (e)); on the upright phone the legend with the two turns takes three rows '
    '(88 pt against 32) and leaves the stock 148 pt with a controller, under one card of 149.',
    'Where the selected card is not in view from the top of the list, the stock is drawn scrolled so its row stands whole at the '
    'top of the window and the cut row is under it. Why: a cut row at the foot says there is more below (LR304); a cut row at the '
    'top shows names or prices without their pictures.',
    'A thing gold can buy with gold enough: the rule with its diamond stands under the name, in the line\'s room, as painted; '
    'short of gold the line `Need N more gold.` takes that room. Why: the room is kept in every state (N11) and is never a hole. '
    'The sideways phone has no rule and keeps no room for it (P2C-74 (b)): the name stands straight over the button, and a thing short '
    'of gold takes the line\'s room from the figure, as a locked thing\'s lines do.',
    'Sideways phone with keys or a controller: the two turn arrows are not drawn; the legend names the turns (P2C-74 (c)).',
    'The low card is 110 pt on the upright phone (`store 1`, P2C-44) and 149 on the sideways phone, on all six tabs (P2C-70 (b)). On the iPad and the computer the '
    'tile is as high as lets two rows stand whole in the stock\'s window, one height in every state of a shape, and on every tab but one whose names take two lines (the computer\'s Dyes) '
    '(the paintings show two whole rows: about 245 by 250 pt and 495 by 388). Why: a second row cut through its pictures reads as broken.',
    'NEW on a stock tile stands at the tile\'s upper right corner: on the picture\'s corner of a tile with its name under the picture, and on a wide row '
    'on the row\'s corner, never on the thing\'s picture nor on its name; where the name would meet it, the name yields (the lead, 8:21 PM MT Dec 1, point 3; '
    'a PROPOSAL of Project Planner). Why: the corner is where the tab carries its own (M53).',
    'On the sideways phone, the iPad and the computer the stock stands in a frame of its own, as painted (UI75-4, UI75-2, UI75-1); '
    'on the upright phone it has none, as painted (UI75-3).',
]


def moments():
    B = 'Save B: wallet 4,825'

    def mo(mid, entry, note, ref=None, only=None, scale=None, **state):
        d = {'id': mid, 'entry': entry, 'state': dict({'save': 'B'}, **state), 'note': note}
        if scale: d['text_scale'] = scale           # a moment that states its own Text size: built and drawn in the run of that size alone (the library's key, Dec 1, 8:45 PM MT)
        if ref: d['ref'] = REF % ref                # the board's reference: the Round 6 upright picture of the moment
        if only: d['shapes'] = only                 # the list's `only_shapes`
        return d
    return [
        mo('tab_weapons', 'Main menu, Store', f'{B}. Pyre Nova selected, BUY, 400; the Found weapons section holds Pyre Nova and Rune Stones',
           ref='m1', tab=0, item='pyre_nova'),
        mo('tab_armour', 'Store, Armour tab', f'{B}. Tourney Champion selected, 700; land sets locked by their lords',
           ref='m2', tab=1, item='armour_tourney_champion'),
        mo('tab_dyes', 'Store, Dyes tab', f'{B}. Azure and gold selected, 250; the same pose as the baseline look', ref='m3_t2', tab=2, item='dye_azure_and_gold'),
        mo('tab_banners', 'Store, Banners tab', f'{B}. Charging Boar selected, 200', ref='m4', tab=3, item='banner_charging_boar'),
        mo('tab_card_frames', 'Store, Card Frames tab', f'{B}. Riveted Iron selected, 400', ref='m5', tab=4, item='card_frame_riveted_iron'),
        mo('tab_horse_cloth', 'Store, Horse Cloth tab', f'{B}. Midnight Chevrons selected, 300', ref='m6', tab=5, item='horse_cloth_midnight_chevrons'),
        mo('item_owned', 'Store, Armour tab, after BUY of Tourney Champion',
           'Save A after buying: wallet 1,297. OWNED on the tile in the price\'s place; no plate: the room holds the one line that says why, OWNED (SHARED N11)',
           save='A_bought', tab=1, item='armour_tourney_champion'),
        mo('item_short_gold', 'Store, Armour tab, tap Tourney Champion',
           'First defeat: wallet 461 against 700. The plate keeps its place, dead; Need 239 more gold. straight over it (SHARED N11)',
           save='first_defeat', tab=1, item='armour_tourney_champion'),
        mo('item_lord_locked', 'Store, Armour tab, tap Borderland Keep',
           f'{B}. Beat Castellan Vane, Borderland Keep, Level 10 in the action\'s place: no price, no BUY, nothing pops up',
           ref='m2', tab=1, item='armour_borderland_keep'),
        mo('item_achievement_locked', 'Store, Armour tab, tap Gravewarden',
           f'{B}. ACHIEVEMENT, Rider of Every Beast: 0 of 9, in the action\'s place. {FX} (the counts shown with a dash)',
           ref='m2', tab=1, item='armour_gravewarden'),
        mo('weapons_found_none', 'Main menu, Store', 'Save A: wallet 1,997. No weapons revealed yet. under Found weapons, the stock scrolled to it; Longbow selected, 200',
           save='A', tab=0, item='longbow', scroll='end'),
        mo('stock_scrolled', 'Store, Armour tab, the stock scrolled to its end',
           f'{B}. The last of 19 armour cards in view; the preview, the name and BUY of Tourney Champion have not moved. {FX} (the counts shown with a dash)',
           tab=1, item='armour_tourney_champion', scroll='end'),
        mo('new_badge', 'Main menu, Store, after Rune Stones was revealed on Keep Level 8',
           f'{B}. Pyre Nova selected. NEW on the Rune Stones card and on the Weapons tab until the card has stood whole in view once in its tab (a focus or a tap on it counts as that); '
           f'the tag keeps its place until the tab is left or the Store is closed (the lead, 10:22 PM MT Dec 1, which amends M53)',
           tab=0, item='pyre_nova', new=('rune_stones',)),
        mo('preview_turned', 'Store, Armour tab, the right turn arrow tapped once',
           f'{B}. The plinth turned 45 degrees; the turn arrows with their caps ([ and ] on the computer, LT and RT with a controller)',
           tab=1, item='armour_tourney_champion', turned=1, device={'computer': 'keys', 'touch': 'pad'}),
        mo('text_size_125', 'Store, Armour tab, Text size 125%', f'{B}. Text size 125%: the stock gives the room, the preview keeps its height (M55)',
           only=['upright_phone'], scale=1.25, tab=1, item='armour_tourney_champion'),
        mo('text_size_150', 'Store, Armour tab, Text size 150%', f'{B}. Text size 150%: the stock gives the room, the preview keeps its height (M55, M20)',
           only=['upright_phone'], scale=1.5, tab=1, item='armour_tourney_champion'),
        mo('focus_tab_stock_buy', 'Store, Armour tab, with a controller',
           f'{B}. The focus ring on a stock card; the order is tab, stock, BUY, Back; LB and RB switch tabs',
           tab=1, item='armour_tourney_champion', focus='card', device={'computer': 'pad', 'touch': 'pad'}),
    ]


# ------------------------------------------------------------------ the stock, read from the catalogue
def _row(item): return strings.names.get(item)['row']


def price(item):
    """The price in the catalogue's own words (GAME-PLAN-catalogue.md owns it), as a whole number."""
    return int(_row(item)['price (gold)'].replace(',', ''))


def _lord(land):
    """The lord of a land (`LA1`): the row of that land's table whose role is Lord."""
    for i in strings.names.ids():
        r = strings.names.get(i)
        if (r.get('table') or '').startswith(land + ':') and r['row'].get('kind and role') == 'Lord': return i
    raise KeyError(f'no lord for {land}')


def _target(deed):
    """An achievement's target, the number in the catalogue's `Target and unit` (`80 level IDs`)."""
    return int(re.search(r'(?<![\w`])(\d[\d,]*)(?![\w`])', _row(deed)['target and unit']).group(1).replace(',', ''))


def standing(item, save):
    """Where a thing stands in a save, from the catalogue's `Opened by`: ('owned',), ('price', gold),
    ('short', gold, missing), ('lord', lord id, land id), ('achievement', id, done or None, target), or None when a
    found weapon is not revealed yet (it is not in the Store at all: SCREENS-menus.md line 202)."""
    by = _row(item)['opened by']
    if by.startswith('Owned') or item in save['owned']: return ('owned',)
    if by.startswith('achievement_'): return ('achievement', by, save['deeds'].get(by), _target(by))
    if by.startswith('First clear'):
        land = by.split()[2]
        if land not in save['lords']: return ('lord', _lord(land), land)
    if by.startswith('Reveal') and item not in save['revealed']: return None
    p = price(item)
    return ('price', p) if p <= save['wallet'] else ('short', p, p - save['wallet'])


def stock(tab, save):
    """The cards of a tab in the catalogue's order (its line 7): [(item, standing)]."""
    out = [(i, standing(i, save)) for i in strings.names.ids() if strings.names.get(i).get('table') == TABLES[tab]]
    return [(i, s) for i, s in out if s is not None]


def is_found(item): return _row(item)['opened by'].startswith('Reveal')


def is_locked(s):
    """True for a thing gold cannot buy yet: its lord stands, or its achievement is not done. Short of gold is not locked."""
    return s[0] in ('lord', 'achievement')


def goal_line(s):
    """A locked achievement's goal and count, `Win all 80 levels. • 9 of 80` (SHARED S11, P2-54). The key carries
    `{goal}` in dk/strings.py (the text tools builder's mail of 1:29 AM MT Dec 1); the goal is the achievement's
    own line of the text file, read by strings.goal(id)."""
    done = F('\u2013', 'an achievement count no save holds (rule FX)') if s[2] is None else num(s[2])
    return K('menu.store.achievement_task', goal=strings.goal(s[1]), done=done, count=num(s[3]))


def art_of(item, S=None, box=None):
    """The picture of a thing, or None where none is painted yet (the stock banner tile, the default card border)."""
    pid = DEFAULT_ART.get(item, item)
    try:
        return art.path(pid, S=S, box=box) if box is not None else art.path(pid)
    except KeyError:
        return None


# ------------------------------------------------------------------ the stock: picture tiles (G2R-13 point 29)
def tile_lines(s):
    """The one status line under a tile's name. Price: the coin and the figure in `number`. OWNED in `small` (Bold).
    A lord-locked tile carries the padlock alone and no line (P2C-25 (b)): its lock pair stands in the pane of the
    tile in focus. A locked achievement: the word ACHIEVEMENT in `fine` and nothing else (SHARED S11); its goal and
    count stand in the pane too. The padlock is the tile's own (point 30; P2C-8)."""
    if s[0] == 'owned': return [w.L(K('menu.store.owned'), 'small')]
    if s[0] in ('price', 'short'): return [w.L(K('menu.store.price', price=num(s[1])), 'number', icon='coin')]
    if s[0] == 'lord': return []
    return [w.L(K('menu.store.achievement'), 'fine', tone='gold')]


# The give-way order of the stock (G2R-13 point 11; SHARED N10; RULINGS-6 M55). Two columns as painted, the name
# under the picture; where a name or a line does not hold there, or the words leave the picture under half of its
# tile (third list, point 19 (d)), two columns of wide tiles; last, one column of wide tiles. No word is made smaller.
GRID_STEPS = ((COLS, 'under'), (COLS, 'right'), (1, 'right'))
# The NEW tag of a thing (M53) is the library's from stamp 23 (the lead, 8:21 PM MT Dec 1, point 3, and 8:55 PM, item K):
# the grid's plan takes `tags=` and the tile `tag=`; on a wide tile the tag stands on the row's upper right corner and the
# name yields. Only a thing that is NEW now takes the tag's room in the plan (the lead, 10:02 PM MT Dec 1, point 3; a
# PROPOSAL of Project Planner: rows grown for every tile are too dear for a tag most tiles never wear). When it leaves
# (the lead, 10:22 PM MT Dec 1; a PROPOSAL of Project Planner, it amends M53): a thing is NEW until it has stood whole in
# view once in its own place (a tile in its tab; a focus or a tap on it counts as that), and the tag keeps its place until
# that tab is left or the screen is closed, so no row changes its height in view; a tab's NEW clears when nothing under
# it is new. The module lays no tag of its own (round 3, the lead, 11:43 PM MT Dec 1: "Take out what the library now carries").
SETTLE_TURNS = 2                            # the rest is counted again in the lower room two turns at most (the lead, 10:57 PM MT Dec 1, point 3)


def _tags(items, new):
    """The plan's `tags=`: the tag's words for each thing NEW now, None for the rest; nothing where none is NEW."""
    if not any(i in new for i, _ in items): return {}
    return dict(tags=[K('menu.main.new') if i in new else None for i, _ in items])
CARD_H = 108.5        # STATED P2C-163 (a) (PROPOSAL of Project Planner; it amends P2C-44's 110): with the seal inside the box (P2C-141 (e)) the stock's
#                       window is 232, and both rows stand whole: 7 + 108.5 + 8 + 108.5 = 232. MEASURED on the layout, Dec 1, 2026, 1:38 PM MT: 11 of rim and
#                       inset, 50.5 of picture, 47 of words (19.5, 5.5, 22); the picture keeps 0.52 of the room inside the rim (P2C-44's least is 0.48).
SIDE_CARD_H = 149     # STATED P2C-70 (b): the card on the sideways phone, on all six tabs: one whole row, and the next row's pictures say the list goes on
COMPUTER_PIC_LEAST = 0.43   # STATED P2C-102 (e): the computer only: the least share a card's picture keeps of the room inside the rim (0.48 elsewhere, P2C-44), so that
#                             the Dyes card with its two-line names stands at 318 as on the five other tabs and two rows stand whole, under a NEW badge over the tabs too


def stock_grid(S, width, items, two_rows=None, first=0, new=()):
    """The plan of one tab's tiles across `width`: one size of tile and one room for every name of the tab (N10: two
    lines' room in every cell where any name of the tab takes two). .step is the step of GRID_STEPS taken.
    The name under the picture: on the phones the low tile, CARD_H high (upright) or SIDE_CARD_H (sideways, P2C-70 (b)), with the rule and its diamond between the
    name and the status line (`store 1`; P2C-25 (a): the rule takes 5.5 pt; P2C-44: the picture keeps 0.48); where the
    words ask more, the grid's one height grows and .grew says so. On the iPad and the computer the tile at the
    well's own shape (painted about 245 by 250 pt and 495 by 388), the same rule under its name; and where two rows
    of that tile do not stand whole in the stock's window (two_rows: the height one tile may take for that), the
    low tile at that height, so that two rows stand whole as painted (P2C-44's reason, carried to the wide shapes).
    On the computer that low tile's picture keeps COMPUTER_PIC_LEAST of the room inside the rim or more (P2C-102 (e)).
    .two says so. A tile's name is cream, gold on the tile in focus (P2C-25 (c)): the library's own.
    first: the first step of GRID_STEPS this stock may take (the phones: one step for the six tabs, stock_step).
    new: the things NEW now; the plan counts the tag's room for these alone (_tags())."""
    names = [N(i) for i, _ in items]; lines = [tile_lines(s) for _, s in items]; err = None
    for cols, at in GRID_STEPS[first:]:
        kw = dict(divider=True, **(dict(high=CARD_H if S.is_upright else SIDE_CARD_H) if S.is_phone else {})) if at == 'under' else {}
        try:
            g = w.tile_grid(S, width, cols=cols, names=names, lines=lines, name_at=at, **kw, **_tags(items, new)); g.two = None
            if at == 'under' and not S.is_phone and two_rows and g.cell_h > two_rows + 0.01:
                well = g.cell_h
                g = w.tile_grid(S, width, cols=cols, names=names, lines=lines, name_at=at, high=two_rows,
                                pic_least=COMPUTER_PIC_LEAST if S.name == 'computer' else None, **kw, **_tags(items, new))
                g.two = (f'the stock\'s tiles are {g.cell_h:g} high, not the well\'s own shape ({well:g}), so that two rows '
                         f'stand whole in the stock\'s window, as painted')
                if g.cell_h > two_rows + 0.01:                   # the words ask more than that (P2C-44's floor for the picture)
                    g.two = (f'the stock\'s tiles are {g.cell_h:g} high, not the well\'s own shape ({well:g}); two whole rows ask '
                             f'{two_rows:g} or under, and this tab\'s two-line names with the picture at its least share '
                             f'(P2C-44) ask more, so the second row\'s foot is cut by the window')
        except LayoutError as e:
            err = err or e; continue
        g.step = (cols, at); return g
    raise err


REST_LEAST = 1 / 3      # STATED P2C-147 (j), P2C-161 (d): at a list's rest the row cut by the window's foot shows a third of its height or more, or nothing
ROW_LOWER = 0.06        # STATED P2C-161 (d) (1): the rows may be lowered by 6% or less so that the cut row shows a third
GAP_MOST = 2            # STATED P2C-161 (d) (2): after their height the rows' gaps may grow, up to twice the gap


OWN_PLACE = False       # False: where the window's top would cut a part at a brought place, the library's place is asked first (the lead, 5:00 AM MT Dec 2)
LIB_PLACE = True        # a place brought to a row is tested by the library's lst.place() (the lead, 2:57 AM MT Dec 2)
EDGE_GIVE = 6           # STATED P2C-183 (b), P2C-186 (b): what a window's edge may take from the gap beside it, in whole points


def rest_fault(P, high, ring, least=None):
    """What is wrong at the window's foot where the list rests unscrolled (P2C-147 (j), P2C-161 (d), P2C-186 (b)).
    `P` is the list's plan in its order, (kind, box, ...) with kind 'card', 'head' or 'note', `high` the window's
    height, `ring` the room the list keeps at its top. Returns (fault, shown, of, above, top): fault is None, or
    'row' (a row of cards shows under a third), 'words' (the heading or a line of words that is no row is cut) or
    'alone' (the heading stands at the list's foot with under a third of the first row of its group); shown and of
    are what the thing at the foot shows of its height; above is the foot of the last thing that may stand over the
    cut and top the top of the first thing that may not, in the content's space. least: what a cut row of cards shows of its height
    or more (REST_LEAST where None; 1: a row shows whole or not at all)."""
    vis = []; fault = None; shown = of = 0; least = REST_LEAST if least is None else least
    for n, p in enumerate(P):
        kind, b = p[0], p[1]; top = b.y + ring
        if top >= high - 0.01: break                                 # under the window's foot
        part = min(b.h, high - top)
        if part < b.h - 0.01:                                        # cut by the foot
            if kind == 'card':
                shown, of = part, b.h
                if part / b.h < least - 0.001: fault = 'row'; break
                vis.append(p + (True,)); continue                    # a plate is left as it falls: its cut is the cue
            shown, of = part, b.h; fault = 'words'; break
        vis.append(p)
    def alone():
        if not vis: return False
        k = vis[-1][0]
        if k == 'head': return True
        return k == 'note' and len(P) > len(vis) and P[len(vis)][0] == 'card'     # the pool note, its first row not in view
    while alone():
        if fault is None: fault = 'alone'; shown, of = vis[-1][1].h, vis[-1][1].h
        vis.pop()
    if fault is None: return None, shown, of, 0, 0
    return fault, shown, of, max([p[1].y1 for p in vis] or [0]), P[len(vis)][1].y


def _fault_said(f, short=False):
    if f[0] == 'row': return f'it showed {f[1]:g} of {f[2]:g}' + ('' if short else ' pt, under a third')
    if f[0] == 'words': return f'a heading or a line of words showed {f[1]:g} of {f[2]:g} pt, and it shows whole or not at all (P2C-186 (b))'
    return 'the heading stood at the list\'s foot with under a third of the first row of its group (P2C-186 (b))'


def rest_cut(things, high, ring):
    """Kept under its name of Part B for modules that read it (the Store itself asks rest_fault): the thing the
    window's foot cuts at the list's rest (not scrolled): (shown, of, above, top), what it shows of its height, the
    foot of the last whole thing over it and its own top, in the content's space; None where the foot cuts nothing.
    `things` are the boxes of the cards, the heading and the note, `ring` the room the list keeps at its top for a
    focus ring."""
    for b in sorted(things, key=lambda b: b.y):
        top = b.y + ring
        if top < high - 0.01 and top + b.h > high + 0.01:
            return high - top, b.h, max([t.y1 for t in things if t.y1 <= b.y + 0.01] or [0]), b.y
    return None


def _under_third(c): return c is not None and c[0] / c[1] < REST_LEAST - 0.001


def lay_stock(S, scr, box, tab, items, sel, new, focus, at_end, note=False, less=0, first=0, give=0):
    """The stock in `box`: tiles in a list that scrolls, in the catalogue's order. The Weapons tab has two groups:
    the starters, then the found weapons under their heading, the pill on its hairline (point 33; UI75-3 m1).
    The window at rest follows P2C-161 (d) (P2C-163 (b)) and P2C-186 (b): where the row cut by the window's foot would
    show under a third of its height, or the heading or the note would be cut, or the heading would stand at the foot
    with under a third of its first row, (1) the rows are lowered by ROW_LOWER or less where that cures it, never
    under what their words ask; (2) else the rows grow, their height first and then their gaps up to GAP_MOST times
    the gap, until whole rows fill the window with the ring's reach under the last; the window's foot moves only by
    what is left after that. Where the list is drawn scrolled, the window's top cuts no letters (P2C-186 (b)): see
    the end of this function. `give`: what the gap over and under the window may give its edge (EDGE_GIVE where the
    window stands free, 0 where it stands in a frame, whose rim the gap is)."""
    probe = w.Scroll(S, box, ring=True, name='stock'); W = probe.content.w; ring = probe.ring
    # less: the height a NEW badge's room over the tabs would take from this window, so the tile is one size with and without it
    g = stock_grid(S, W, items, two_rows=math.floor((box.h - less - ring - S.gap) / 2), first=first, new=new); stand = dict(items)
    if getattr(g, 'grew', None): scr.propose(f'CURE, {S.name} at Text size {S.text_scale:g}: {g.grew}')
    if getattr(g, 'tag_grew', None): scr.propose(f'CURE, {S.name} at Text size {S.text_scale:g}: the stock\'s rows grew for the NEW tag (the lead, 8:21 PM MT Dec 1, point 3): {g.tag_grew}.')
    if getattr(g, 'two', None): scr.propose(f'PROPOSAL, {S.name}: {g.two}.')
    if g.step != GRID_STEPS[0]:
        scr.propose(f'CURE, {S.name} at Text size {S.text_scale:g}: the stock is wide tiles (the name at the picture\'s right) in '
                    f'{g.cols} column{"s" if g.cols > 1 else ""} (the stock\'s give-way order).')
    groups = [[i for i, _ in items]]
    if tab == WEAPONS: groups = [[i for i, _ in items if not is_found(i)], [i for i, _ in items if is_found(i)]]
    names = [N(i) for i, _ in items]; lines = [tile_lines(s) for _, s in items]; cols, name_at = g.step
    sizes = S.is_phone or name_at == 'right' or bool(getattr(g, 'two', None))    # a tile at the well's own shape keeps its shape

    def grid_at(high):
        """The same grid with rows `high` high; None where the library gives another height (the words ask more)."""
        kw = dict(divider=True, pic_least=COMPUTER_PIC_LEAST if S.name == 'computer' else None) if name_at == 'under' else {}
        try: g2 = w.tile_grid(S, W, cols=cols, names=names, lines=lines, name_at=name_at, high=high, **kw, **_tags(items, new))
        except LayoutError: return None
        if abs(g2.cell_h - high) > 0.01: return None
        g2.step = g.step; g2.two = getattr(g, 'two', None); return g2

    def plan(g, rgap):
        """Where each thing of the list stands, in the content's space: ('head', box), ('note', box, line), ('card', box, id)."""
        y = 0; out = []
        for n, ids in enumerate(groups):
            if n:
                hb = Box(0, y, W, w.strip_h(S)); out.append(('head', hb, None)); y = hb.y1 + S.gap
                if not ids or note:                                  # `No weapons revealed yet.`; or the pool note, where the preview gave it up
                    ln = w.L(K('menu.store.found_note' if ids else 'menu.store.found_none'), 'small', style='text', lines=WORD_LINES)
                    nb = Box(0, y, W, ln.h(S, W)); out.append(('note', nb, ln)); y = nb.y1 + S.gap
            for k, (i, c) in enumerate(zip(ids, Box(0, y, W, 0).grid(g.cols, cell_h=g.cell_h, gap=g.gap, n=len(ids)))):
                out.append(('card', Box(c.x, c.y + (k // g.cols) * (rgap - g.gap), c.w, c.h), i))
            if ids: rows = -(-len(ids) // g.cols); y += r05(rows * g.cell_h + (rows - 1) * rgap) + S.gap
        return out

    least = None                                                     # None: a third (REST_LEAST); 1 while whole rows are asked (pick(.., 'grow'))
    def fault(g, rgap, high): return rest_fault(plan(g, rgap), high, ring, least)

    def rest(g, rgap):
        """What is bare under the last thing that may stand where the window ends with the ring's reach under it, how
        many rows of cards stand whole over the cut and how many gaps lie between rows of one group there."""
        _, shown, of, above, top = fault(g, rgap, box.h)
        ys = sorted({round(p[1].y, 2) for p in plan(g, rgap) if p[0] == 'card' and p[1].y1 <= above + 0.01})
        gaps = sum(1 for a, b in zip(ys, ys[1:]) if abs(b - a - g.cell_h - rgap) < 0.02)
        return box.h - (ring + above + min(ring, max(0, top - above))), len(ys), gaps

    inks = {}

    def make(box, content_h=None, G=None):
        G = G or g
        lst = w.Scroll(S, box, ring=True, name='stock', content_h=content_h); at = {}; bands = []
        for kind, b, x in plan(g, rgap):
            if kind == 'head': lst.add(w.section_head(S, b, K('menu.store.found_heading'), form='pill')); bands.append((b.y, b.y1, 'the heading', True))
            elif kind == 'note':                                     # a heading and the note under it are one part (the lead, 8:21 PM MT Dec 1, point 1)
                lst.add(x.make(S, b, align='center', name='found note'))
                if bands and bands[-1][2] == 'the heading': bands[-1] = (bands[-1][0], b.y1, 'the heading and its note', True)
                else: bands.append((b.y, b.y1, 'the note', True))
            else:
                i = x; s = stand[i]; at[i] = b
                e = lst.add(G.tile(b, art_of(i), name=N(i), lines=tile_lines(s), selected=(i == sel),
                                   focus=(focus == 'card' and i == sel), locked='known' if is_locked(s) else None,
                                   tag=K('menu.main.new') if i in new else None))
                ws = [(b.y + k['box'][1], b.y + k['box'][1] + k['box'][3]) for k in e.get('children', []) if 'size' in k and 'box' in k]
                # A name and its lines are one part (the lead, 12:51 AM MT Dec 2, S3; P2C-193 (ac), (ad)): the window's top
                # never falls between the lines of one label, so the label is one band from its first word's top to its
                # last line's foot. The lead, 2:57 AM MT Dec 2: "The label rule binds an end stop too" (a card higher
                # than a third of its window among them), and "the NEW tag is part of its row's label": the tag's box
                # is in the band.
                if ws:
                    bands.append((min(t for t, _ in ws), max(f for _, f in ws), 'the name and the lines of ' + str(e.get('name', '')).replace('tile ', '', 1)))
                    ink = w.ink_lines(S, [e])                        # where the letters of these words stand, from the first's top to the last's foot
                    if ink: inks[bands[-1][2]] = (min(q[0] for q in ink) - e['box'][1] + b.y, max(q[2] for q in ink) - e['box'][1] + b.y)
                if art_of(i) is None: lst.add(w.placeholder(S, e.pic, 'ART'))          # ART OWED: a marked box where the picture goes
        return lst, at, bands

    def rise_at(bx):
        """What the library's window in `bx` would raise its foot by, at the list's first place, so that no line of
        words shows a sliver there (w.Scroll.settle(), .rise; the lead, 9:41 PM MT Dec 1). The foot is the library's."""
        l = make(bx, G=(grid_at(g.cell_h) if sizes else None) or g)[0]; l.settle()      # a grid of its own: the tiles' first notes stay with the list that is drawn
        return l.rise

    # Stamp 23: the library's window fixes its foot at the list's first place so that no line of words shows a sliver
    # there, and keeps that height at every place (w.Scroll.settle(); the lead, 9:41 PM MT Dec 1, a PROPOSAL of Project
    # Planner). What hangs from the window's height is laid against that height. The order (the lead, 10:57 PM MT Dec 1, a
    # PROPOSAL of Project Planner for P2C-193; it completes P2C-161 (d) and P2C-186 (b)): the sliver first, then the third.
    # (1) The window fixes its foot. (2) The rest below is kept in the room that remains. (3) The window is asked once
    # more; if its foot rises again the rest is counted once more in the lower room, two turns at most. (4) Where both
    # still do not hold the sliver rule governs: the cut row may then show under a third, and the layout says so.
    room, g0, rose, more, under = box, g, 0, 0, None

    def pick(bx, way=None):
        """The rest of the list in the room `bx` (P2C-161 (d), P2C-186 (b)): sets the grid, the gap between rows and
        the window, and returns what the layout says of it. way: None, the order as ruled; ('low', n), the rows
        lowered by 6% or less so that the cut row shows a third, the n-th such height after the first; 'grow', whole
        rows fill the window. False where that way does not hold."""
        nonlocal g, rgap, box, least
        g = g0; box = bx; least = 1 if way == 'grow' else None
        try: return _pick(way)
        finally: least = None

    def _pick(way):
        nonlocal g, rgap, box
        rgap = g.gap; was = fault(g, rgap, box.h); said = None
        if was[0] == 'words' and give and was[2] - was[1] <= give:       # P2C-186 (b): 6 pt or less are lacking: the window's foot takes them
            d = math.ceil(was[2] - was[1])
            if fault(g, rgap, box.h + d)[0] is None:
                box = Box(box.x, box.y, box.w, box.h + d); was = fault(g, rgap, box.h)
                said = (f'the window\'s foot takes {d:g} pt of the gap under it, so that the heading or the line of words at the foot '
                        f'shows whole (P2C-186 (b), P2C-183 (b))')
        if way == 'grow' and was[0] != 'row': return False
        if was[0] or way:
            h0 = g.cell_h; h = math.ceil(h0 * 2) / 2 - 0.5; low = None; why = 'rows lowered by 6% would not ' + ('show a third' if was[0] == 'row' else 'cure it')
            skip = way[1] if isinstance(way, tuple) else 0
            while way != 'grow' and sizes and h >= h0 * (1 - ROW_LOWER) - 0.001:    # (1): lowered by 6% or less, the cut row shows a third
                g2 = grid_at(h)
                if g2 is None: why = 'the rows\' words ask their height, (d) (3)'; break    # (3): the words ask more
                if fault(g2, rgap, box.h)[0] is None:
                    if not skip: low = g2; break
                    skip -= 1
                h -= 0.5
            if isinstance(way, tuple) and low is None: return False
            if low is not None:
                g = low; c = fault(g, rgap, box.h)
                said = (f'the stock\'s rows are {g.cell_h:g} high, not {h0:g} ({100 * (1 - g.cell_h / h0):.1f}% lower), so that the row cut by the '
                        f'window\'s foot shows {c[1]:g} of {c[2]:g} pt, a third or more (P2C-161 (d) (1): {_fault_said(was, True) if was[0] else "the label rule at the foot"})') if c[2] else \
                       (f'the stock\'s rows are {g.cell_h:g} high, not {h0:g}, and whole rows stand in the window (P2C-161 (d) (1)' + ('' if was[0] in ('row', None) else ': ' + _fault_said(was)) + ')')
            else:                                                        # (2): the rows grow until whole rows fill the window
                bare, rows, gaps = rest(g, rgap); parts = []
                if sizes and rows:
                    g2 = grid_at(h0 + math.floor(bare / rows * 2) / 2)
                    if g2 is not None and g2.cell_h > h0 + 0.01: g = g2; parts.append(f'the rows are {g.cell_h:g} high, not {h0:g}')
                if fault(g, rgap, box.h)[0] or way == 'grow':
                    bare, rows, gaps = rest(g, rgap)
                    if gaps and bare >= 0.5 * gaps:
                        rgap = g.gap + min((GAP_MOST - 1) * g.gap, math.floor(bare / gaps * 2) / 2)
                        parts.append(f'the gap between rows is {rgap:g}, not {g.gap:g}')
                if way == 'grow' and not parts: return False
                said = (f'{" and ".join(parts) or "no row can grow"}, so that whole rows fill the stock\'s window and nothing of the next {"row" if was[0] == "row" else "thing"} shows '
                        f'at rest (P2C-161 (d) (2): ' + (f'{_fault_said(was)}, and {why})' if way != 'grow' else f'{_fault_said(was, True)} pt)'))
        c = fault(g, rgap, box.h)
        if c[0]:                                                         # what is left: the window's foot
            if way: return False
            high = r05(ring + c[3] + min(ring, max(0, c[4] - c[3])))
            said = (said + '; ' if said else '') + f'the window\'s foot moves up by {box.h - high:g} pt, what is left'
            box = Box(box.x, box.y, box.w, high)
        return said

    r0 = 0
    for turn in range(SETTLE_TURNS + 1):
        said = pick(Box(room.x, room.y, room.w, room.h - rose))
        r = rise_at(box)
        if not turn: r0 = r
        if not r: break
        if turn == SETTLE_TURNS:                                         # (4): the sliver rule governs
            for _ in range(8):
                box = Box(box.x, box.y, box.w, r05(box.h - r)); more = r05(more + r); r = rise_at(box)
                if not r: break
            under = fault(g, rgap, box.h); break
        rose = r05(rose + r)
    if r0:
        # The lead, 2:57 AM MT Dec 2 (a PROPOSAL of Project Planner for P2C-194): "(aa) stands and is the floor, not
        # the aim", "Where you can show a line whole or hide it whole at no cost to another part, you do". Where the
        # window is counted lower than its room, with bare floor under it: a rest in the whole room at which the
        # library's window does not rise, by the ways P2C-161 (d) names. First the rows lowered by 6% or less, the cut
        # row at a third or more. Then, only where the lower window ends with no row cut at a third or more at its
        # foot (whole rows over a bare band): whole rows in the whole room, so the same rows show and no band is bare.
        # A lower window that keeps its cut row stands as counted: the cut row is the list's cue.
        c = fault(g, rgap, box.h); keep = (g, rgap, box, said); found = False
        for way in [('low', n) for n in range(int(g0.cell_h * ROW_LOWER * 2) + 1)] + ([] if c[0] is None and c[2] else ['grow']):
            sd = pick(room, way)
            if sd is False:
                if isinstance(way, tuple): continue
                break
            if not rise_at(box):
                said = sd + '; taken so that the library\'s window keeps its whole room: at the rest ruled first its foot would rise ' \
                            f'{r0:g} pt for a line of words (the lead, 2:57 AM MT Dec 2)'
                found = True; rose = more = 0; under = None; break
        if not found: g, rgap, box, said = keep
    if rose: said = (said + '; ' if said else '') + (f'the stock\'s window is counted {rose:g} pt lower than its room ({room.h:g}), so that its foot shows no '
                                                     f'sliver of a line of words at the list\'s first place (the lead, 9:41 PM MT Dec 1; the library\'s settle())')
    if more:
        left = (f'the row cut by the window\'s foot shows {under[1]:g} of {under[2]:g} pt, under a third' if under[0] == 'row' else
                'a heading or a line of words at the window\'s foot does not show whole' if under[0] == 'words' else
                'the heading stands at the list\'s foot with under a third of the first row of its group' if under[0] else
                'the list\'s rest holds there')
        said = (said + '; ' if said else '') + (f'NOT BOTH: after {SETTLE_TURNS} more counts the window\'s foot still rose, so the sliver rule governs and the foot '
                                                 f'stands {more:g} pt higher still: no line of words is cut under half its capitals, and {left} (the lead, '
                                                 f'10:57 PM MT Dec 1, point 4)')
    if said: scr.propose(f'CURE, {S.name} at Text size {S.text_scale:g}: {said}.')

    lst, at, bands = make(box); most = max(0, lst.height() - box.h); tail_h = None
    if at_end: off = most
    elif lst.reveal(at[sel], room=S.gap): off = min(most, at[sel].y)     # the selected card is not in view from the top of the list:
    else: off = 0                                                    # its row stands whole at the window's top, the cut row under it (LR304)

    # P2C-186 (b): at rest the window's top cuts no letters, no heading and no line of words: it falls in a card's
    # padding or picture, or between two rows. A list scrolled to a row has its top between two rows already; at the
    # list's end the cut falls where the content's height puts it. There: (1) where EDGE_GIVE or less are lacking and
    # the window stands free, its top takes them from the gap over it, if the unscrolled rest holds in that higher window; (2) else the list rests lower at its end by
    # what brings the cut out of the letters, and that much is bare under the last row, at the list's end alone.
    # (2) was a PROPOSAL of the Store layout writer; it stands by the lead's word of 8:21 PM MT Dec 1, point 2 ("the least that
    # keeps the top clean, and under the height of the row the top would cut").
    def cuts(o): return next((b for b in bands if b[0] + 0.01 < o - ring < b[1] - 0.01), None)
    c = cuts(off) if off > 0 else None
    lib = None
    if c and len(c) == 3 and not OWN_PLACE and not at_end and sel in at:      # a heading and its note keep the lead's stop of 8:21 PM MT Dec 1, below
        # The lead, 5:00 AM MT Dec 2: "Take out what the library now carries: your own `place()`, `bring()` and foot
        # cures come out". Stamp 24's `lst.place()` keeps the top clear of letters and of a label's lines and tests
        # the foot. Where its place from the Store's own cuts none of this module's parts (a heading with its note,
        # a name with its lines and its NEW tag), it stands and the hand cure below is not run.
        pr, _, _ = make(box); pr.offset = r05(off); o2 = pr.place(at[sel])
        b2 = cuts(o2)                                                # in a label's box by this module's count: it stands where the top is over the
        if b2 and len(b2) == 3 and b2[2] in inks and not inks[b2[2]][0] + 0.01 < o2 - ring < inks[b2[2]][1] - 0.01: b2 = None     # first letters or under the last (the box's air, not the label)
        if not pr.top_cut and not b2: lib = (r05(off), o2, c[2]); off = o2; c = None
    if c:
        pad = None
        up = next((d for d in range(1, int(give) + 1) if not cuts(off - d) and fault(g, rgap, box.h + d)[0] is None
                   and not rise_at(Box(box.x, box.y - d, box.w, box.h + d))), None)   # the higher window holds at the unscrolled rest too
        if off < most - 0.01:                                        # not at its end: the nearest line that cuts no letters
            o = off
            while cuts(o): o = r05(cuts(o)[1] + ring)
            if o <= most + 0.01: off = o
            else: pad = r05(o - most)                                # no clean line before the list's end: the tail, as at the end
        elif up:
            box = Box(box.x, box.y - up, box.w, box.h + up); lst, at, bands = make(box); off = max(0, lst.height() - box.h)
            scr.propose(f'CURE, {S.name} at Text size {S.text_scale:g}: at the list\'s end the stock window\'s top takes {up:g} pt of the gap '
                        f'over it, so that it does not cut {c[2]} (P2C-186 (b), P2C-183 (b)).')
        else:
            o = off
            while cuts(o): o = r05(cuts(o)[1] + ring)
            rim = next((b for b in at.values() if b.y < o - ring < b.y1 and b.y1 - (o - ring) <= ring + 0.01), None)
            if rim: o = r05(rim.y1 + ring)                           # only a card's rim would show: the cut falls under it, between two rows
            pad = r05(o - most)
        # The lead, 8:21 PM MT Dec 1, points 1 and 2, and 9:31 PM (`new_badge`, sideways phone, 150%: point 1 governs):
        # a heading and its note are one part, and where the window's top would cut them, the stop that shows the
        # chosen card goes up to the heading: the heading, the note and the row, and the next row cut at a third or more
        # or not at all (P2C-161 (d)). The lower rest stands where that stop does not hold, and at the list's own end.
        if pad is not None and len(c) > 3 and not at_end:
            over = max([q[1].y1 for q in plan(g, rgap) if q[1].y1 <= c[0] + 0.01] or [c[0] - ring])     # the foot of what stands over the heading
            o0 = r05(max(c[0] - ring, over) + ring)                  # the window's top in the gap over the heading, never in the row above
            for o in [o0 + d / 2 for d in range(int(2 * max(0, c[0] + ring - o0)) + 1)]:    # as high in that gap as holds: lower in it where the
                P = [(q[0], Box(q[1].x, q[1].y - o, q[1].w, q[1].h)) + tuple(q[2:]) for q in plan(g, rgap) if q[1].y1 - o + ring > 0.01]    # foot would cut the next row under a third
                if at[sel].y1 - o + ring <= box.h + 0.01 and rest_fault(P, box.h, ring)[0] is None:
                    low = f' The window\'s top stands {o - o0:g} pt lower in the gap over them, so that the row at the foot shows a third.' if o > o0 + 0.01 else ''
                    scr.propose(f'CURE, {S.name} at Text size {S.text_scale:g}: the stop that shows the chosen card shows {c[2]} over it, whole. '
                                f'At the list\'s end the window\'s top would cut them, and to pass them whole the list would rest {pad:g} pt lower '
                                f'with that much bare under its last row (the lead, 8:21 PM MT Dec 1, point 1: a heading and its note are one part; '
                                f'9:31 PM: point 1 governs over the lower rest).{low}')
                    off = o; pad = None; break
        if pad is not None:
            tail_h = r05(lst.height() + pad); lst, at, bands = make(box, content_h=tail_h); off = most + pad
            scr.propose(f'CURE, {S.name} at Text size {S.text_scale:g}: at its end the stock\'s list rests {pad:g} pt lower, with that much '
                        f'bare under its last row, so that the window\'s top does not cut {c[2]} (P2C-186 (b); the lower rest stands by the '
                        f'lead\'s word of 8:21 PM MT Dec 1, point 2).')
    lst.offset = r05(off)
    if lib: scr.propose(f'CURE, {S.name} at Text size {S.text_scale:g}: the stock stands at {lib[1]:g}' + (f', not {lib[0]:g}' if abs(lib[1] - lib[0]) > 0.01 else '')
                        + f', where the window\'s top would cut {lib[2]} by the Store\'s own count of the words\' boxes: the library\'s place for the chosen card '
                        f'(`lst.place()`, stamp 24: the top clear of the letters), with no bare floor under the last row; the Store\'s own place is taken out '
                        f'(the lead, 5:00 AM MT Dec 2).')
    # A place brought to a row takes the library's tests (the lead, 2:57 AM MT Dec 2, a PROPOSAL of Project Planner for
    # P2C-194: "the top keeps (ad)(2) and the label rule, the foot keeps (aa) and the label rule, by the least further
    # move that keeps the row in hand whole. Where no place holds, it stands with a note."). The Store's own place (the
    # chosen row whole at the window's top, or the stops above) is where the list stands; from there the library's
    # `lst.place()` gives the nearest place that passes its tests. A drag (`at_end`) and the list's first place are no
    # brought place. Where the library's place would part the heading from its note, or a label at the window's top by
    # this module's own count, the Store's place stands and the layout says so.
    if LIB_PLACE and not at_end and off > 0.01 and sel in at:
        probe, _, _ = make(box, content_h=tail_h); probe.offset = r05(off)
        o2 = probe.place(at[sel])
        if abs(o2 - r05(off)) > 0.01:
            if cuts(o2):
                scr.propose(f'NOTE, {S.name} at Text size {S.text_scale:g}: the library\'s place for the chosen card ({o2:g}) would cut '
                            f'{cuts(o2)[2]} at the window\'s top; the Store\'s own place ({r05(off):g}) stands.')
            else:
                lst.place(at[sel])
                scr.propose(f'CURE, {S.name} at Text size {S.text_scale:g}: the stock stands at {lst.offset:g}, not {r05(off):g}: the nearest '
                            f'place to the Store\'s own at which the chosen card is whole and the window\'s top and foot pass the library\'s tests '
                            f'(`lst.place()`; the lead, 2:57 AM MT Dec 2).')
    scr.add(lst)
    return g


def weapon_words(S, item, note=True):
    """What a weapon does, and for a found weapon the pool note under it (A10: the note stands in the preview):
    running text, `small` in Medium, centred (points 6, 41). note=False: the note is not here (the last cure)."""
    out = [w.L(K(f'card.weapon.{item}.desc'), 'small', style='text', lines=WORD_LINES)]
    if note and is_found(item): out.append(w.L(K('menu.store.found_note'), 'small', style='text', lines=WORD_LINES))
    return out


def _weapons(): return [i for i in strings.names.ids() if strings.names.get(i).get('table') == TABLES[WEAPONS]]


def fits(S, ln, width):
    """True when the line's words hold in that width: no word wider than it, no more lines than it may take."""
    return width > 0 and ln.word_fits(S, width) and lines_of(S, ln.w, ln.role, ln.room(S, width), ln.style) <= ln.cap(S)


def words_room(S, width, note=True):
    """The height the preview keeps for a weapon's words at that width: the tallest of every weapon of the
    catalogue, so the medallion is one size for every item and does not jump between them (`store 4`).
    None where a weapon's words do not hold in that width."""
    every = [weapon_words(S, i, note) for i in _weapons()]
    if not all(fits(S, ln, width) for lns in every for ln in lns): return None
    return max(sum(ln.h(S, width) for ln in lns) for lns in every)


def name_room(S, width, items):
    """The height kept for the name: the tallest name of the tab at that width, so the pane is one size for a tab.
    None where a name of the tab does not hold in that width."""
    if not all(fits(S, name_line(i), width) for i, _ in items): return None
    return max(name_line(i).h(S, width) for i, _ in items)


# The give-way order of the preview (G2R-13 point 11; SCREENS-menus.md line 541: larger text takes room from the
# preview or the stock, never from a touch target). Each plan is laid for the worst case of its tab, so the
# preview is one arrangement for every thing of a tab.
#   over:    as painted: the show (medallion, or figure on its plinth) centred, under it the name (the wide shapes'
#            frame), under that a weapon's words.
#   beside:  the show at the left, the name and the words in a column at its right.
#   no note: beside, and the pool note leaves the preview and stands under the Found weapons heading of the stock.
def weapon_plan(S, box, items, named, over=True):
    """How a weapon's preview is laid in `box` (named: with the name, on the wide shapes). Returns a dict: kind,
    ring, name (or None), words, note; or None where no step holds. over=False (the sideways phone, P2C-70 (a)):
    the first step is taken in every case, so the arrangement is one for the shape."""
    g = S.pad_s / 2
    wh = words_room(S, box.w); nh = name_room(S, box.w, items) if named else 0
    if over and wh is not None and nh is not None:
        side = box.h - wh - g - ((nh + g) if named else 0)
        if side >= S.art_min:
            ring, rest = box.cut_top(side, g); name = None
            if named: name, rest = rest.cut_top(nh, g)
            return dict(kind='over', ring=ring, name=name, words=rest, note=True)
    for note in (True, False):
        side = min(box.h, 2 * S.art_min)
        while side >= S.art_min:
            col = box.right(box.w - side - S.pad_s)
            wh = words_room(S, col.w, note); nh = name_room(S, col.w, items) if named else 0
            if wh is not None and nh is not None and wh + ((nh + g) if named else 0) <= box.h:
                col = col.centre(h=wh + ((nh + g) if named else 0)); name = None
                if named: name, col = col.cut_top(nh, g)
                return dict(kind='beside', ring=box.left(side), name=name, words=col, note=note)
            side -= S.gap
    return None


def show_fits(S, show, caps):
    """Whether a look's room holds its show: the library's turning preview; or, with no arrows (P2C-74 (c)), a
    figure of the least picture's size on its plinth."""
    if no_arrows(S): return show.h >= S.art_min - 0.01 and show.w >= max(S.art_min, S.pt(w.PLINTH_MARK[0])) - 0.01
    return w.turning_fits(S, show, caps)


def look_plan(S, box, items):
    """How a look's preview and its name are laid in the wide shapes' frame: kind, show, name; or None."""
    g = S.pad_s / 2; caps = turn_caps(S)
    nh = name_room(S, box.w, items)
    if nh is not None and box.h - nh - g > 0:
        name, show = box.cut_bottom(nh, g)
        if show_fits(S, show, caps): return dict(kind='over', show=show, name=name)
    tw = 2 * S.art_min
    while box.w - tw - S.pad_s > 0:
        nh = name_room(S, tw, items); show = box.left(box.w - tw - S.pad_s)
        if nh is not None and nh <= box.h and show_fits(S, show, caps): return dict(kind='beside', show=show, name=box.right(tw))
        tw += S.gap
    return None


def figure_h(S, show):
    """The height of the figure's box where a look's show stands in `show` (0 where it does not hold)."""
    try: return look_show(S, show, 'knight', caps=turn_caps(S))[0].figure.h
    except LayoutError: return 0


def medallion(S, box, item):
    """A weapon's icon in the medallion ring, centred in `box` at the box's lesser side.
    The ring is the kit's `ring.medallion`, painted again (redraw order 3.20; loaded Dec 1, 2026, 11:50 AM MT, STATED by
    its row in parts/parts.json): the stand-in note it wore until Part B is dropped (P2C-147 (p))."""
    side = min(box.w, box.h); ring = box.centre(side, side); icon = ring.centre(side * RING_ART, side * RING_ART)
    return [part(ring, 'ring.medallion', name='preview ring'),
            picture(icon, art.path(item, S=S, box=icon), name=f'preview art {item}', fit='contain')]


def look_show(S, box, item, turned=0, caps=True):
    """A look on the turning plinth (SCREENS-menus.md lines 485, 509, 543), of the library's parts, as the Outfitter
    lays its own: the two turn arrows at the lower corners of the room, at the plinth's two ends (P2C-70 (d); as
    painted, UI75), and the figure on its plinth in the larger of two rooms, between the arrows or over them.
    The arrows are bare (P2-48; A11): the kit's `icon.turn`, painted again as the curved gold arrow (the redraw order's icon
    table, `Turn arrow`), the right one the same picture mirrored by the library. The plinth is the kit's `plinth` (redraw
    order 3.32). Both were loaded on Dec 1, 2026, 11:50 AM MT (STATED by their rows in parts/parts.json), and the stand-in
    notes of both are dropped (P2C-147 (p)). No look is painted turned: ART OWED, the placeholder `TURNED` (no kit part).
    The sideways phone with keys or a controller: no arrows, the figure on its plinth alone (P2C-74 (c)).
    The sideways phone on touch, every Text size (P2C-102 (b)): the figure's room runs between the two arrows' glyphs,
    a `gap` clear of each, not between their touch boxes. The boxes stay turn_box(S) square and lie over the
    figure's box where the two cross: the figure is no control, and the painting lays the lance over the right arrow."""
    pid = DEFAULT_ART.get(item, item); owed = 'TURNED' if turned else None
    if no_arrows(S): return [w.on_plinth(S, box, pid, name=f'preview art {item}', owed=owed)]
    if not w.turning_fits(S, box, caps): raise LayoutError(f'the Store\'s turning preview does not hold in {box.w:g} by {box.h:g} pt')
    arrows = w.turn_arrows(S, box, caps=caps, at='foot', plain=True)
    between = Box(arrows.room.x, box.y, arrows.room.w, box.h)
    if _sideways(S):                                             # on touch (P2C-102 (b)): between the two arrows' glyphs, a gap clear of each
        half = r05(arrows.left.h / 2) / 2                        # the bare arrow is half its box (turn_arrows: icon_h), centred in it
        x0 = arrows.left.cx + half + S.gap; x1 = arrows.right.cx - half - S.gap
        between = Box(x0, box.y, x1 - x0, box.h)
    above = Box(box.x, box.y, box.w, max(0, arrows.left.y - S.gap - box.y))
    return [w.on_plinth(S, (between, above), pid, name=f'preview art {item}', owed=owed), arrows]


def name_line(item):
    """The selected thing's name: `head`, gold, centred, on up to two lines. It is the catalogue's name itself
    (`menu.store.item_name` is `{item}` and nothing more), so its room is measured on the names of its own tab."""
    return w.L(N(item), 'head', tone='gold', lines=2)


BUY = (K('menu.store.buy'), 'main')


def _sideways(S): return S.is_phone and not S.is_upright


def no_arrows(S):
    """P2C-74 (c): the sideways phone with keys or a controller draws no turn arrows, on every tab. The legend names
    the two turns there and the arrows are touch controls: a touch brings them back as the legend goes."""
    return _sideways(S) and S.shows_focus


def line_room(S, width):
    """The line's room straight over the plate, kept in every state (SHARED N11): `Need 239 more gold.` in `small`."""
    return w.L(K('menu.store.short', amount=num(0)), 'small').h(S, width)


def why_lines(s):
    """The lines that stand in the plate's place of a thing that cannot be bought at all (N11, LR243 (2)): OWNED; a
    lord's two lock lines (M65's form); or, for a locked achievement, its name and under it its goal and count (S11).
    The lock lines stand in `lock` (P2-3): the deed bright, the place or the goal in the second ink."""
    if s[0] == 'owned': return [w.L(K('menu.store.owned'), 'small')]
    if s[0] == 'lord':
        return [w.L(K('menu.store.lock_lord', lord=N(s[1])), 'lock', icon='padlock', lines=2),
                w.L(K('menu.map.lock_place', land=N(s[2])), 'lock', tone='dim', lines=2)]
    return [w.L(N(s[1]), 'lock', icon='padlock', lines=2), w.L(goal_line(s), 'lock', tone='dim', lines=3)]     # three: the longest goal with the longest count (the lint's fill)


def action_room(S, width, s=None):
    """The height of the line's room and the plate together: the line, S.pad_s / 2, the `main` plate. It is one
    size for every thing that can be bought, so the plate never moves (N11). A thing that cannot be bought has no
    plate; where its reason needs more height than that (a locked achievement's lines at a larger Text size), its
    own room is that much higher and the preview above it gives the height.
    The sideways phone (P2C-74 (b); UI75-4 paints no rule there): the room is the plate alone, the name straight over
    it; a thing short of gold takes the line's room over its dead plate, and a locked thing's lines stand where
    the plate stands and may take more: the figure above gives it."""
    plate = w.row_h(S, [BUY]); buy = line_room(S, width) + S.pad_s / 2 + plate
    if _sideways(S):                                             # P2C-74 (b): the name stands straight over the button, no rule; its room is the figure's
        if s is None or s[0] == 'price': return plate
        if s[0] == 'short': return buy                           # `Need N more gold.` straight over the dead plate (N11): the figure gives its room
        return max(plate, sum(ln.h(S, width) for ln in why_lines(s)))
    if s is None or s[0] in ('price', 'short'): return buy
    return max(buy, sum(ln.h(S, width) for ln in why_lines(s)))


def lay_action(S, box, s, focus):
    """The one action in its room (SHARED N11). A thing gold can buy: the BUY plate at the room's foot, in every
    state the same place and size; short of gold the plate is dead and `Need 239 more gold.` stands straight over
    it, centred. A thing that cannot be bought at all has no plate: the room holds the one reason, centred.
    The plate reads `BUY (coin) 400`, one centred group at the word's size (N11): the library's button with price=."""
    if s[0] not in ('price', 'short'):
        return [w.lines(S, box, why_lines(s), align='center', valign='center', name='why no action')]
    plate = box.bottom(w.row_h(S, [BUY]))                       # the plate fills its frame's width, as painted on all four shapes
    out = [w.button(S, plate, BUY[0], BUY[1], price=s[1], state='disabled' if s[0] == 'short' else None, focus=(focus == 'buy'), name='buy')]
    over = Box(box.x, box.y, box.w, max(0, plate.y - S.pad_s / 2 - box.y))
    if s[0] == 'price' and over.h >= S.pip:                     # the line's room is empty: the painted rule with its diamond under the name stands in it
        out.append(w.rule_diamond(S, over.centre(h=S.pip), name='pane rule'))
    if s[0] == 'short':
        ln = w.L(K('menu.store.short', amount=num(s[2])), 'small')
        out.append(ln.make(S, Box(box.x, box.y, box.w, plate.y - S.pad_s / 2 - box.y).bottom(ln.h(S, box.w)), align='center', name='short of gold'))
    return out


def turn_caps(S):
    """True where the turn arrows carry their caps under them (M25): where the figure keeps its size with them
    (P2C-70 (e)): the computer, and the upright phone (MEASURED: the figure is 194 by 133 with and without them,
    and the legend with the two turns would take three rows there and leave the stock no whole row of tiles).
    On the iPad and the sideways phone the key legend names the two turns."""
    return not S.is_touch or S.is_upright


def key_legend(S, within, turns=False):
    """The caps legend at the foot of the page, at the left, when keys or a controller were used last (M25): the
    tabs' two keys (line 485: LB and RB switch tabs) and Back. The plinth's turns are not said twice: their caps
    stand under the turn arrows (the computer, the upright phone), or (turns=True: the iPad and the sideways phone, a tab of looks; P2C-70 (e)) in this legend.
    .rest is the room above it; on touch it draws nothing and takes no room."""
    items = [({'keys': 'Q', 'pad': ('LB', 'cap.bumper')}, K('menu.remap.previous_tab')),     # the keys as screens/settings.py gives them
             ({'keys': 'E', 'pad': ('RB', 'cap.bumper')}, K('menu.remap.next_tab'))]
    if turns:
        items += [({'keys': w.TURN_KEYS[0], 'pad': (w.TURN_PAD[0], 'cap.trigger')}, K('menu.remap.turn_plinth_left')),
                  ({'keys': w.TURN_KEYS[1], 'pad': (w.TURN_PAD[1], 'cap.trigger')}, K('menu.remap.turn_plinth_right'))]
    return chrome.legend(S, items + [({'keys': 'Esc', 'pad': ('B', 'cap.round')}, K('menu.common.back'))], within)


# ------------------------------------------------------------------ the screen
def _shape(S, st):
    """The shape as a moment sets it: the device last used (RULINGS-6 M25; SHARED N3: the ring on touch only when
    keys or a controller were used last). A Text size of its own (the list's text_size_125 and text_size_150) is
    the moment's `text_scale` key: the tool gives `build` the shape at that size."""
    dev = (st.get('device') or {}).get('touch' if S.is_touch else 'computer')
    if dev and dev != S.device: S = S.using(device=dev)
    return S


def _frame(S, box, label): return w.card(S, box, tapped=False, wide=False, label=label)


def frame_plan(S, inner, tab, items, s, pic_h=None, outer=None, less=0, bare=None):
    """The wide shapes' one preview frame (A7): the action's room at its foot (the line's room and the plate), and
    above it the preview with the name, by the give-way order. Returns (the action's box, the plan or None).
    The sideways phone (P2C-74 (d); pic_h: the picture's height on that tab's cards; outer: the frame's own box):
    where the figure is lower than that picture, the frame's inset gives way to S.pad_min at its top and foot.
    It is decided for a thing gold can buy, in the least room any case leaves (less: the height a NEW badge's room
    over the tabs would take from this frame), so the frame has one form for every thing of a tab and with or
    without the badge; plan['tight'] says so.
    bare (the thing's id; PROPOSAL, the last step, for a thing that cannot be bought): where its reason leaves the
    figure under the least picture, the figure is not drawn; the thing's own name stands over the reason, centred
    in the frame, and the frame's inset gives way to S.pad_min where they ask it. kind 'bare'."""
    def lay(box, s_):
        act, rest = box.cut_bottom(action_room(S, box.w, s_), S.pad_s / 2)
        return act, (weapon_plan(S, rest, items, True, over=not _sideways(S)) if tab == WEAPONS else look_plan(S, rest, items))
    tight = False
    if tab != WEAPONS and pic_h and outer is not None:
        p = lay(Box(inner.x, inner.y, inner.w, inner.h - less), ('price', 0))[1]
        if p is None or figure_h(S, p['show']) < pic_h - 0.01:
            inner = Box(inner.x, outer.y + S.pad_min, inner.w, outer.h - 2 * S.pad_min); tight = True
    act, plan = lay(inner, s)
    if plan and tight: plan['tight'] = True
    if plan is None and bare and tab != WEAPONS and s[0] not in ('price', 'short'):
        g = S.pad_s / 2; rooms = [inner] + ([Box(inner.x, outer.y + S.pad_min, inner.w, outer.h - 2 * S.pad_min)] if outer is not None else [])
        for box in rooms:
            if not fits(S, name_line(bare), box.w): break
            nh = name_line(bare).h(S, box.w); ah = action_room(S, box.w, s)
            if nh + g + ah <= box.h + 0.01:
                act, name = box.centre(h=nh + g + ah).cut_bottom(ah, g)
                plan = dict(kind='bare', show=None, name=name, tight=box is not inner); break
    return act, plan


def tile_pic_h(S, stock_inner, items, first=0):
    """The picture's height on a tab's cards in that stock (None where the tiles do not hold there)."""
    try: return stock_grid(S, w.Scroll(S, stock_inner, ring=True).content.w, items, first=first).pic_h
    except LayoutError: return None


def stock_step(S, window, tabs):
    """Phones: the one step of the stock's give-way order (an index of GRID_STEPS) that all six tabs take in that
    window, and whether one row stands whole there: (step or None, whole). It is the first step at which every
    tab's tiles hold their words and one row of them stands whole in the window (P2C-70 (b): one row stands whole,
    on every tab and at every Text size); where none does, the last step every tab holds, the lowest card. The
    window is the least any case leaves, so the step is one for a shape, Text size and device, and the stock does
    not change its form from tab to tab."""
    lst = w.Scroll(S, Box(window.x, window.y, window.w, max(window.h, 4 * S.touch)), ring=True); last = None
    for k in range(len(GRID_STEPS)):
        try: grids = [stock_grid(S, lst.content.w, items, first=k) for _, items in tabs]
        except LayoutError: continue
        if not all(g.step == GRID_STEPS[k] for g in grids): continue
        if all(lst.ring + g.cell_h <= window.h + 0.01 for g in grids): return k, True
        last = k
    return last, False


def upright_step(S, room, save, less):
    """Upright phone at a larger Text size: the stock's one step for the six tabs (stock_step), counted in the least
    window any case leaves: under a NEW badge's room over the tabs (less), with the key legend (in `room` already)
    and over the highest pane of any thing of any tab. Returns (step, whole, the least window's height)."""
    key = (S.name, S.text_scale, S.device, room.w, room.h - less, id(save))
    if key not in _STEP:
        tabs = [(t, stock(t, save)) for t in range(len(TABS))]; tabs = [(t, i) for t, i in tabs if i]
        pin = 2 * S.card_in; pw = room.w - pin
        pane = max(pin + name_room(S, pw, items) + S.pad_s / 2 + max(action_room(S, pw, x) for _, x in items) for _, items in tabs)
        least = room.h - less - S.pt(PREVIEW_H) - S.gap - pane - S.gap
        k, whole = stock_step(S, Box(room.x, room.y, room.w, least), tabs)
        _STEP[key] = (k or 0, whole, least)
    return _STEP[key]


_STEP = {}


def side_frame_w(S, room, save):
    """Sideways phone: (the width of the preview's frame, the gap to the stock, the stock's step), one triple for
    all six tabs so the frame and the stock do not jump from tab to tab. 293 pt and 16 pt (P2C-102 (a), line 542:
    on touch and with a controller) while every tab's preview holds there by some step of its give-way order, for
    every thing of the tab (a locked achievement's reason is the highest; the Weapons preview takes its first
    step, the medallion beside its words) and one row of the stock stands whole on every tab (stock_step); else
    wider, 8 pt at a time, to half the page (larger text takes room from the preview or the stock, never from a
    touch target: line 541). Where no width holds both, the stock comes first: the frame takes no width that
    leaves a tab's tiles without their words; then the gap between the frame and the stock falls to the library's
    gap, and the frame takes the width at which the most tabs hold. The painted frame (UI75-4 m1) is about 310 pt
    wide. room: the least room any case leaves (a NEW badge's room over the tabs taken)."""
    key = (S.name, S.text_scale, S.device, room.w, room.h, id(save))
    if key not in _SIDE: _SIDE[key] = _side_frame_w(S, room, save)
    return _SIDE[key]


_SIDE = {}


def _side_frame_w(S, room, save):
    tabs = [(t, stock(t, save)) for t in range(len(TABS))]; tabs = [(t, i) for t, i in tabs if i]

    def stock_in(side, gap): return Box(room.x, room.y, room.w - side - gap, room.h).inset(S.card_in)

    def plans(side, gap, k):
        """Each tab's plan at that width, for the thing of the tab whose action or reason asks the most height."""
        outer = Box(room.x, room.y, side, room.h); inner = outer.inset(S.card_in)
        return [frame_plan(S, inner, t, items, max((x for _, x in items), key=lambda x: action_room(S, inner.w, x)),
                           tile_pic_h(S, stock_in(side, gap), items, first=k), outer)[1] for t, items in tabs]

    def stock_holds(side, gap, k):
        return all(tile_pic_h(S, stock_in(side, gap), items, first=k) is not None for _, items in tabs)
    widths = []; side = S.pt(SIDE_W)
    while not widths or side <= room.w * SIDE_MOST:
        widths.append(side); side += S.gap
    best = None
    for whole in (True, False):                                  # first with one whole row on every tab (P2C-70 (b)); else as the words allow
        for gap in (S.pt(SIDE_GAP), S.gap):
            held = []
            for x in widths:
                k, ok = stock_step(S, stock_in(x, gap), tabs)
                if whole and not ok: continue
                k = k or 0
                if stock_holds(x, gap, k): held.append((x, k, plans(x, gap, k)))
            for x, k, ps in held:                                # P2C-102 (a): 293 where every tab holds by a step of its give-way order
                if all(ps): return x, gap, k
            for x, k, ps in held:
                n = sum(1 for p in ps if p)
                if best is None or (whole, n) > best[0]: best = ((whole, n), x, gap, k)
    return best[1:] if best else (widths[0], S.pt(SIDE_GAP), 0)


def lay_preview(S, scr, plan, tab, sel, turned):
    """The preview by its plan. Returns the name's box (None on the upright phone's weapon preview)."""
    if tab == WEAPONS:
        scr.add(medallion(S, plan['ring'], sel))
        scr.add(w.lines(S, plan['words'], weapon_words(S, sel, plan['note']), align='center', valign='top', name='preview words'))
    elif plan.get('kind') != 'bare':
        scr.add(look_show(S, plan['show'], sel, turned, caps=turn_caps(S)))
    return plan.get('name')


class _NoRoom(LayoutError):
    """The preview's frame holds by no step of its give-way order."""


def build(S, m):
    """The screen. The iPad and the sideways phone, a tab of looks, keys or a controller: the legend names the two turns (P2C-70 (e)); where the
    legend's second row then leaves the preview no room (the largest Text size), the legend keeps the tabs' keys
    and Back alone and the turns are named nowhere (the last cure; reported)."""
    st = m['state']; S = _shape(S, st)
    turns = st['tab'] != WEAPONS and not turn_caps(S) and S.shows_focus
    if turns and not _turns_hold(S, st['save']):
        return _build(S, m, False, cure='the key legend does not name the two turns (its second row left the preview no room)')
    return _build(S, m, turns)


_TURNS = {}


def _turns_hold(S, save_id):
    """Whether the legend may name the two turns on this shape, Text size and device: counted once over every tab
    of looks, for the thing whose action asks the most height, under a NEW badge's room over the tabs. One answer
    for every case, so the legend and the frame do not change from one thing to the next (the lesson of one cure
    per shape and Text size)."""
    key = (S.name, S.text_scale, S.device, save_id)
    if key not in _TURNS:
        ok = True; save = SAVES[save_id]
        for t in range(len(TABS)):
            items = stock(t, save)
            if t == WEAPONS or len(items) < 2: continue
            worst = max(items, key=lambda x: action_room(S, S.pt(SIDE_W) - 2 * S.card_in, x[1]))[0]
            other = next(i for i, _ in items if i != worst)
            try: _build(S, dict(id='count', state=dict(save=save_id, tab=t, item=worst, new=(other,))), True, bare=False)
            except _NoRoom: ok = False; break
        _TURNS[key] = ok
    return _TURNS[key]


def _build(S, m, turns, cure=None, bare=True):
    st = m['state']; save = SAVES[st['save']]
    tab = st['tab']; items = stock(tab, save); sel = st['item']; s = dict(items)[sel]
    new = set(st.get('new') or ()); focus = st.get('focus') if S.shows_focus else None
    row_new = set() if m.get('id') == 'count' else new          # the count of the turns asks the NEW badge's room over the tabs, not a row's tag
    scr = Screen(S, f'{TITLE}, {m["id"]}', ID)
    scr.add(w.backdrop(S))

    # 1. Header (points 23 to 26, G2R-13a point 19): the library's; the view starts at its .body. P2C-141 (e), which ends
    #    P2-44 `store 2` for this screen: on the upright phone the seal stands inside the design box (no lap=True), where a
    #    camera hole can lie over the box; the plate starts under the seal's rise, 12 pt lower (MEASURED by the count).
    head = scr.add(chrome.header(S, K('menu.store.title'), coins=save['wallet']))

    # 2. Six tabs, every one in view (LR-K7; correction 13): two rows of three on the upright phone, one row on the
    #    rest; the widget lays them. A tab that holds a NEW thing carries the gold NEW badge (M53). The key legend,
    #    when keys or a controller were used last, stands at the foot of the page at the left (M25).
    body = scr.add(key_legend(S, head.body, turns=turns)).rest
    rows = TAB_ROWS if S.is_upright else None
    new_tabs = tuple(sorted({t for t in range(len(TABS)) for i, _ in stock(t, save) if i in new}))
    tabs_box, room = body.cut_top(w.tabs_h(S, TABS, body.w, new=new_tabs, rows=rows), S.gap)
    # The stock's tile is one size on a shape and Text size: its two whole rows are counted in the least window
    # any case leaves it, with a NEW badge's room over the tabs and with the key legend's row at the foot.
    less = 0 if new_tabs else w.tabs_h(S, TABS, body.w, new=(0,), rows=rows) - tabs_box.h
    if not S.shows_focus and not S.is_phone: less += head.body.h - key_legend(S.using(device='pad'), head.body).rest.h
    scr.add(w.tabs(S, tabs_box, TABS, selected=tab, focus=tab if focus == 'tab' else None, new=new_tabs, rows=rows))

    turned = st.get('turned', 0)
    if S.is_upright:
        # 3. Upright phone (`store 1`, `store 4`): the preview, 172 pt at every Text size; the stock; and at the foot
        #    the pane of the selected thing: its name in `head`, the line's room, the plate (`store 3`).
        preview, rest = room.cut_top(S.pt(PREVIEW_H), S.gap)
        pin = 2 * S.card_in; pw = room.w - pin
        nh = name_room(S, pw, items); ah = action_room(S, pw, s)
        pane, stock_box = rest.cut_bottom(pin + nh + S.pad_s / 2 + ah, S.gap)
        step = 0
        if S.text_scale > 1:                                     # one step of the stock for the six tabs, counted in the least window (PROPOSAL)
            step, whole, least = upright_step(S, room, save, less)
            if step: scr.propose(f'CURE, {S.name} at Text size {S.text_scale:g}: the stock of all six tabs takes one step of its give-way order, '
                                 f'counted in the least window any case leaves it ({least:g} pt)'
                                 + ('' if whole else '; F: no step lets a row stand whole there, so it is the last, the lowest card') + '.')
        pf = scr.add(_frame(S, preview, 'preview'))
        if tab == WEAPONS:                                       # the medallion at one size, the words under it; no name here (`store 4`)
            plan = weapon_plan(S, pf.inner, items, False)
            if plan is None: raise LayoutError('the upright preview does not hold a weapon\'s medallion and words by any step of its give-way order')
            lay_preview(S, scr, plan, tab, sel, turned)
        else:
            plan = dict(note=True); scr.add(look_show(S, pf.inner, sel, turned))
        nf = scr.add(_frame(S, pane, 'selected thing'))
        act, name_box = nf.inner.cut_bottom(ah, S.pad_s / 2)
        lay_stock(S, scr, stock_box, tab, items, sel, row_new, focus, st.get('scroll') == 'end', note=not plan.get('note', True), less=less, first=step, give=EDGE_GIVE)
    else:
        # 4. Sideways phone: the preview's frame left, the stock right (line 542). iPad and computer: the stock
        #    left, the large preview right (M51). One frame holds the show, the name and the action (A7).
        if S.is_phone:
            # one width on a shape, Text size and device: counted in the least room any case leaves, a NEW badge's room over the tabs taken
            side, gap, step = side_frame_w(S, Box(room.x, room.y, room.w, room.h - less), save)
            frame_box, stock_box = room.across([side, None], gap)
            if gap != S.pt(SIDE_GAP): cure = (cure + '; ' if cure else '') + 'the gap between the preview\'s frame and the stock is the library\'s gap, not line 542\'s 16 pt'
            if side != S.pt(SIDE_W): scr.propose(f'CURE, {S.name} at Text size {S.text_scale:g}: the preview\'s frame is {side:g} pt wide (P2C-102 (a): 293).')
        else:
            step = 0; stock_box, frame_box = room.across([Fr(5), Fr(4)], S.pad)
        fr = scr.add(_frame(S, frame_box, 'preview'))
        pic_h = tile_pic_h(S, stock_box.inset(S.card_in), items, first=step) if S.is_phone else None
        act, plan = frame_plan(S, fr.inner, tab, items, s, pic_h, frame_box, less if S.is_phone else 0, bare=sel if bare else None)
        if plan and plan.get('kind') == 'bare':
            scr.propose(f'CURE, {S.name} at Text size {S.text_scale:g}: F: this thing\'s reason leaves the figure under the least picture '
                        f'({S.art_min:g} pt), so the figure is not drawn; the name stands over the reason and the thing\'s picture stands on its card '
                        f'in the stock (PROPOSAL: the last step of the preview\'s give-way order, for a thing that cannot be bought).')
        elif plan and plan.get('tight'):
            fh = figure_h(S, plan['show'])
            left = '' if fh >= pic_h - 0.01 else f'; F: the figure is still lower than that picture, {fh:g} pt'
            scr.propose(f'CURE, {S.name} at Text size {S.text_scale:g}: the preview\'s frame keeps {S.pad_min:g} pt at its top and foot, not {S.card_in:g} '
                        f'(P2C-74 (d): the figure was lower than the picture on this tab\'s cards, {pic_h:g} pt){left}.')
        if plan is None: raise _NoRoom('the preview\'s frame does not hold its preview, its name and its action by any step of its give-way order')
        name_box = lay_preview(S, scr, plan, tab, sel, turned)
        sf = scr.add(_frame(S, stock_box, 'stock frame'))
        lay_stock(S, scr, sf.inner, tab, items, sel, row_new, focus, st.get('scroll') == 'end', note=not plan.get('note', True), less=less, first=step)
    scr.add(name_line(sel).make(S, name_box, align='center', valign='center', name='selected thing'))
    if (plan.get('kind', 'over') not in ('over', 'bare') and not (tab == WEAPONS and _sideways(S))) or not plan.get('note', True):
        scr.propose(f'CURE, {S.name} at Text size {S.text_scale:g}: the preview is laid {plan.get("kind")}'
                    + ('' if plan.get('note', True) else ', the pool note under the Found weapons heading') + ' (the preview\'s give-way order).')
    scr.add(lay_action(S, act, s, focus))

    if cure: scr.propose(f'CURE, {S.name} at Text size {S.text_scale:g}: {cure}.')
    for line in PROPOSALS: scr.propose(line)
    return scr.layout()
