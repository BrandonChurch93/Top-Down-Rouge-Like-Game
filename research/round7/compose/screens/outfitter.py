"""The Outfitter (list id `outfitter`; SCREENS-menus.md lines 23 to 24, 486, 500, 509, 561; RULINGS-6 Part 3: WL, FX,
M48 to M50; RULINGS-G2 G2R-13 Part 1, points 27, 29, 30, third list 18 and 19, fourth list 21, G2R-13a, Part 2:
P2-3, P2-23, P2-36, P2-49, P2-52, its corrections P2C-8, P2C-11, P2C-20, P2C-25, P2C-28, P2C-29, and P2C-45 (a)
to (g), which stands above them).
Back, the title on its plate and the wallet; the look in focus on the turning plinth, its name plate across the
preview's foot on one line with the turn arrows over its ends (over 100% the plate is the first line of the looks'
scroll on the three shapes whose tiles carry names); five look tabs; every look of the tab in the catalogue's
order, as a wide picture tile with its name, or on the sideways phone as a picture tile with no name; an iron foot
bar with EQUIP at its trailing end, the `Equipped` pill on the worn look, or the way to get the look. Nothing is
bought here: no price, no Store button.
Run:  python3 make.py outfitter --text-scale all
"""
import math

from dk import art, chrome, measure, shapes, strings, tiles, widgets as w
from dk.box import Box, Fr
from dk.chrome import Screen
from dk.el import F, K, LayoutError, N, el, num, r05

from screens.loadout import BARE, BARE_SAID, END_SAID, THIRD_SAID, PANES, Low, _end_shows, _lord, _wallet_of, bring, deed_line, place_line, rest_foot, top_clear     # the panes, the lock lines and the list's foot at rest are one with the Loadout's

ID = 'outfitter'
TITLE = 'Outfitter'
SHEETS = ['UI74', 'UI39']           # Round 6 UI74-1 to UI74-4, which follow Round 5 UI39-1 to UI39-4

TABS = ['menu.store.tab_armour', 'menu.store.tab_dyes', 'menu.store.tab_banners',
        'menu.store.tab_card_frames', 'menu.store.tab_horse_cloth']               # STATED line 486: the Store's five look tabs, no Weapons tab
TABLES = ['Armour', 'Dyes', 'Banners', 'Card Frames', 'Horse Cloth']                # the catalogue's tables, in tab order
def tab_rows(S):
    """STATED P2-23: one row of five tabs on the sideways phone, the iPad and the computer; two rows on the upright phone."""
    return 2 if S.is_upright else 1


# The plan gives the Outfitter no layout table (LR-U15). The sizes are the library's named values; the few numbers
# below say what stands where, each with its source.
# P2-49, P2C-9: the upright preview's height is the library's named value `S.outfitter_preview_h` (190, Round 6
# UI74-3_m1).
IPAD_TILE_H = 68                    # STATED P2C-45 (c): the iPad's wide tile is 68 pt high, not the floor's 52 (the picture rises with its name)
LOOK_TILE_MIN = 64                  # STATED P2C-45 (b): the sideways phone's picture tile is 64 pt wide or more (the Loadout's mount tile there)
UPRIGHT_COLS = 2                    # STATED P2-49: the upright phone's looks stand in two columns of wide tiles at the most, not the painted three
DEFAULT_ART = {'armour_default': 'knight', 'dye_default': 'knight'}   # STATED catalogue lines 36 and 62: both are picture KN1-1

# The save `A, an owned look after buying` (SCREENS-menus.md lines 456 and 465): wallet 1,297, Tourney Champion
# owned, the five defaults worn, no lord beaten. `deeds` holds the achievement counts line 456 states; the others
# are not modelled and are shown with a dash (RULINGS-6 rule FX).
SAVE = dict(wallet=1297, owned=('armour_tourney_champion',), lords=(),
            worn=('armour_default', 'dye_default', 'banner_default', 'card_frame_default', 'horse_cloth_crimson_sunbursts'),
            deeds={'achievement_dawnbringer': 3, 'achievement_unbroken_oath': 0, 'achievement_rider_of_every_beast': 0})
R6 = '/home/user/workspace/r6_drafts/references/drafts/round-6/clean/Rouge lite Game - Round 6 '   # the board's reference pictures (upright phone), read from git
REF_1 = R6 + 'UI74-3_m1 take 2 - Clean - 902x1744.webp'
REF_2 = R6 + 'UI74-3_m2 take 2 - Clean - 902x1744.webp'
FX = 'Layout fixture: values not modelled'      # rule FX: the label of a picture that shows a count no save holds


def moments():
    A = 'Save A after buying: wallet 1,297, Tourney Champion owned, Knight\'s Plate worn'

    def mo(mid, entry, note, ref=None, shapes=None, **state):
        d = {'id': mid, 'entry': entry, 'state': dict({'tab': 0, 'look': 'armour_tourney_champion'}, **state), 'note': note}
        if ref: d['ref'] = ref
        if shapes: d['shapes'] = shapes
        return d
    return [
        mo('owned_equip', 'Loadout, OUTFITTER; tap Tourney Champion',
           f'{A}. Tourney Champion in focus with EQUIP on the right half of the foot bar; EQUIPPED on the Knight\'s Plate tile', ref=REF_1),
        mo('locked_look', 'Outfitter, Armour tab, tap Old Legion',
           f'{A}. Old Legion in focus: Buy this look in the Store. in the foot bar, no price. The list is scrolled no further than brings '
           f'Old Legion into view; the Winged Helm tile reads ACHIEVEMENT and no more (part2/SHARED.md S11)',
           ref=REF_2, look='armour_old_legion'),
        mo('locked_look_lord', 'Outfitter, Armour tab, tap Borderland Keep',
           f'{A}. Borderland Keep in focus, its lord not beaten: the lock lines in the foot bar (M50)',
           shapes=['upright_phone'], look='armour_borderland_keep'),
        mo('tab_dyes', 'Outfitter, Dyes tab, tap Azure and Gold',
           f'{A}. Every dye in the catalogue\'s order; EQUIPPED on Original Colours; Azure and Gold in focus: Buy this look in the Store.',
           tab=1, look='dye_azure_and_gold'),
        mo('tab_banners', 'Outfitter, Banners tab, tap Charging Boar',
           f'{A}. Every banner in the catalogue\'s order; EQUIPPED on Crimson Standard; Charging Boar in focus', tab=2, look='banner_charging_boar'),
        mo('tab_card_frames', 'Outfitter, Card Frames tab, tap Riveted Iron',
           f'{A}. Every card frame in the catalogue\'s order; EQUIPPED on Standard Frame; Riveted Iron in focus', tab=3, look='card_frame_riveted_iron'),
        mo('tab_horse_cloth', 'Outfitter, Horse Cloth tab',
           f'{A}. Six cloths; Crimson Sunbursts is worn and in focus: EQUIPPED stands in the foot bar as words, with no button',
           tab=4, look='horse_cloth_crimson_sunbursts'),
        mo('grid_scrolled', 'Outfitter, Dyes tab, the list scrolled to its end',
           f'{A}. 24 dyes, scrolled to the end with the scroll bar; Obsidian Ember in focus: ACHIEVEMENT, Unbroken Oath: 0 of 8, in the foot bar. '
           f'The preview, the nameplate and the foot bar have not moved. {FX} (the counts shown with a dash)',
           tab=1, look='dye_obsidian_ember', scroll='end'),
        mo('focus_tab_grid', 'Outfitter with a controller: the tab, D-pad down to a look',
           f'{A}. The ring is on the look in focus; the order is tab, look, EQUIP, Back; LB and RB switch tabs, LT and RT turn the plinth',
           device='pad', ring='look'),
    ]


# ------------------------------------------------------------------ the looks, read from the catalogue
def _row(item): return strings.names.get(item)['row']


def looks(tab): return [i for i in strings.names.ids() if strings.names.get(i).get('table') == TABLES[tab]]


def _target(deed):
    """An achievement's target: the first whole number in the catalogue's `Target and unit` (`80 level IDs`)."""
    for word in _row(deed)['target and unit'].replace(',', '').split():
        if word.isdigit(): return int(word)
    raise KeyError(f'no target for {deed}')


def standing(look, save):
    """Where a look stands in a save, from the catalogue's `Opened by`: ('worn',), ('owned',), ('store',) for a look
    the Store sells, ('lord', lord id, land id) while that lord stands (M50), or ('achievement', id, done or None,
    target)."""
    if look in save['worn']: return ('worn',)
    by = _row(look)['opened by']
    if by.startswith('Owned') or look in save['owned']: return ('owned',)
    if by.startswith('achievement_'): return ('achievement', by, save['deeds'].get(by), _target(by))
    if by.startswith('First clear'):
        land = by.split()[2]
        if land not in save['lords']: return ('lord', _lord(land), land)
    return ('store',)


def _task(s):
    """A locked achievement's goal and count, `Win all 80 levels. \u2022 9 of 80` (part2/SHARED.md S11, P2-54), as
    screens/store.py fills it.
    STAND-IN: `menu.store.achievement_task` with `{goal}` is the library's pending text (strings.pending()), filled
    from the achievement's own line `achievement.<id>.task`; it waits on the key in the text file."""
    done = F('\u2013', 'an achievement count no save holds (rule FX)') if s[2] is None else num(s[2])
    return K('menu.store.achievement_task', goal=K(f'achievement.{s[1]}.task', count=num(s[3])), done=done, count=num(s[3]))


def art_of(look):
    """The picture of a look, or None where none is painted yet (the default banner, the default card frame)."""
    try:
        return art.path(DEFAULT_ART.get(look, look))
    except KeyError:
        return None


def _all_looks(): return [i for t in range(len(TABS)) for i in looks(t)]


# ------------------------------------------------------------------ the foot bar: EQUIP, or the way to get the look
def bar_lines(S, s):
    """What the foot bar reads for a look that is not EQUIP's: EQUIPPED for the worn one (words, no button); the
    Store's line for a look the Store sells (Round 6 UI74-3_m2 paints it centred in the bar); the lord's two lock
    lines in the role `lock`, the deed in the bright ink and the place in the second (M50; P2-3); for an
    achievement look the achievement's name, and under it its goal and its count (part2/SHARED.md S11; P2-49)."""
    if s[0] == 'worn': return []                             # the Equipped pill (foot_bar), no line
    if s[0] == 'store': return [w.L(K('menu.outfitter.get_in_store'), 'name', tone='plain', lines=2)]
    if s[0] == 'lord':
        return [deed_line(S, K('menu.store.lock_lord', lord=N(s[1])), lines=2, icon='padlock'), place_line(S, K('menu.map.lock_place', land=N(s[2])))]
    return [w.L(N(s[1]), 'name'), w.L(_task(s), 'small', lines=2)]


def bar_h(S, width, save):
    """One height for the foot bar per Text size on a shape, whatever look is in focus, in any tab, so nothing over
    it moves (P2-49; P2C-11): the library's, over the words of every look that is not EQUIP's."""
    sts = [standing(i, save) for i in _all_looks()]
    return w.foot_bar_h(S, width, [bar_lines(S, s) for s in sts if s[0] not in ('owned', 'worn')])


def bar_under_looks(S):
    """Where the foot bar stands under the looks and not under the preview: the sideways phone at every Text size
    (Round 5 UI39-4); the iPad at 150%. CURE, fixed for the shape and the Text size (P2C-28: the figure's room is
    never under its room at 100%): MEASURED Dec 1, the iPad's bar is 157 high at 150% against 91, and under the
    preview it leaves the figure 325 by 222.5 against 377.5 by 258.5 at 100%."""
    return S.is_phone or (S.name == 'ipad' and S.text_scale >= 1.5)


def foot_bar(S, box, s, ring):
    """The iron bar at the foot (Round 6 UI74-3_m1), the library's. An owned look: EQUIP, gold, `main`, at the bar's
    trailing end, as wide as its word asks (N7, P2C-29), the rest bare iron. Every other look: its words, centred,
    and no button."""
    if s[0] == 'owned': return w.foot_bar(S, box, action=K('menu.outfitter.equip'), focus=ring == 'equip')
    if s[0] == 'worn':                                      # P2C-45 (e): the Equipped pill at the bar's trailing end, where EQUIP stands, as the Stable's bar (P2-48)
        bar = w.foot_bar(S, box, lines=[])               # the kit's gold-rimmed pill (order 1.10 `pill.dark`, loaded Dec 1): no stand-in since the kit switch (P2C-147 (p))
        return list(bar) + [w.pill(S, bar.inner, K('menu.loadout.equipped'), tone='gold', align='right', name='Equipped pill')]
    return w.foot_bar(S, box, lines=bar_lines(S, s))


# ------------------------------------------------------------------ the preview and its nameplate (P2C-45 (a))
def _name(look): return w.L(N(look), 'name_l', lines=2)      # P2-49: the name plate is `name_l`


def _plate_in(S): return w.card_in(S, among='dark')


def plate_line_h(S):
    """The nameplate with a name on one line: one line of `name_l` inside the plate's frame."""
    return 2 * _plate_in(S) + S.line_h('name_l')


def _plate_h(S, width):
    """The nameplate's height with the name that asks the most lines across that width, of every tab."""
    pin = _plate_in(S)
    return 2 * pin + max(_name(i).h(S, width - 2 * pin) for i in _all_looks())


def two_line_names(S, width):
    """The looks whose name does not hold on one line of a nameplate that wide (P2C-45 (a): the writer's count)."""
    return [i for i in _all_looks() if _name(i).need(S, width - 2 * _plate_in(S)) > 1]


def name_in_list(S):
    """P2C-28, P2C-45 (g), (b2): at Text sizes over 100% the look's nameplate leaves the preview and stands as the
    first line of the looks' scroll on the upright phone, the iPad and the computer, whose tiles carry the names.
    On the sideways phone, whose tiles carry none, it keeps its place at the preview's foot at every Text size."""
    return S.text_scale > 1 + 0.001 and not (S.is_phone and S.is_wide)


def name_plate(S, box, look):
    """The look's name in `name_l` on its dark nameplate (never a button's plate), in that box."""
    own = _name(look); pin = _plate_in(S); nh = own.h(S, box.w - 2 * pin)
    return [w.card(S, box, tapped=False, wide=False, among='dark', label='nameplate'),
            own.make(S, Box(box.x + pin, box.cy - nh / 2, box.w - 2 * pin, nh), align='center', name='look name')]


def _preview_rooms(S, box, inner):
    """(the figure's room, what the tallest nameplate grows over its one line) in a preview's frame. The room runs
    from the frame's top edge, so the plume may lap the frame's band as painted, down to the nameplate of one line
    at the frame's foot; with the nameplate in the looks' list, down to the frame's inside foot."""
    if name_in_list(S): return Box(inner.x, box.y, inner.w, inner.y1 - box.y), 0
    foot = inner.y1 - plate_line_h(S) - S.pad_s / 2
    return Box(inner.x, box.y, inner.w, foot - box.y), _plate_h(S, inner.w) - plate_line_h(S)


def preview_least(S, width, caps):
    """The least height of a preview that wide: its frame's foot, the nameplate at its tallest, the turn arrows
    over it, and never less than a figure S.art_min high."""
    pin = _plate_in(S)
    plate = 0 if name_in_list(S) else _plate_h(S, width - 2 * pin) + S.pad_s / 2
    return pin + plate + max(w.turn_arrows_h(S, caps), S.art_min)


def preview_asks(S, high):
    """The width a preview that high asks (P2C-45 (b): the sideways phone's panel is as wide as its figure asks
    at the panel's height, and no wider): its frame, the two turn arrows, and between them the figure on its
    plinth at the full height of its room (the library's figure box and plinth)."""
    pin = _plate_in(S); room = high - pin - plate_line_h(S) - S.pad_s / 2
    _, high_, stand = w.plinth_row()                      # the kit's plinth since the switch (order 3.32; P2C-122 (g)): its own proportion and feet's line
    fx, fy = w.PLINTH_FIGURE; under = w.PLINTH[0] * high_ * (1 - stand)
    return math.ceil(2 * pin + 2 * (w.turn_box(S) + S.gap) + room / (fy / fx + under))


def preview(S, box, look, caps=True):
    """The look in view, large, on the turning plinth (lines 486 and 509), in a dark frame (P2C-45 (a), one form on
    the four shapes): the nameplate across the frame's foot, as wide as the frame's inside, one line of `name_l`
    high; a turn arrow over each of its ends, at the lower corners of the figure's room, beside the plinth; the
    figure on its plinth in all the room above the plate, between the arrows or over them, whichever draws it
    larger. The figure and the arrows never move with the name: a name that asks two lines grows the plate upward,
    over the plinth's foot, and where the tallest name of any tab asks two lines the arrows stand that much over
    the plate at every name (fixed for the shape and the Text size).
    At Text sizes over 100% on the shapes whose tiles carry the names (name_in_list) the frame holds the figure and
    the arrows alone.
    ART OWED: the painted hall behind the figure; every look with the save's
    weapon in hand (line 486: the Greatsword in Save A, never a lance)."""
    least = preview_least(S, box.w, caps)
    if box.h < least - 0.01:
        raise Low(f'the preview has {box.w:g} by {box.h:g} pt and needs {least:g} pt of height for its nameplate, its arrows and a figure'
                  + (' with the caps under the arrows' if caps else ''))
    frame = w.card(S, box, tapped=False, wide=False, among='dark', label='preview'); inner = frame.inner
    pid = DEFAULT_ART.get(look, look) if art_of(look) else None
    room, grow = _preview_rooms(S, box, inner)
    corner = Box(room.x, room.y, room.w, room.h - grow)
    if not w.turning_fits(S, corner, caps):
        raise Low(f'the preview\'s figure has {corner.w:g} by {corner.h:g} pt: too low for its turn arrows' + (' with their caps' if caps else ''))
    arrows = w.turn_arrows(S, corner, caps=caps, at='foot')
    between = Box(arrows.room.x, room.y, arrows.room.w, room.h)
    above = Box(room.x, room.y, room.w, max(0, arrows.left.y - S.gap - room.y))
    out = [frame, w.on_plinth(S, (between, above), pid, name=f'preview art {look}'), arrows]
    if not name_in_list(S):
        pin = _plate_in(S); ph = 2 * pin + _name(look).h(S, inner.w - 2 * pin)
        out += name_plate(S, Box(inner.x, inner.y1 - ph, inner.w, ph), look)
    return out


def key_legend(S, within, turns):
    """The caps legend at the foot of the page, at the left, when keys or a controller were used last (M25): the
    tabs' two keys (as screens/settings.py and screens/store.py give them), Back, and the plinth's turns where the
    turn arrows do not carry their caps themselves. .rest is the room above it; on touch it draws nothing."""
    items = [({'keys': 'Q', 'pad': ('LB', 'cap.bumper')}, K('menu.remap.previous_tab')),
             ({'keys': 'E', 'pad': ('RB', 'cap.bumper')}, K('menu.remap.next_tab'))]
    if turns:
        items += [({'keys': '[', 'pad': ('LT', 'cap.trigger')}, K('menu.remap.turn_plinth_left')),
                  ({'keys': ']', 'pad': ('RT', 'cap.trigger')}, K('menu.remap.turn_plinth_right'))]
    return chrome.legend(S, items + [({'keys': 'Esc', 'pad': ('B', 'cap.round')}, K('menu.common.back'))], within)


# ------------------------------------------------------------------ the looks of a tab
def tile_lines(look, s):
    """The words of a look's tile under its name: EQUIPPED on the worn look or ACHIEVEMENT on an achievement look,
    in `fine`, and nothing else (part2/SHARED.md S11; fourth list 21 (d); P2C-25 (b): a lord-locked tile carries
    the padlock alone)."""
    if s[0] == 'worn': return [w.L(K('menu.outfitter.equipped'), 'fine', tone='gold')]
    if s[0] == 'achievement': return [w.L(K('menu.store.achievement'), 'fine', tone='gold')]
    return None


def picture_tiles(S):
    """P2C-45 (b): on the sideways phone the looks are picture tiles with no name and no line on the tile."""
    return S.is_phone and S.is_wide


def looks_plan(S, width, tab, save, high=None):
    """The library's plan of a tab's grid across that width: wide tiles (P2-49), the name at the picture's right in
    `small` Bold on up to two lines (P2-49, which amends N10's `name` for this tile), cream, gold on the tile in
    focus (P2C-25 (c)); as many columns as hold the longest name of the tab (fourth list 21 (c); P2C-20), two at
    the most on the upright phone. The iPad's tile is IPAD_TILE_H high (P2C-45 (c)), or what its words ask."""
    ids = looks(tab)
    return w.tile_grid(S, width, len(ids), least=S.row_min, most=UPRIGHT_COLS if S.is_upright else None, names=[N(i) for i in ids],
                       lines=[tile_lines(i, standing(i, save)) for i in ids], name_at='right', name_role='small',
                       high=high if high is not None else IPAD_TILE_H if S.name == 'ipad' else None)


def _two_rows(S, high):
    """The most a picture tile may be high for two whole rows to stand in a window `high` pt high, the ring's reach
    kept over and under; None where two rows of tiles LOOK_TILE_MIN wide do not hold there."""
    most = (high - 2 * w.ring_reach(S) - S.gap) / 2
    return most if w.tile_grid(S, LOOK_TILE_MIN, 1, cols=1).tile_h <= most + 0.01 else None


def ring_side(S, room=None):
    """What the grid keeps free at the scroll track's side over the bar's own room (`room`: what the list keeps
    for its bar, the library's two bar widths where not given), so that a tile's focus ring never touches the
    track (PROPOSAL of Project Planner, mail of Dec 1, 7:45 PM MT, going into P2C-193: "A focus ring never touches
    the scroll track: the grid keeps the ring's room on the track's side, as it does round its other edges")."""
    return max(0, w.ring_reach(S) - ((2 * S.scroll_w if room is None else room) - S.scroll_w))


def looks_need(S, rest, high):
    """The least width the sideways phone's looks ask where the preview would leave them `rest` pt and their window
    is `high` pt high (P2C-45 (b)): the scroll bar's room and whole columns of tiles LOOK_TILE_MIN wide, as many as
    fill `rest` with tiles no higher than two whole rows allow. Where two rows do not hold (a larger Text size),
    `rest`."""
    most = _two_rows(S, high)
    if most is None: return rest
    bar = 2 * S.scroll_w + ring_side(S)
    cols = math.ceil((rest - bar + S.gap) / (tiles.tile_w(most) + S.gap) - 0.001)
    return max(rest, cols * LOOK_TILE_MIN + (cols - 1) * S.gap + bar)


def picture_plan(S, width, high, n, cap=None):
    """(the plan, its width, the count that does not hold or None) of the sideways phone's picture tiles (P2C-45
    (b)): as many columns as give a tile LOOK_TILE_MIN wide or more, and the tile no higher than lets two whole
    rows stand in a window `high` pt high with the ring's reach over and under (at a larger Text size, where two
    do not hold: one whole row, (b2)); where the columns give a higher tile the grid is laid narrower, at the
    window's left. cap: the tile is no higher than that either (looks_list: P2C-161 (d) (1), the rows 6% lower or
    less where that shows a third of the row cut at the window's foot)."""
    cols = max(1, int((width + S.gap + 0.01) // (LOOK_TILE_MIN + S.gap))); pad = w.ring_reach(S)
    plan = lambda g: w.tile_grid(S, g, n, cols=cols)
    a = int(math.ceil((cols * LOOK_TILE_MIN + (cols - 1) * S.gap) * 2 - 0.001)); b = int(width * 2)       # in half points
    least = plan(a / 2).tile_h; most = _two_rows(S, high); short = None
    if most is None:
        most = high - 2 * pad
        if S.text_scale <= 1.001 or least > most + 0.01:
            short = (f'two rows of tiles {LOOK_TILE_MIN} pt wide ask {2 * least + S.gap + 2 * pad:g} pt, one row asks {least + 2 * pad:g} pt, '
                     f'and the window is {high:g} pt high')
        if least > most + 0.01: return plan(a / 2), a / 2, short
    if cap is not None: most = min(most, cap)
    while a < b:
        mid = (a + b + 1) // 2
        if plan(mid / 2).tile_h <= most + 0.01: a = mid
        else: b = mid - 1
    return plan(a / 2), a / 2, short


LOOKS_FRAME = 'box.block'     # P2C-143 (s), sheet item 103: the thin line round the looks is drawn at Part B; (c), item 58:
                              # `plate.stat` at block size ends the `box.block` stand-in, and nothing stands in after it


def looks_in(S, box):
    """The looks' window inside the thin line drawn on `box` (P2-49: the painted panel line is kept; Round 6
    UI74-3_m1, Round 5 UI39-4). At the two sides the frame's inset (G2R-6: its band and its air), so no tile and
    no scroll bar starts on the line; over and under the frame's band, where the window cuts the rows, as
    painted: at rest the first row stands the ring's reach under that (looks_list), which is more than the inset."""
    return box.inset(w.frame_in(S, LOOKS_FRAME), w.band_pt(LOOKS_FRAME))


def looks_out(S):
    """What the thin line takes from the looks' room: (of its width, of its height)."""
    return 2 * w.frame_in(S, LOOKS_FRAME), 2 * w.band_pt(LOOKS_FRAME)


TOP_SAID = ("PROPOSAL of Project Planner (mail of Dec 2, 5:17 AM MT, for P2C-194): \"A brought place is a place the game itself chooses, so a "
            "padlock's stub or a sliver of a picture at the window's top reads as a fault\"; \"your own top (a picture or an icon at a brought "
            "top shows a third or more or nothing) is kept where the library's `place()` stands at it unmoved and C passes at the foot; where "
            "both cannot hold, the foot's test goes first and the top stands as the library sets it\". Here both do not hold within one row "
            "of the library's place: the top stands as the library sets it and shows under a third of a picture or an icon")


def _speck(lst, top):
    """True where the window's top, with the list scrolled by `top`, cuts a picture or an icon and shows under a
    third of its height (the Loadout's _end_shows() reads the same at the end stop)."""
    def walk(e, y):
        b = e.get('box')
        if not b: return False
        y0 = y + b[1]
        if (e.get('picture') or e.get('icon')) and 'size' not in e and y0 + 0.01 < top < y0 + b[3] - 0.01 and (y0 + b[3] - top) / b[3] < 1 / 3 - 1e-6: return True
        return any(walk(c, y0) for c in e.get('children') or ())
    return any(walk(e, 0) for e in lst.kids)


def brought_top(S, lst, row, ringed, pitch):
    """The place brought to a look: the library's (bring(), lst.place()), and where its top shows under a third of
    a picture or an icon, the nearest place within one row (pitch) whose top shows a third or more or nothing and
    at which the library's place() stands unmoved with its foot's test passed (TOP_SAID). Where none holds the
    library's place stands and a note says so."""
    reach = bring(S, lst, row, ringed); o = lst.offset
    if o < 0.01 or not _speck(lst, o): return
    was = (lst.foot_cut, lst.top_cut, getattr(lst, '_top_cut', False))
    for d in range(1, int(pitch * 2) + 1):
        for o2 in (o - d / 2, o + d / 2):
            if o2 < 0.01 or _speck(lst, o2): continue
            lst.offset = o2
            if abs(lst.place(row, reach=reach) - o2) < 0.01 and not lst.foot_cut and not lst.top_cut: return
    lst.offset = lst._placed = o; lst.foot_cut, lst.top_cut, lst._top_cut = was
    lst.add(el(Box(0, 0, lst.content.w, 1), 'the top shows under a third of a picture', note=TOP_SAID))


def looks_list(S, box, tab, sel, save, ring, st):
    """Every look of the tab, owned and locked alike, in the catalogue's order, in a list that scrolls where the
    tiles are higher than its room: wide picture tiles with the name (fourth list 21; P2-49), and on the sideways
    phone picture tiles with no words (P2C-45 (b)), the worn look with the gold tick badge at its upper right.
    The look in view has the gold rim; a look that is not owned stands in full colour with its padlock at the
    centre of its picture's foot (point 30; P2-13; P2C-8)."""
    ids = looks(tab); sts = [standing(i, save) for i in ids]; where = {}; high = [None, 0, 0]; geo = {}; tail = [0]     # high: the rows' height asked, what each gap between rows gains (P2C-161 (d)), what the gap under the nameplate loses (P2C-147 (j))
    win = looks_in(S, box)

    def fill(lst):
        where.clear(); cw = lst.content.w; pad = w.ring_reach(S); top = pad
        gw = cw - (ring_side(S, lst.b.w - cw) if lst.b.w - cw > 0.01 else 0)      # the grid's width: the ring's room is kept at the track's side
        if name_in_list(S):                                     # P2C-28: the nameplate is the scroll's first line
            ph = _plate_h(S, cw); lst.add(name_plate(S, Box(0, 0, cw, ph), sel)); top = ph + S.gap - high[2]
        if picture_tiles(S):
            plan, pw, short = picture_plan(S, gw, win.h, len(ids), cap=high[0])       # by the window inside the line, whatever rest_foot() then takes
            if short: lst.add(el(Box(0, 0, cw, 1), 'two whole rows do not hold', note=short))
        else: plan, pw = looks_plan(S, gw, tab, save, high[0]), gw
        geo.update(top=top, h=plan.tile_h, gap=plan.gap, cols=plan.cols)
        for k, (cell, i, s) in enumerate(zip(plan.cells(Box(0, 0, pw, plan.height)), ids, sts)):
            cell = cell.move(0, (k // plan.cols) * high[1])
            where[i] = cell.move(0, top); pic = art_of(i)
            kw = {} if picture_tiles(S) else dict(name=N(i), lines=tile_lines(i, s))
            t = lst.add(plan.tile(cell.move(0, top), pic, selected=i == sel, focus=ring == 'look' and i == sel,
                                  locked=None if s[0] in ('worn', 'owned') else 'known', label=f'look {N(i).text}', **kw))
            if pic is None: lst.add(w.placeholder(S, t.pic if not picture_tiles(S) else cell.move(0, top).inset(S.pad_s / 2), 'ART', words=False))      # ART OWED: the default banner, the default card frame; the marked box alone
            if picture_tiles(S) and s[0] == 'worn': lst.add(w.tick_badge(S, cell.move(0, top)))
        lst.add(el(Box(0, top + plan.height + (plan.rows - 1) * high[1], cw, pad), 'ring room under the last row'))      # the last row's ring is not cut at the window's foot
        if tail[0]: lst.add(el(Box(0, top + plan.height + (plan.rows - 1) * high[1] + pad, cw, tail[0]), BARE, note=BARE_SAID + '. ' + END_SAID))
        lst.settle()                                        # stamp 23: the window fixes its foot from the rows as they stand (no sliver of a line of words); its height is read from lst.window from here on
        if st.get('scroll') == 'end': lst.offset = max(0, lst.height() - lst.b.h)      # given at the room's end stop: the library moves it to the window's (it stops a larger one)
        else:
            brought_top(S, lst, where[sel], ring == 'look', geo['h'] + geo['gap'])      # scrolled no further than brings the look in view with its ring's reach or its glow (BRING_SAID): the library's lst.place() since stamp 24; the window's top never through letters or between one label's lines, it may fall through a picture (P2C-193 (ac)); the foot takes its test there too
    # P2-52: the window is cut at its top and its foot only, so the list keeps no room at its sides for the focus
    # ring: the upright phone's grid is the page's width less the scroll bar's room. Over and under, the ring's
    # reach is kept free inside the window (pad).
    # P2-49, P2C-143 (s): the painted line of the panel round the looks, on `box.block`; the list stands inside it.
    lst = w.fitted(S, win, fill, name='looks')
    up = rest_foot(S, lst)                                 # P2C-147 (j): a row cut at the window's foot at rest shows a third or more, or nothing
    # The list's end is a place of rest and the window's top never cuts through letters there (P2C-186 (b)): the
    # content of every tab ends with a tail of bare ground under the last row wherever, without it, the end's cut
    # would run through letters; the least that sets the cut between two rows or out of every line of words, less
    # than one row's height (BARE_SAID). It shows at the end stop only.
    # Seen on round 3 (grid_scrolled): a top out of every line of words still showed the last points of a row of
    # pictures with the padlocks' feet. A picture or an icon cut by the end's top shows a third or more, or nothing
    # (_end_shows(), the Loadout's: PROPOSAL of the writer).
    end_clear = lambda l, more=0, level=None: top_clear(S, l, move=False, level=level, frame=None, lift=(lambda b: 0, more)) and not _end_shows(S, l, more)

    def ended(l, room):
        if not end_clear(l):
            t = next((d / 2 for d in range(1, int(geo['h'] * 2)) if end_clear(l, d / 2)), None)
            # Where the gap or less more sets the cut between two rows, the tail is that: no sliver of a row's foot
            # under the window's top (a tile's lines of words are one span in top_clear()).
            if t: t = next((d / 2 for d in range(int(t * 2), int(geo['h'] * 2)) if d / 2 <= t + S.gap + 0.01 and end_clear(l, d / 2, 'plate')), t)
            if t: tail[0] = t; l = w.fitted(S, room, fill, name='looks')
        return [el(box, 'looks frame', part=LOOKS_FRAME), l]
    if up:
        # P2C-161 (d): no bare band under the last whole row. In this order: (1) the rows 6% lower or less, where
        # that shows a third of the cut row and the words and the touch floor allow it (3); the gap under the
        # nameplate lower by two points or less, where that shows the third (P2C-147 (j): "the writer moves the
        # window's foot or a gap by the few points that takes"; the nameplate takes no tap); (2) the rows grow,
        # their height first and then their gaps up to twice the gap, until whole rows fill the window (the most
        # height that keeps the tab's columns: a higher wide tile has a wider picture and less room for its name;
        # a picture tile keeps the height its two rows gave it, P2C-45 (b)); the foot moves only where none of
        # these holds. No gap between two rows is made lower: it is the least gap between two touch rectangles
        # (rules.json gap_min, which is S.gap; MEASURED by the tool on round 2, upright phone at 125%: 7.5 pt,
        # asked >= 8).
        base = dict(geo); pad = w.ring_reach(S); down = lambda v: math.floor(v * 2 + 0.001) / 2
        h0, g0, top = base['h'], base['gap'], base['top']; pic = picture_tiles(S)
        rose = getattr(lst, 'label_rise', (0, 0))           # what the label rule took of the trial window (stamp 24, B)

        def plans(H):
            n = int((H - top + g0 + 0.01) // (h0 + g0)); tries = []
            if n >= 1:
                low = down((H - top - n * g0) / (n + 1 / 3))
                if h0 - 0.01 > low >= 0.94 * h0 - 0.01: tries.append((low, 0, 0))      # a picture tile: no higher than that (picture_plan's cap)
                if name_in_list(S): tries += [(None, 0, d / 2) for d in range(1, 5) if H - (top - d / 2) - n * (h0 + g0) >= h0 / 3 - 0.01]
                for more in range(0, int(g0 * 2) + 1):
                    hh = h0 if pic else down((H - top - pad - (n - 1) * (g0 + more / 2)) / n)
                    if hh < h0 - 0.01 or (n == 1 and more and not pic): break
                    if not pic or more: tries.append((None if pic else hh, more / 2, 0))
            return tries
        # The rows are counted for the trial window as it settled; where the label rule raised that foot (a name
        # of two lines shows whole or not at all), for the room itself too, so that whole rows fill the room and no
        # bare band stands under them (PROPOSAL of Project Planner, mail of Dec 2, 5:00 AM MT, for P2C-194: "the rows
        # in view share the window's height, so whole rows fill it and no bare band stands under them").
        for H in ((lst.window.h, win.h) if rose[0] else (lst.window.h,)):
            for hh, dg, lt in plans(H):
                high[:] = [hh, dg, lt]; cand = w.fitted(S, win, fill, name='looks')
                held = (0.94 * h0 - 0.01 <= geo['h'] <= hh + 0.01) if pic and hh else abs(geo['h'] - (hh or h0)) < 0.01
                if geo['cols'] == base['cols'] and held and not rest_foot(S, cand): return ended(cand, win)
        high[:] = [None, 0, 0]
        # The order with the window's own foot (THIRD_SAID): the sliver first, then the third in the room that
        # remains; the window is asked once more, two turns at most; then the sliver rule governs and a note says so.
        cut, l = win, lst
        for turn in (1, 2):
            cut = cut.top(l.window.h - up); l = w.fitted(S, cut, fill, name='looks'); up = rest_foot(S, l)
            if not up: break
        if up: l.add(el(Box(0, 0, l.content.w, 1), 'the third does not hold', note=THIRD_SAID))
        if rose[0]:                                         # the window that stands carries the trial's word (the same mail: "the window that stands carries `LABEL ROSE` from the trial (`lst.label_rise`)")
            l.add(el(Box(0, 0, l.content.w, 1), 'the label rule raised this foot',
                     note=f'{w.LABEL_ROSE} {rose[0]:g} BY {rose[1]}: read at the trial window in the whole room ({win.h:g}), where the foot would part one label between its lines; '
                          f'the window stands {win.h - cut.h:g} lower than that room and no row plan fills it'))
        return ended(l, cut)
    return ended(lst, win)


# ------------------------------------------------------------------ the head
def _title_at_100(S, title):
    """The size of the title's word as it is laid at Text size 100% on this shape (P2C-168 (b)): on its plate, or
    the library's plain title where the plate does not hold there."""
    S1 = shapes.at100(S)
    far = chrome.header(S1, title, coins=int(strings.placeholders()['price'].replace(',', '')), bar=False)
    fit = w.head_h(S1, _wallet_of(far).b.x - S1.gap - (far.row.x + S1.iconbox + S1.gap), title, form='plate', small=True, seal=False)
    return fit.size if fit.lines == 1 else next(e['size'] for e in far if e.get('name') == 'screen title')


def header(S, scr, coins):
    """The Outfitter's head (point 27; rule WL, M48; part2/SHARED.md S9; part2/menus_b.md, loadout 2). Returns the room under it.
    Back as the arrow box, the title on the painted riveted plate of its own (the
    library's small head plate, S.title_plate_s_h, with no seal: Round 6 UI74-3_m1), made as short as leaves the
    wallet's plate at its right. The plate's room is counted with the wallet at its longest value, so it never
    moves with the figure; it is centred on the page where the word keeps its size there, else it stands between
    Back and the wallet. Where the word does not hold one line on the plate (the upright phone at Text size 150%,
    where the wallet has grown) the plate is given up and the word stands alone, as the Loadout's (RULINGS-3 T1 (3)).
    One plate on the four shapes, with no seal and no laurels (P2C-45 (f))."""
    title = K('menu.outfitter.title')
    head = chrome.header(S, title, coins=coins, bar=False)
    far = chrome.header(S, title, coins=int(strings.placeholders()['price'].replace(',', '')), bar=False)
    left = head.row.x + S.iconbox + S.gap; right = _wallet_of(far).b.x - S.gap; cx = head.row.cx
    kw = dict(form='plate', small=True, seal=False)
    fit = w.head_h(S, right - left, title, **kw)
    if fit.lines > 1:                                                             # the word alone
        if S.text_scale > 1.001:
            # P2C-168 (b): "A head is never drawn larger at 125% or 150% than the same head is laid at 100% on that
            # shape." The library's plain title takes its size from its room, which is wider with no plate; the
            # word keeps the size it has on its plate at 100%.
            cap = _title_at_100(S, title)
            for e in head:
                if e.get('name') == 'screen title' and e.get('size', 0) > cap + 0.01:
                    b = Box(*e['box']); lh = r05(cap * 1.2 + 0.249); tw = math.ceil(measure.width(w.words(title).text, w.style_for('title'), cap)) + 2
                    e['size'] = cap; e['box'] = [r05(b.cx - tw / 2), r05(b.cy - lh / 2), tw, lh]
        return scr.add(head).body
    even = 2 * min(cx - left, right - cx)
    if even > 0 and (lambda f: f.lines == 1 and f.size == fit.size)(w.head_h(S, even, title, **kw)): left, right = cx - even / 2, cx + even / 2
    scr.add([e for e in head if e.get('name') != 'screen title'])                 # the library's Back and wallet; the title stands on its plate
    plate = scr.add(w.head(S, Box(left, max(S.page.y, head.row.cy - fit.h / 2), right - left, fit.h), title, name='screen title', **kw))
    top = max(head.body.y, plate.foot + S.gap)
    return Box(head.body.x, top, head.body.w, head.body.y1 - top)


# ------------------------------------------------------------------ the screen
def build(S, m):
    st = m['state']
    if st.get('device') and st['device'] != S.device: S = S.using(device=st['device'])
    try:
        return _build(S, m, True)
    except Low:                         # the preview is too low for the caps under its arrows: the legend names their keys
        return _build(S, m, False)


def _build(S, m, caps):
    st = m['state']; save = SAVE
    tab = st['tab']; sel = st['look']; s = standing(sel, save)
    ring = (st.get('ring') or 'look') if S.shows_focus else None   # with keys or a controller the ring is on the look in focus
    scr = Screen(S, f'{TITLE}, {m["id"]}', ID, ref=m.get('ref'))
    scr.add(w.backdrop(S))
    # P2C-143 (s), sheet item 103: the Outfitter is accepted as built to P2C-45 (a) to (g), and the iPad's arrows at
    # 36 pt drawn are accepted. They stand over the name plate there, clear of its second line, at every name (one
    # name of the 69 asks two lines: Black and white dye, quartered). No longer said as a PROPOSAL.

    # 1. The head: Back, the title on its plate, the wallet (point 27; rule WL, M48). The caps legend at the page's foot.
    body = header(S, scr, save['wallet'])
    body = scr.add(key_legend(S, body, turns=not caps)).rest
    rows = tab_rows(S)

    # 2. The rooms.
    if S.is_upright:
        # Upright phone, in the painted order (Round 6 UI74-3_m1): the preview, the tabs in two rows (M49, P2-23),
        # the looks, the foot bar at the page's foot. Only the looks scroll.
        bh = bar_h(S, body.w, save)
        foot, room = body.cut_bottom(bh + S.dock_pad, S.gap); foot = foot.top(bh)
        pv, room = room.cut_top(r05(max(S.outfitter_preview_h, preview_least(S, body.w, caps)) + 0.249), S.gap)
        tb, grid = room.cut_top(w.tabs_h(S, TABS, body.w, rows=rows), S.gap)
    else:
        # Sideways phone, iPad, computer (Round 5 UI39-4, -2, -1; no Round 6 painting of these shapes; P2-36): the
        # tabs in one row across the page (P2-23); the preview left, the looks right. The foot bar stands where
        # Round 5 paints EQUIP: under the looks on the sideways phone (UI39-4, the bottom right), under the preview
        # on the iPad and the computer (UI39-2, UI39-1); P2C-45 (d).
        tb, body = body.cut_top(w.tabs_h(S, TABS, body.w, rows=rows), S.gap)
        if picture_tiles(S):
            # P2C-45 (b): the preview's panel as wide as its figure asks at the panel's height and no wider; the
            # looks take the rest, and as much more as gives them whole columns of tiles at their least width.
            rest = body.w - S.pad - preview_asks(S, body.h); fw, fh = looks_out(S)        # the looks' window is inside the thin line
            rest = looks_need(S, rest - fw, body.h - S.gap - bar_h(S, rest, save) - fh) + fw
            left, grid = body.cut_left(body.w - S.pad - rest, S.pad)
        else:
            # The Loadout's panes; the looks' pane then takes from the preview what the thin line round the looks takes
            # of its width, so the window inside the line is as wide as it was accepted without the line (P2C-143 (s),
            # item 103) and the computer's nineteen armours still stand in view with no scroll (P2C-45 (c)).
            left, grid = body.across([Fr(PANES[0]), Fr(PANES[1])], S.pad); fw = looks_out(S)[0]
            left, grid = Box(left.x, left.y, left.w - fw, left.h), Box(grid.x - fw, grid.y, grid.w + fw, grid.h)
        if bar_under_looks(S):
            foot, grid = grid.cut_bottom(bar_h(S, grid.w, save), S.gap); pv = left
        else:
            foot, pv = left.cut_bottom(bar_h(S, left.w, save), S.gap)
    scr.add(w.tabs(S, tb, TABS, selected=tab, focus=tab if ring == 'tab' else None, rows=rows))
    scr.add(preview(S, pv, sel, caps))
    scr.add(foot_bar(S, foot, s, ring))
    scr.add(looks_list(S, grid, tab, sel, save, ring, st))
    return scr.layout()
