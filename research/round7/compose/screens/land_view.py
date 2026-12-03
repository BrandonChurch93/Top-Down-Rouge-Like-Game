"""The Land view and its Level Panel (list id `land_view`; SCREENS-menus.md lines 17, 18, 187 to 202, 480, 498, 559,
580; RULINGS-6 Part 3: WL, FX, M39 to M43; rows.md LR-U12 (d), LR-U16; RULINGS-G2 G2R-13 Part 1 with its lists,
G2R-13a, Part 2 (P2-3, P2-44, P2-46) and the blocks `land_view 1` to `land_view 6` of part2/menus_b.md).

The header plate with the land's name and the wallet; the land's route of ten level seals on its painting, one
dashed way through them, fog over the levels not yet open, the knight behind and above the seal of the level that
is open (P2C-169); the Level
Panel of the selected level: its head (small seal, LEVEL n, rule), its rows in a list that scrolls, and START (or
the lock line) fixed at its foot.

The route, its seals, the fog and the boss rows with their clocks are built here from library pieces (M39).
Every size is a role of table 7, a named value of the library, or a share of one of them. Search STAND-IN for
what waits on the kit or the painters; each note names its part (P2C-147 (p)). Since the kit switch (Dec 1, 2026,
11:51 AM MT) the route wears the redrawn pieces: `node.current`, `base.knight`, `bar.bestlord.track`, `icon.crown`
(take 1, P2C-130 (c)), `icon.land_badge.flame` and `.tower`, the cream `path.dash` (ahead: 0.94, P2C-145).
The Land view is a page: one block, no `over_field`, no `pin` (P2C-141 (e), P2C-151 (c)); nothing of it is drawn
outside the design box but its ground and its fog.
Run:  python3 make.py land_view --text-scale all
"""
import math
import os

import numpy as np
from PIL import Image

from dk import art, chrome, measure, shapes, strings, widgets as w
from dk import el as _el
from dk.box import Box, r05
from dk.chrome import Screen
from dk.el import F, K, N, LayoutError, _measure_style, caps, el, ellipse, group, icon_id, icon_w, nest, num, part, picture, rect, ring, style_for, text, width_of

ID = 'land_view'
TITLE = 'Land view and Level Panel'
SHEETS = ['UI71', 'UI36']        # Round 6 UI71-1 to UI71-4, which follow Round 5 UI36-1 to UI36-4

R6 = 'references/drafts/round-6/clean/Rouge lite Game - Round 6 '     # Round 6 pictures, named as the composed files of layouts/land_view/ name them
R5 = 'references/drafts/round-5/clean/Rouge lite Game - Round 5 '
FX = 'Layout fixture: values not modelled'     # RULINGS-6 rule FX

# ---------------------------------------------------------------- named values
# The library holds (early release of Part 2, Dec 1, 1:32 AM MT): S.node_seal (52, 56, 92, 128: a level seal,
# `land_view 3`), S.knight_land_h (68, 68, 100, 168: P2C-72 (f)), S.hero_start_w (308, 235, 311, 530: SHARED S1).
# Since the second stamp (Dec 1, 2:29 AM MT): S.level_panel_w (0, 277, 360, 633: the Level Panel's width beside the
# route; on the upright phone the panel is as wide as the page), read off the paintings named in
# out/land_view/look/DIFF.md.

# ---------------------------------------------------------------- shares (of a seal, of a role's size): no size typed
BADGE = 0.48             # `land_view 3`: a seal's badge is 0.48 of the seal across (painted about 25 pt on a 51 pt seal)
BADGE_TURN = -40         # its middle stands on the seal's rim, 40 degrees up from the right (read off UI71-3_m3: seals 5 and 8)
UNDER_AT = 0.76          # where w.node sets the middle of the mark under a digit, as a share of the seal (dk/widgets.py, node)
NUMBER_AT = 0.40         # where w.node sets the middle of a digit that has a mark under it, as a share of the seal (dk/widgets.py, node)
RING = (0.075, 0.055)    # PROPOSAL: the selected seal's ring stands 0.075 of the seal off its rim and is 0.055 of it wide (4 and 3 pt on 52)
DASH = (0.17, 0.077, 0.115)   # a dash of the way: long, wide, and the gap to the next, as shares of the seal (read off UI71-3_m1: about 9 by 4 pt, 6 apart)
WAY_KEEP = 0.06          # the way starts and ends this share of a seal off a seal's rim and off a badge
COIN = 1.25              # the reward's coin stack is 1.25 times the figure's size high (painted about 35 pt beside a 28 pt figure)
PHASES = (1 / 3, 2 / 3)  # LR41: phase marks at 1/3 and 2/3 of the lord's health
NOTCH = (0.25, 0.19)     # a phase notch: wide, and standing over the bar at top and foot, as shares of the bar's height (the kit's boss bar: 4 and 3 pt on 16)
BASE = 0.6               # P2C-143 (o): the knight's base is about 0.6 of the knight's width; it does not turn
BASE_STAND = 0.4         # PROPOSAL: the hooves stand this share of the base's height under its top edge, on the middle of its top face
                         # (MEASURED by me on `base.knight`, 123 by 45 px, Dec 1, 2026, between 1:02 and 1:13 PM MT: the top face ends 33 px down, its front edge under it)
FEET_AT = 0.44           # the knight's lowest hoof, as a share of his picture's width from its left (MEASURED by me on `art/cache/knight.webp`
                         # the same minute: 0.42 to 0.45 in the lowest rows); the base stands centred under it
WALLET_MOST = 999999     # P2C-159 (c): the header is laid for a wallet of six figures, not for the text file's longest `{gold}` (`9,999,999`)
CROWN_GROUND = 'seal'    # P2C-147 (i): the plate under the crown where the lord waits (see badge())
# M41, THIRD-LIST `land_view` 21: the found weapon's dark shape, painted on Keep seals 5 and 8 (a flame, three standing
# stones: MEASURED by me on the order's crop `icon.land_badge.webp`, Dec 1, 2026, between 1:02 and 1:13 PM MT). Whether one is painted per
# weapon is UNKNOWN (THIRD-LIST); a weapon not named here keeps its own icon darkened by code, a STAND-IN.
DARK_SHAPE = {'pyre_nova': 'icon.land_badge.flame', 'rune_stones': 'icon.land_badge.tower'}
FOG = '126,134,146'      # the fog's cool grey-blue (LR126: dense, low in colour), drawn by code until it is painted: STAND-IN (K): fog (art owed, not kit)
FOG_LIGHT = '172,180,192'
FOG_A = 0.86             # agreed with the World Map's writer: one fog on both screens; the ground shows faintly through
INK = '#21140a'          # the kit's dark ink on gold (the mark on a badge, the number of the open seal)
GOLD = '#f6c95a'         # the kit's plain gold (styles.json `gold_plain`): the selected ring; the ink of an icon the kit does not paint

# The knight's place and the route in tiers: P2C-169 (Dec 1, 2026, 2:55 PM MT; PROPOSAL of Project Planner). It
# replaces every earlier rule on his seat (the lead's mails of 1:43, 2:10 and 2:29 PM MT) and gives up the painted
# winding route and the painted place at seal 4's right (UI71-1, UI71-3): (j), carried to Brandon by the lead.
LAP = 0.25               # (b): the lower edge of his base lies this share of the seal's height under the seal's top, behind the seal
LAPS = {'ipad': 0.3}     # (b): a fifth to three tenths where a shape needs it, one value to a shape: a shape named here has its own.
                         # The iPad: at a quarter its three tiers of seals of 92 ask 590 pt of the lane's 579; at three tenths 576.5
                         # (MEASURED by me, Dec 1, 2026, 3:02 PM MT, no render)
TIERS = {'ipad': (4, 3, 3)}      # (e): the seals of each tier from the lowest up; a shape not named here has two tiers of five
TIERS_ELSE = (5, 5)
RISE = 0.08              # PROPOSAL (mine): (f) a seal stands up to this share of a seal over or under its tier's line; less where
                         # the lane is short or T2 asks it
WAVE = (0.0, 1.0, -0.6, 0.9, -0.3, 0.5, -1.0, 0.7, -0.8, 0.4)     # PROPOSAL (mine): how far of RISE each level's seal stands under (+) or over (-) its line
SHIFT_MOST = 0.25        # (d) T3: he stands left of his seal's middle line by no more than this share of the seal's width
PAINT_ROWS = 68          # his painted shape is read on a grid this many rows high, whatever his size (a row is under 1 pt on the phones)
# (h): how far a locked seal's fog patch reaches across, as a share of the least distance between two seals next to
# each other on the way. MEASURED by me (Dec 1, 2026, 3:02 PM MT, no render) on the route as it stood before P2C-169
# with Keep Level 4 open: how far the patch of seal 5 reached towards seal 4, as a share of their distance. So the
# open seal stands as clear of the next seal's fog as it did.
FOG_REACH = {'upright_phone': 1.16, 'sideways_phone': 0.96, 'ipad': 1.11, 'computer': 0.81}
FOG_FLAT = 1.55 / 2.3    # a patch is this share as high as wide (as it was: 1.55 and 2.3 seals)

# ---------------------------------------------------------------- what the plan says of each level shown
# event key (or None: LR129), then the bosses: clock, catalogue id, Dread (ENEMIES-bosses.md section 5).
# P2C-106 (a): a clock is two digits of minutes, a colon, two digits of seconds (`03:30`). P2C-106 (b): FEATURED
# EVENT names what happens in play (Systems section 9); a found weapon is told by its own row, on every level that
# holds one, so `menu.land.event_found` is drawn nowhere.
_K, _W = 'enemy_la1_', 'enemy_la2_'
LANDS = {
 'LA1': dict(found={5: 'pyre_nova', 8: 'rune_stones'}, lord_reward=400, rule=None, levels={
    1: ('new_foes', [('05:00', _K + 'giant_boar_raider', 0), ('10:00', _K + 'siege_breaker_ogre', 0)]),
    2: (None, [('05:00', _K + 'giant_gargoyle_hound', 0), ('10:00', _K + 'brigand_quarrelmaster', 0)]),
    3: (None, [('03:30', _K + 'siege_breaker_ogre', 0), ('07:00', _K + 'fox_plunder_rider', 0), ('10:00', _K + 'powder_badger', 0)]),
    4: ('ring_or_wall', [('03:30', _K + 'brigand_quarrelmaster', 0), ('07:00', _K + 'giant_battering_rammer', 0), ('10:00', _K + 'battlement_gargoyle', 0)]),
    5: ('crow_sweep', [('03:30', _K + 'powder_badger', 0), ('07:00', _K + 'battlement_gargoyle', 0), ('10:00', _K + 'siege_breaker_ogre', 1)]),
    6: ('gold_runner', [('03:30', _K + 'fox_plunder_rider', 0), ('07:00', _K + 'brigand_quarrelmaster', 1), ('10:00', _K + 'skull_banner_warchief', 0)]),
    7: ('ambush', [('03:30', _K + 'battlement_gargoyle', 1), ('07:00', _K + 'fox_plunder_rider', 1), ('10:00', _K + 'powder_badger', 1)]),
    8: ('stampede', [('03:30', _K + 'skull_banner_warchief', 0), ('07:00', _K + 'siege_breaker_ogre', 1), ('10:00', _K + 'brigand_quarrelmaster', 1)]),
    9: ('ring_or_wall', [('03:30', _K + 'powder_badger', 1), ('07:00', _K + 'battlement_gargoyle', 1), ('10:00', _K + 'skull_banner_warchief', 1)]),
    10: ('lord', [('05:00', _K + 'skull_banner_warchief', 1), ('10:00', _K + 'siege_breaker_ogre', 1), ('15:00', _K + 'castellan_vane', 0)])}),
 'LA2': dict(found={3: 'iron_snares'}, lord_reward=500, rule='menu.codex.rule_la2', levels={
    2: ('rule', [('05:00', _W + 'giant_briar_thrall', 0), ('10:00', _W + 'hollow_sentinel', 0)]),
    3: ('rule', [('03:30', _W + 'reliquary_hart', 0), ('07:00', _W + 'wolfmother_thane', 0), ('10:00', _W + 'rotcap_sporemother', 0)]),
    10: ('lord', [('05:00', _W + 'wolfmother_thane', 1), ('10:00', _W + 'hollow_sentinel', 1), ('15:00', _W + 'the_horned_warden', 0)])}),
}
FIRST_CLEAR = 200        # STATED SCREENS-menus.md line 480 (BALANCE.md `first_clear_bonus`); the lord's is per land, above

# The saves the list names (SCREENS-menus.md lines 456, 457, 463, 467). `open` is the level that is open and not won.
SAVES = {
 'A':       dict(land='LA1', wallet=1997, open=4, revealed=(), longest={}, best_lord=None),
 'A_left':  dict(land='LA1', wallet=2263, open=4, revealed=(), longest={4: '04:30'}, best_lord=None),
 'B':       dict(land='LA1', wallet=4825, open=10, revealed=('pyre_nova', 'rune_stones'), longest={}, best_lord=None),
 'B_weald': dict(land='LA2', wallet=10519, open=10, revealed=(), longest={10: '15:00'}, best_lord=0.34),
}


def moments():
    A = 'Save A: wallet 1,997, Keep Levels 1 to 3 cleared, Level 4 open'
    B = 'Save B: wallet 4,825, Keep Levels 1 to 9 cleared, Pyre Nova and Rune Stones revealed'
    Wd = 'Save B story, Blackwood Weald: wallet 10,519, Levels 1 to 9 cleared, two lord defeats'
    up = ['upright_phone']

    def mo(mid, entry, note, save, level, ref=None, shapes=None, text_scale=None, **st):
        m = {'id': mid, 'entry': entry, 'state': dict({'save': save, 'level': level}, **st), 'note': note}
        if text_scale: m['text_scale'] = text_scale       # the moment states its own Text size: built and drawn in that size's run only (`dk/README.md` section 3)
        if ref: m['ref'] = ref
        if shapes: m['shapes'] = shapes
        return m
    return [
        mo('level_open', 'UI71-1 to UI71-4, moment 1', f'{A}. Level 4 selected: Ring or wall, three bosses, LENGTH 10:00, +200, START',
           'A', 4, R6 + 'UI71-3_m1_c take 2 - Clean - 794x1741.webp'),
        mo('level_cleared', 'UI71-1 to UI71-4, moment 2', f'{A}. Level 3 selected: a tick and Cleared; no FEATURED EVENT (LR129); START',
           'A', 3, R6 + 'UI71-3_m2_c take 2 - Clean - 794x1741.webp'),
        mo('level_locked', 'UI71-1 to UI71-4, moment 3', f'{A}. Level 5 selected: the lock line in START\'s place (M40); the dark Pyre Nova mark; Crow Sweep',
           'A', 5, R6 + 'UI71-3_m3_c take 2 - Clean - 794x1741.webp'),
        mo('lord_level_best_bar', 'UI71-3 and UI71-4, moment 4; UI36-1 and UI36-2, moment 4',
           f'{Wd}. Level 10: Longest survived 15:00, Best lord fight 34% left in phase II, +500',
           'B_weald', 10, R6 + 'UI71-3_m4_c take 2 - Clean - 794x1741.webp'),
        mo('lord_level_no_bar', 'never drawn', f'{B}. Keep Level 10 before any attempt: The lord, no best-lord bar, +400', 'B', 10),
        mo('level_after_abandon', 'never drawn', 'Save A after Abandon: wallet 2,263. Level 4 with the line Longest survived 04:30', 'A_left', 4),
        mo('route_fog', 'UI71-1 to UI71-4, moment 1', f'{A}. The route: Levels 5 to 10 under fog, their lock seals clear above it; dark found-weapon badges on seals 5 and 8',
           'A', 4, R6 + 'UI71-1_m1 - Clean - 1672x941.webp'),
        mo('featured_event_others', 'never drawn', f'{Wd}. Level 2: Land rule: Briar Snags. {FX} (which Weald levels this save has cleared, and whether Iron Snares is revealed)',
           'B_weald', 2),
        mo('featured_event_others_new_foes', 'never drawn', f'{B}. Level 1: New foes', 'B', 1, shapes=up),
        mo('featured_event_others_found', 'never drawn', f'{Wd}. Level 3: Land rule: Briar Snags, with the found row over it '
           f'(A weapon can be found on this level; P2C-106 (b)). {FX} (as above)', 'B_weald', 3, shapes=up),
        mo('featured_event_others_stampede', 'never drawn', f'{B}. Level 8: Stampede lane; Found here: Rune Stones', 'B', 8, shapes=up),
        mo('featured_event_others_gold_runner', 'never drawn', f'{B}. Level 6: Gold runner', 'B', 6, shapes=up),
        mo('featured_event_others_ambush', 'never drawn', f'{B}. Level 7: Ambush', 'B', 7, shapes=up),
        mo('found_mark_revealed', 'never drawn', f'{B}. Seals 5 and 8 carry the weapons\' own icons (M41); Level 5 selected: Found here: Pyre Nova',
           'B', 5),
        mo('panel_scrolled', 'never drawn', f'{A}. Level 4 at Text size 125%, the panel scrolled to its last lines; START has not moved '
           '(M42). Drawn at 125%: at 100% the rows of Level 4 hold whole on the upright phone (P2C-72 (e)) and nothing scrolls',
           'A', 4, shapes=up, scroll='end', text_scale=1.25),
        mo('focus_seal', 'never drawn', f'{A}. A controller: the focus ring on the seal of Level 4', 'A', 4, focus='seal'),
        mo('focus_seal_start', 'never drawn', f'{A}. A controller: the focus ring on START', 'A', 4, shapes=['upright_phone', 'computer'], focus='start'),
    ]


# ================================================================ the page
def build(S, m):
    st = m['state']
    if st.get('focus'): S = S.using(device='pad')
    sv = SAVES[st['save']]; land = LANDS[sv['land']]; sel = st['level']
    scr = Screen(S, f'{TITLE}, {m["id"]}', ID, ref=m.get('ref'))
    P = plan(S, land_title(sv['land']), sv['wallet'])
    # The land's painting is the ground of the route, on every shape. STAND-IN (K): route ground (art owed, not kit):
    # an order to the painters, one clean route ground per land and shape.
    scr.add(w.backdrop(S, art=art.path(sv['land'], S=S, box=Box(0, 0, S.W, S.H))))
    seals = seal_boxes(S, P['seals'])
    scr.add(fog(S, P['fog'], seals, sv['open']))
    marks = {n: mark_of(land, sv, n) for n in range(1, len(seals) + 1)}
    badges = {i: badge_box(S, b, i + 1) for i, b in enumerate(seals) if marks[i + 1] and marks[i + 1][0] == 'badge'}
    scr.add(way(S, P['lane'], seals, sv['open'], badges))
    scr.add(marker(S, P['ground'], seals, sv['open'] - 1, badges))        # P2C-169 (c): after the ground, the fog and the way, before every seal
    for i, b in enumerate(seals):
        n = i + 1
        scr.add(seal(S, b, n, 'cleared' if n < sv['open'] else 'current' if n == sv['open'] else 'locked',
                     selected=n == sel, focus=st.get('focus') == 'seal' and n == sel, mark=marks[n]))
    scr.add(P['header'])
    level_panel(S, scr, P, land, sv, sel, st)
    proposals(S, scr)
    return scr.layout()


def knight_size(S):
    """The knight marker as drawn: `S.knight_land_h` high (60, 68 and 100 pt and 168 px: P2C-169 (g) for the upright
    phone, the library's since its twentieth stamp; P2C-72 (f), P2C-75); as wide as his picture then is.
    `S.knight_marker_h` is the World map's."""
    h = S.knight_land_h; pw, ph = art.info('knight')['size']
    return r05(h * pw / ph), h


def ring_reach(s):
    """How far the selected seal's gold ring reaches past the seal's box (RING: 7 pt on 52)."""
    return r05(s * RING[0]) + r05(s * RING[1])


def lap(S):
    """P2C-169 (b): how far under his seal's top the lower edge of his base lies, as a share of the seal."""
    return LAPS.get(S.name, LAP)


def tiers_of(S):
    return TIERS.get(S.name, TIERS_ELSE)


def panel_w(S):
    return S.page.w if S.is_upright else S.level_panel_w


def land_title(land):
    """The land's name in gold capitals (Part 1 point 23; painted so on UI71): the World map's own key, so both
    screens show the same words (GAME-PLAN-text.md, `menu.map.land_name` = `{land_caps}`)."""
    return K('menu.map.land_name', land_caps=caps(N(land)))


def header(S, title, coins):
    """The header (Part 1 points 23 to 26; P2-44; P2C-72 (d) and (g); P2C-159 (c), (f)): one form whatever the
    wallet up to six figures, the land's own form by its name. The library lays the wallet's room for `999,999`
    (`coins_most=WALLET_MOST`), and the seal beside the word gives way before the title takes a row of its own
    (`drop_seal`), so within one land `.body` is the same whatever the wallet holds up to six figures and no seal
    of the route moves; a wallet of seven figures takes the header's second row where the name then does not hold
    (nothing is cut), and a long name (`BORDERLAND KEEP`, `BLACKWOOD WEALD`) takes it at a Text size where a
    short one does not. On the upright phone its seal rises
    over the plate inside the design box (P2C-141 (e): a layout draws nothing outside its design box but its ground;
    this ends the lap of P2-44, `store 2`, on this screen, and with it the question how the seal reads under the
    Dynamic Island). On the sideways phone and the computer it stands over the route only (point 26)."""
    pg = S.page
    within = None if (S.is_upright or S.name == 'ipad') else Box(pg.x, pg.y, pg.w - S.level_panel_w - S.pad, pg.h)
    return chrome.header(S, title, coins=coins, within=within, coins_most=WALLET_MOST, drop_seal=True)


def _wide_lane(S):
    """The route's lane on the three wide shapes: under the header, left of the panel."""
    body = header(S, land_title('LA1'), 0).body
    return Box(body.x, body.y, body.w - S.level_panel_w - S.pad, body.h) if S.name == 'ipad' else body


_SEAL = {}


def seal_w(S):
    """A level seal's width on this shape and Text size: S.node_seal (`land_view 3`); where the lane under the header
    does not hold the tiers at that size (P2C-169 (e): each tier leaves the knight's height free over its seals),
    the seal gives way to its floor, S.seal (RULINGS-3 F 12; LR312). One size per shape and Text size, whatever the
    land and the wallet."""
    k = (S.name, S.text_scale)
    if k not in _SEAL:
        _SEAL[k] = S.node_seal
        if not S.is_upright:
            lane = _wide_lane(S); foot = max(0, lane.y1 - (S.box.y1 - ring_reach(S.node_seal)))      # a selected ring stays inside the design box
            if lane.h - foot < route_need(S, S.node_seal, 0): _SEAL[k] = S.seal
    return _SEAL[k]


def plan(S, title, coins):
    """Where the header, the route and the Level Panel stand on this shape (G2R-13 points 23 to 26; DIFF.md lines 8
    and 13 to 16; P2C-169). `lane` is the route's part of the page, `seals` the room the tiers are laid in, `ground`
    where the knight may stand (T1), `panel` the most the Level Panel may take (its top edge; its head's seal laps
    over it)."""
    s = seal_w(S); pg = S.page
    over = w.head_h(S, panel_w(S) - 2 * S.panel_in, K('menu.land.level', level=10), small=True).over     # the panel head's seal over its top edge
    if S.is_upright:
        # P2C-141 (e): the header's seal stands inside the design box; the plate starts under the seal's rise.
        # The lane is as high as the tiers ask with their rise and fall, and no higher: the Level Panel has the rest.
        head = header(S, title, coins); body = head.body
        need = route_need(S, s, r05(s * RISE))
        lane = body.top(r05(need + S.pad_s / 2 + over + 0.249))        # fixed: a seal keeps its place whatever level is picked (`land_view 5`)
        return dict(header=head, lane=lane, seals=Box(lane.x, lane.y, lane.w, need), ground=Box(lane.x, lane.y, lane.w, lane.h - over),
                    panel=Box(body.x, lane.y1, body.w, body.y1 - lane.y1), fog=S.screen)
    pw = S.level_panel_w
    if S.name == 'ipad':
        # painted (UI71-2): the header across the page, the panel at the right from under it to the page's foot
        head = header(S, title, coins); lane = _wide_lane(S)
        panel = Box(pg.x1 - pw, r05(lane.y + over + 0.249), pw, 0)
    else:
        # painted (UI71-4, UI71-1) and point 26: the panel takes the page's whole height; the header stands over the route only
        head = header(S, title, coins); lane = _wide_lane(S)
        panel = Box(pg.x1 - pw, r05(pg.y + over + 0.249), pw, 0)
    panel = Box(panel.x, panel.y, pw, pg.y1 - panel.y)
    sink = max(0, lane.y1 - (S.box.y1 - ring_reach(s)))        # a selected ring on a lowest seal stays inside the design box (P2C-161 (a))
    return dict(header=head, lane=lane, seals=Box(lane.x, lane.y, lane.w, lane.h - sink), ground=lane, panel=panel, fog=S.screen)


# ================================================================ the route
def tier_h(S, s, amp):
    """What one tier takes down the lane: the knight's height over his seal's top (P2C-169 (b), (e)), the seal, and
    the tier's rise and fall (amp over and under its line)."""
    return r05(_knight(S)[3] - lap(S) * s + 0.249) + s + 2 * amp


def route_need(S, s, amp):
    """The least height of the route's room: its tiers, and between two tiers the selected ring of the upper seals
    and 1 pt (T2), so that a knight's head never stands under the seal over him."""
    n = len(tiers_of(S))
    return n * tier_h(S, s, amp) + (n - 1) * (ring_reach(s) + 1)


_ROUTE = {}


def seal_boxes(S, room):
    """The ten seals' boxes in the route's room, in tiers (P2C-169 (e), (f)): the lowest tier from left to right,
    the next back from right to left, a third again from left to right; the way goes up at a tier's end. Each tier
    is spread as wide as its two end seats allow under T1: the knight's cape at the left end and his lance at the
    right end stay inside the room. Down the room: each tier takes tier_h; what the room has more is shared evenly
    over the tiers, between them and under them. A seal stands WAVE of the rise over or under its tier's line; the
    rise is RISE of a seal, less where the room is short, and less again until every level passes T1 and T2 with a
    badge on every other seal (so the route is the same on every land). Stops when the room does not hold the
    tiers, when two seals stand under S.gap apart (LR-U16), or when a level fails T1 or T2 with no rise at all."""
    key = (S.name, S.text_scale, tuple(room), knight_size(S), lap(S))
    if key in _ROUTE: return _ROUTE[key]
    s = seal_w(S); reach = ring_reach(s); pts, L, R, U = _knight(S); tiers = tiers_of(S); n = len(tiers)
    if route_need(S, s, 0) > room.h + 0.01:
        raise LayoutError(f'the route\'s room on {S.name} at Text size {S.text_scale:g} is {room.h:g} high; its {n} tiers ask {route_need(S, s, 0):g} (P2C-169 (e))')
    # A seal begins on a whole point across: the kit's wax seals are a hair narrower than high and a picture is
    # drawn from whole point to whole point.
    x0 = math.ceil(room.x + L - s / 2); x1 = math.floor(room.x1 - R - s / 2)
    amp = r05(s * RISE)
    while True:
        amp = max(0, min(amp, math.floor((room.h - route_need(S, s, 0)) / (2 * n) * 2) / 2))
        pad = (room.h - route_need(S, s, amp)) / (n + 1)
        out = []; y = room.y1 - pad
        for t, cnt in enumerate(tiers):
            line = y - amp - s
            for j in range(cnt):
                f = j / (cnt - 1) if cnt > 1 else 0.5
                if t % 2: f = 1 - f
                out.append(Box(float(round(x0 + f * (x1 - x0))), r05(line + WAVE[len(out) % len(WAVE)] * amp), s, s))
            y -= tier_h(S, s, amp) + reach + 1 + pad
        for i, a in enumerate(out):
            for j in range(i + 1, len(out)):
                g = max(abs(a.cx - out[j].cx), abs(a.cy - out[j].cy)) - s
                if g < S.gap - 0.51:
                    raise LayoutError(f'seals {i + 1} and {j + 1} stand {g:g} pt apart on {S.name}; LR-U16 asks {S.gap:g}: the route needs more room')
        every = {i: badge_box(S, b, i + 1) for i, b in enumerate(out)}
        bad = []
        for at in range(len(out)):
            t = tests(S, room, out, at, every, 0)
            if t['t1'] < 0 or t['t2'] < 1: bad.append((at + 1, t['t1'], t['t2']))
        if not bad: break
        if amp <= 0:
            raise LayoutError(f'the knight fails T1 or T2 on {S.name} at Text size {S.text_scale:g} with no rise at all (level, T1, T2): {bad} (P2C-169 (d))')
        amp -= 0.5
    _ROUTE[key] = out
    return out


def mark_of(land, sv, n):
    """What a seal carries beside its number: ('badge', icon, weapon, dark) at its upper right, or ('flag',) under the
    number. P2-46 (`land_view 6`, pick (c)): seal 10 carries a plain crown badge while it is locked and the lord's
    flag under its number once it is open. M41: a found-weapon level carries the weapon as a dark shape, then as its
    own icon."""
    if n == 10: return ('badge', 'crown', None, False) if n > sv['open'] else ('flag',)
    wp = land['found'].get(n)
    if wp: return ('badge', None, wp, wp not in sv['revealed'])
    return None


def badge(S, box, icon=None, weapon=None, dark=False, name='badge'):
    """The small round plate of a seal's badge with its mark: the lord's crown, or a found weapon (its dark shape
    until the weapon is revealed, M41; then its own picture on the kit's gold plate).
    The crown (P2-46, `icon.crown`, take 1 until the lead picks: P2C-130 (c)) is painted gold, and on the gold
    `node.badge` it stands at 1.04 to 1 (MEASURED by me on the two files, Dec 1, 2026, between 1:02 and 1:07 PM MT), so it is laid on
    the kit's red wax `seal` (5 to 1 on the kit's red wax: the same measure): P2C-147 (i). PROPOSAL: the order's
    crop paints the crown on a dark red disc with a gold rim, which the kit does not hold.
    The dark shape: the kit's own disc with its shape, where one is painted (DARK_SHAPE)."""
    if icon == 'crown':
        return part(box, CROWN_GROUND, name=name, icon=icon_id(icon), icon_h=r05(box.h * 0.5),
                    note='STAND-IN (K): icon.crown, its ground: painted on a dark red disc with a gold rim, not in the kit; the wax `seal` stands in (P2C-147 (i))')
    if icon:
        return part(box, 'node.badge', name=name, icon=icon_id(icon), icon_h=r05(box.h * 0.6), icon_color=INK)
    if dark and weapon in DARK_SHAPE:
        return el(box.centre(icon_w(DARK_SHAPE[weapon], box.h), box.h), name, icon=DARK_SHAPE[weapon], icon_h=box.h)
    pic = picture(box.centre(r05(box.w * 0.72), r05(box.h * 0.72)), art.path(weapon), fit='contain', darken=0.92 if dark else None,
                  name=f'{"dark shape of the found weapon" if dark else "found weapon"} ({weapon})',
                  note='STAND-IN (K): icon.land_badge, the dark shape of this weapon (a flat shape on a pale gold disc); until it is painted, its icon darkened by code' if dark else None)
    return part(box, 'node.badge', name=name, children=[pic])


def badge_box(S, box, n=None):
    """Where a seal's badge stands: BADGE of the seal across, its middle on the seal's rim at the upper right. Where
    the level's number is wide (`10`) the badge moves out along that line, by half points, until it stands clear of
    the digits (it lay over the `0` in the picture of Dec 1, 3:00 AM MT); never further than its own half width."""
    nb = r05(box.w * BADGE); a = math.radians(BADGE_TURN); r = box.w / 2
    if n is not None:
        nl = S.type_size('number_l'); half = measure.width(str(n), _measure_style(w.style_for('number')), nl) / 2
        top = box.y + box.w * NUMBER_AT - nl * shapes.CAP_H / 2
        ink = Box(box.cx - half, top, 2 * half, nl * shapes.CAP_H)        # the digits' capitals, where w.node sets them
        while r < box.w / 2 + nb / 2 and _off(ink, box.cx + r * math.cos(a), box.cy + r * math.sin(a), nb / 2) < -0.25: r += 0.5
    return Box(r05(box.cx + r * math.cos(a) - nb / 2), r05(box.cy + r * math.sin(a) - nb / 2), nb, nb)


def open_face(S, box):
    """The box the open level's seal is drawn in (the lead's mail of Dec 1, 2026, 4:34 PM MT; LR312: a tapped seal
    is 52 pt across at the least). The kit's `node.current` is narrower than it is high (176 by 183 px) and is drawn
    whole in its box, so in a box of 52 it is 50 across. Its box grows about its own middle, a whole point at a
    time (so each side moves by half points), until the drawn piece is `S.seal` across or more: 55 where the seals
    are 52, and no change where they are 56 or more. The route keeps the seal's own box: the knight's seat, the
    way, the fog, the badge and the selected ring do not move."""
    pw, ph = w.part_size('node.current', h=1830.0)
    side = box.w
    while side * pw / ph < S.seal - 0.005 and side + 1 <= max(S.node_max, S.node_seal): side += 1
    d = (side - box.w) / 2
    return box if d <= 0 else Box(box.x - d, box.y - d, side, side)


def seal(S, box, n, state, *, selected=False, focus=False, mark=None):
    """One level seal (a tapped round control, LR-U16): the library's w.node (P2-46, `land_view 3`): the seal, the
    level's number in `number_l` (cream on all four states since the eighteenth stamp), under it a gold tick when
    cleared, a gold padlock when locked, the lord's flag on an open seal 10. Added here: the badge astride the rim and the gold ring when selected."""
    s = box.w; under = {'cleared': 'tick', 'locked': 'padlock'}.get(state)
    flag = bool(mark) and mark[0] == 'flag' and not under
    face = open_face(S, box) if state == 'current' else box        # the badge keeps the seal's own box
    e = w.node(S, face, state, F(str(n), 'level number'), focus=focus, under=under or ('crown' if flag else None), name=f'seal {n}')
    if flag:
        for k in e.get('children', []):
            if k.get('icon'): k['note'] = 'STAND-IN (K): node.lord, the lord\'s flag under the number once the level is open (P2-46); it is not loaded, `icon.crown` stands in'
    kids = []
    if mark and mark[0] == 'badge':
        kids.append(badge(S, badge_box(S, box, n), mark[1], mark[2], mark[3], name=f'seal {n} badge'))
    if kids: nest(e, kids)
    if not selected: return [e]
    # the ring keeps the seal's own box: round an open seal of 55 it stands 2.5 pt off the box, not 4, and no nearer to any neighbour
    return [ring(box.outset(r05(s * RING[0])), GOLD, r05(s * RING[1]), name=f'selected ring (seal {n})', effect='glow_gold_soft'), e]


def _off(box, cx, cy, r):
    """How far a box stands from a round thing (under 0: on it)."""
    px = min(max(cx, box.x), box.x1); py = min(max(cy, box.y), box.y1)
    return math.hypot(px - cx, py - cy) - r


_PAINT = {}
_KNIGHT = {}


def _paint(kw, kh):
    """Points of the knight's painted shape in his picture's box of kw by kh: where his picture is more than half
    opaque, the rim of that shape and every third point inside it, on a grid PAINT_ROWS high."""
    if (kw, kh) not in _PAINT:
        ny = PAINT_ROWS; nx = int(round(ny * kw / kh))
        a = np.array(Image.open(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), art.path('knight'))).convert('RGBA').resize((nx, ny), Image.BILINEAR))[:, :, 3] >= 128
        pad = np.pad(a, 1); inner = pad[1:-1, 1:-1] & pad[:-2, 1:-1] & pad[2:, 1:-1] & pad[1:-1, :-2] & pad[1:-1, 2:]
        grid = np.zeros_like(a); grid[::3, ::3] = True
        ys, xs = np.where((a & ~inner) | (a & grid))
        _PAINT[(kw, kh)] = np.stack([(xs + 0.5) * kw / nx, (ys + 0.5) * kh / ny], 1)
    return _PAINT[(kw, kh)]


def _oval(bb):
    """Points of an oval that fills a box (the kit's `base.knight`: its corners are clear): its middle, 48 points of
    its rim and 48 half way in."""
    return np.array([(bb.cx, bb.cy)] + [(bb.cx + f * bb.w / 2 * math.cos(k * math.pi / 24), bb.cy + f * bb.h / 2 * math.sin(k * math.pi / 24))
                                        for f in (1.0, 0.5) for k in range(48)])


def _to_disc(P, cx, cy, r):
    """How far each set of points stands from a round thing (under 0: on it)."""
    return np.sqrt(((P - np.array((cx, cy))) ** 2).sum(2)).min(1) - r


def stand(S, cx, y1):
    """The knight's base and his picture's box when the middle of his base stands at cx and its lower edge at y1
    (P2C-143 (o), sheet item 70; the kit's `base.knight`, T9 of the third list, LR491 (j)): the base is BASE of the
    knight's width across and as high as the piece's own shape gives; his lowest hoof stands on the middle of its
    top face, BASE_STAND of its height under its top edge. The base does not turn."""
    kw, kh = knight_size(S); bw = r05(kw * BASE); bh = r05(w.part_size('base.knight', w=bw)[1])
    bb = Box(r05(cx - bw / 2), r05(y1 - bh), bw, bh)
    return bb, Box(r05(bb.cx - kw * FEET_AT), r05(bb.y + bh * BASE_STAND - kh), kw, kh)


def _shape(S, cx, y1):
    """The points of his paint and of his base (an oval) where he stands, and half a row of his grid (what a point
    may understate)."""
    kw, kh = knight_size(S); bb, sp = stand(S, cx, y1)
    return bb, sp, np.concatenate([_paint(kw, kh) + np.array((sp.x, sp.y)), _oval(bb)]), kh / PAINT_ROWS / 2


def _knight(S):
    """His reach by his painted shape and his base: (points, left of his base's middle, right of it, over his
    base's lower edge), half a row of his grid added."""
    k = knight_size(S)
    if k not in _KNIGHT:
        bb, sp, pts, half = _shape(S, 0, 0)
        _KNIGHT[k] = (pts, bb.cx - float(pts[:, 0].min()) + half, float(pts[:, 0].max()) - bb.cx + half, bb.y1 - float(pts[:, 1].min()) + half)
    return _KNIGHT[k]


def tests(S, ground, seals, at, badges, shift):
    """P2C-169 (d), by his painted shape and his base, where he stands behind and above seal `at`, `shift` left of
    its middle line. t1: how far his paint and base stay inside the ground (under 0: outside). t2: how far the
    nearest other seal with its selected ring, or other seal's badge, stands from them (under 1: a MISS). t3: how
    far his own seal's badge stands from them (None: his seal bears none)."""
    b = seals[at]; s = b.w; reach = ring_reach(s)
    bb, sp, pts, half = _shape(S, b.cx - shift, b.y + lap(S) * s); P = pts[None, :, :]
    t1 = min(float(pts[:, 0].min()) - ground.x, ground.x1 - float(pts[:, 0].max()), float(pts[:, 1].min()) - ground.y, ground.y1 - float(pts[:, 1].max())) - half
    t2 = min([float(_to_disc(P, o.cx, o.cy, o.w / 2 + reach)[0]) for i, o in enumerate(seals) if i != at]
             + [float(_to_disc(P, q.cx, q.cy, q.w / 2)[0]) for i, q in badges.items() if i != at]) - half
    t3 = float(_to_disc(P, badges[at].cx, badges[at].cy, badges[at].w / 2)[0]) - half if at in badges else None
    return dict(base=bb, box=sp, shift=shift, t1=round(t1, 1) + 0.0, t2=round(t2, 1) + 0.0, t3=None if t3 is None else round(t3, 1) + 0.0)


def seat(S, ground, seals, at, badges):
    """The knight's place at the level that is open (P2C-169 (b), (d)): behind and above his own seal, the middle
    of his base on the seal's middle line, the base's lower edge LAP of the seal under the seal's top.
    T3: where his own seal bears a badge he stands left by as little as keeps his paint and base 1 pt clear of it,
    by no more than SHIFT_MOST of the seal; where that does not clear it he stands SHIFT_MOST left and the badge
    laps him. T1 wins over T3 (ruled); so does T2 (PROPOSAL, mine: a level that fails T2 is a MISS, a lapped
    badge is not): he stands left only as far as T1 and T2 hold.
    A level that fails T1 or T2 stops the layout."""
    b = seals[at]; s = b.w
    t = tests(S, ground, seals, at, badges, 0)
    if t['t1'] < 0 or t['t2'] < 1:
        raise LayoutError(f'the knight at seal {at + 1} on {S.name} at Text size {S.text_scale:g} fails T1 ({t["t1"]:g}) or T2 ({t["t2"]:g}): P2C-169 (d)')
    if at in badges and t['t3'] < 1:
        most = math.floor(s * SHIFT_MOST * 2) / 2; best = t; d = 0.5
        while d <= most + 0.01:
            c = tests(S, ground, seals, at, badges, d)
            if c['t1'] < 0 or c['t2'] < 1: break
            best = c
            if c['t3'] >= 1: break
            d += 0.5
        t = best
    return t


# P2C-170 (b) (2): a small piece marked `bleed` in a layout of blocks goes with its block, and the file says so.
GROUND_NOTE = ('Ground of the lane, marked `bleed` (P2C-161 (b), P2C-169 (c) and (i), P2C-170 (e)): drawn under every seal, '
               'takes no tap. The Land view is a page of one block: in a window this piece goes with its block (P2C-170 (b) (2))')


def marker(S, ground, seals, at, badges):
    """The knight marker (`you are here`) behind and above the seal of the level that is open, on his base
    (P2C-143 (o); P2C-169 (b), (c)): the base first, the knight over it; both are drawn after the ground, the fog
    and the way and before every seal, so his own seal covers the foot of his base and he covers no part of any
    seal. Not a control (LR-U16); he takes no tap. `bleed`: under P2C-169 (c) and (i) the two are ground of the
    lane (drawn under every control), which is what `bleed` marks (P2C-161 (b))."""
    t = seat(S, ground, seals, at, badges)
    return [part(t['base'], 'base.knight', name='knight base', bleed=True, note=GROUND_NOTE),
            picture(t['box'], art.path('knight'), fit='contain', name='knight marker (crimson rider on bay horse, UI12-2)', bleed=True,
                    note=GROUND_NOTE)]


def _curve(seals, steps=60):
    """One smooth curve through the ten seal centres in order (a Catmull-Rom curve), as points (x, y, link): link i is
    the way from seal i + 1 to seal i + 2. It goes up at a tier's end (P2C-169 (e))."""
    P = [(b.cx, b.cy) for b in seals]; link = list(range(len(P)))
    out = []
    for k in range(len(P) - 1):
        p0, p1, p2, p3 = P[max(0, k - 1)], P[k], P[k + 1], P[min(len(P) - 1, k + 2)]
        for j in range(steps):
            t = j / steps
            out.append(tuple(0.5 * (2 * p1[a] + (p2[a] - p0[a]) * t + (2 * p0[a] - 5 * p1[a] + 4 * p2[a] - p3[a]) * t * t
                                    + (3 * p1[a] - p0[a] - 3 * p2[a] + p3[a]) * t ** 3) for a in (0, 1)) + (link[k],))
    out.append(P[-1] + (link[-2],))
    return out


def way(S, lane, seals, open_level, badges):
    """The dashed way through the seals: the kit's `path.dash` (cream since the kit switch) where the knight has
    ridden, its state `ahead` before him: the same dash through the brightness 0.94 of styles.json, a cool grey
    (P2C-145, which withdraws P2C-67 (c)'s 1.23; P2C-47 point 2). Dashes lie along the curve, evenly between two
    seals, none under a seal or a badge."""
    s = seals[0].w; dw, dh, gap = (r05(s * v) for v in DASH); keep = s * WAY_KEEP
    pts = _curve(seals); kids = []
    rounds = [(o.cx, o.cy, o.w / 2 + keep) for o in seals] + [(q.cx, q.cy, q.w / 2 + keep) for q in badges.values()]
    hit = lambda x, y: any(math.hypot(x - cx, y - cy) < r for cx, cy, r in rounds)
    for i in range(len(seals) - 1):
        seg = [(x, y) for x, y, ln in pts if ln == i] + [(seals[i + 1].cx, seals[i + 1].cy)]
        a, b = seals[i], seals[i + 1]; ra = a.w / 2 + keep
        free = [k for k, (x, y) in enumerate(seg) if math.hypot(x - a.cx, y - a.cy) >= ra and math.hypot(x - b.cx, y - b.cy) >= ra]
        if not free: continue
        seg = seg[free[0]:free[-1] + 1]
        at = [0.0]
        for (x0, y0), (x1, y1) in zip(seg, seg[1:]): at.append(at[-1] + math.hypot(x1 - x0, y1 - y0))
        cnt = int((at[-1] + gap) // (dw + gap))
        if cnt < 1: continue
        pitch = at[-1] / cnt; state = 'travelled' if i + 2 <= open_level else 'ahead'

        def point(d):
            k = max(1, min(len(at) - 1, next((q for q in range(len(at)) if at[q] >= d), len(at) - 1)))
            f = (d - at[k - 1]) / ((at[k] - at[k - 1]) or 1)
            return seg[k - 1][0] + (seg[k][0] - seg[k - 1][0]) * f, seg[k - 1][1] + (seg[k][1] - seg[k - 1][1]) * f

        for d in range(cnt):
            mid = pitch * (d + 0.5); (x, y), (xa, ya), (xb, yb) = point(mid), point(max(0, mid - dw / 2)), point(min(at[-1], mid + dw / 2))
            if hit(x, y) or hit(xa, ya) or hit(xb, yb): continue
            box = Box(r05(x - dw / 2), r05(y - dh / 2), dw, dh); turn = round(math.degrees(math.atan2(yb - ya, xb - xa)), 1)
            kids.append(part(box, 'path.dash', state=state, rotate=turn, name=f'way {i + 1} to {i + 2}' + ('' if state == 'travelled' else ' (ahead)')))
    return group(lane, kids, 'route dashes', bleed=True, note=GROUND_NOTE)


def fog(S, region, seals, open_level):
    """Fog over the ground of the levels not yet open (SCREENS-menus.md line 480, LR126; P2C-169 (h)): a soft patch
    at each locked seal, and a band over the tiers that lie wholly locked. The seals stand clear above it, and so
    does the knight (he is drawn after it).
    The patches are sized to the route's distances (FOG_REACH, FOG_FLAT), so that the open seal stands as clear of
    the next seal's patch as it did before the tiers.
    STAND-IN (K): fog (art owed, not kit): drawn by code until the fog layer is painted (the same order as the
    World Map's)."""
    locked = seals[open_level:]
    if not locked: return None
    side = seals[0].w; soft = side * 1.2
    kids = []
    # the band: over the tiers above the one the open level stands in, down to the head of that tier's knights
    ends = [sum(tiers_of(S)[:k + 1]) for k in range(len(tiers_of(S)))]; tier = next(k for k, e in enumerate(ends) if open_level <= e)
    if tier < len(ends) - 1:
        edge = min(b.y for b in seals[ends[tier] - tiers_of(S)[tier]:ends[tier]]) + lap(S) * side - _knight(S)[3]
        if edge > region.y:
            hh = edge - region.y; a = max(0, min(100, round(100 * (1 - soft / hh)))) if hh > 0 else 0
            kids.append(rect(Box(region.x, region.y, region.w, hh), f'linear-gradient(180deg, rgba({FOG},{FOG_A}) 0%, rgba({FOG},{FOG_A}) {a}%, rgba({FOG},0) 100%)',
                             name='fog band'))
    near = min(math.hypot(a.cx - b.cx, a.cy - b.cy) for a, b in zip(seals, seals[1:]))
    rx = near * FOG_REACH[S.name]; ry = rx * FOG_FLAT
    for i, b in enumerate(locked):
        kids.append(ellipse(Box(b.cx - rx, b.cy - ry, 2 * rx, 2 * ry),
                            f'radial-gradient(closest-side, rgba({FOG},{FOG_A}) 0%, rgba({FOG},{FOG_A - 0.04:.2f}) 52%, rgba({FOG},0) 100%)',
                            name=f'fog patch (seal {open_level + i + 1})'))
    for i, b in enumerate(locked):                                      # lighter drifts, so the fog reads as cloud and not as a flat fill
        dx = side * (0.9 if i % 2 else -1.0); dy = side * (-0.55 if i % 3 else 0.35)
        kids.append(ellipse(Box(b.cx + dx - side * 1.5, b.cy + dy - side * 0.36, side * 3.0, side * 0.72),
                            f'radial-gradient(closest-side, rgba({FOG_LIGHT},.42) 0%, rgba({FOG_LIGHT},.16) 60%, rgba({FOG_LIGHT},0) 100%)',
                            name=f'fog drift {i + 1}'))
    return group(region, kids, 'fog layer (white on black)', bleed=True, clip=True,
                 note='STAND-IN (K): fog (art owed, not kit): painters, one fog layer per land, a white on black mask; dense cool grey-blue as UI12-1 (LR126). Drawn by code here. ' + GROUND_NOTE)


# ================================================================ the Level Panel
def _n(S, key, role, width, tone=None):
    """The lines a key takes at its longest value in this width, at this Text size (the lint's `--longest`)."""
    return max(1, measure.lines(strings.longest(key), _measure_style(style_for(role, 'dark', tone)), S.drawn(role), width))


def _lw(S, key, role, tone=None):
    """The width of a key at its longest value on one line, at this Text size."""
    return math.ceil(measure.width(strings.longest(key), _measure_style(style_for(role, 'dark', tone)), S.drawn(role))) + 2


def _line(S, words_, key, role, cw, *, tone=None, pitch=1.2, name=None, own=None):
    """One line of words across the panel, centred; as many lines as its longest value asks at this Text size. Where
    that is more than one line the words stand at the top of their room, so a value on fewer lines stands under what
    is over it and the spare lies under it (round 3 read, Dec 2: `Land rule: Briar Snags` stood in the middle of a
    room of two lines, a hole under FEATURED EVENT). own: the ruling that sizes the box to its own words (P2C-71);
    the room is then as high as the words it holds."""
    n = _own_n(S, words_, role, cw, tone) if own else _n(S, key, role, cw, tone)
    more = dict(own_words=True, note=own) if own and OWN_WORDS_LIVE else dict(note=own) if own else {}
    return r05(S.drawn(role) * pitch * n + 0.249), lambda b: text(S, b, words_, role, tone=tone, lines=n, name=name, valign=None if n == 1 else 'top',
                                                                   line_height=None if pitch == 1.2 else pitch, **more)


_RJ = {}


def _drawn(S, words_, role, room, tone=None):
    """The lines of these words as the tool breaks them in `room` at this Text size: [(line, width)], by the text
    tools' own functions and the switches of rules.json (`sentence_first`, `pair_last_word`), as the lint reads a
    centred text that names no break."""
    if 'v' not in _RJ:
        import json
        try: _RJ['v'] = json.load(open(os.path.join(shapes.ROOT, 'rules.json'), encoding='utf-8'))
        except (OSError, ValueError): _RJ['v'] = {}
    st = _measure_style(style_for(role, 'dark', tone)); size = S.drawn(role); t = _el.words(words_).text
    pl = measure.pairs_last(_RJ['v'].get('pair_last_word', False), 'center')
    if _RJ['v'].get('sentence_first'): return list(measure.broken(t, st, size, room, 'sentence', pair_last=pl)[1])
    return list(zip(measure.wrap(t, st, size, room, pair_last=pl), measure.line_widths(t, st, size, room, pair_last=pl)))


def _own_n(S, words_, role, room, tone=None):
    """The lines these words take in `room` as the tool breaks them."""
    return max(1, len(_drawn(S, words_, role, room, tone)))


def _shead(S, key, cw):
    """A section's head (point 33): gold capitals between two short rules, on a row as high as its own line
    (P2C-72 (c)), not the 32 pt strip: the library's `rules` form with row='line'. Where the words ask two lines at
    a larger Text size, the library sets the words alone on those lines."""
    nm = key.split('.')[-1] + ' head'
    return w.section_head_h(S, 'rules', row='line', w=K(key), width=cw), lambda b: w.section_head(S, b, K(key), form='rules', row='line', name=nm)


def _rule(S):
    """The long hairline rule with its diamond between two blocks of the panel (painted: nearly as wide as the
    panel's inside). The library's rule_diamond: two code lines and one pip (K: no long rule piece is painted)."""
    return S.pip + S.gap, lambda b: w.rule_diamond(S, b, name='block rule')        # the diamond and S.gap of air: the painted rules stand close


def _hair(S):
    """A plain hairline between two lines of facts (painted on the lord's level)."""
    return S.pad_s, lambda b: w.rule(S, b, name='fact hairline')


def _cleared(S, cw):
    """`Cleared` under the title in `head`, with the gold tick after the word, as high as the word is large (painted:
    UI71-3_m2)."""
    h = S.line_h('head')
    return h, lambda b: text(S, b, K('menu.land.cleared'), 'head', lines=2, icon=icon_id('tick'), icon_h=r05(S.drawn('head')),
                             icon_side='right', gap=r05(S.pad_s / 2), icon_color=GOLD, name='cleared')


def _found(S, seal_w, weapon, dark, cw):
    """The found-weapon row: the seal's badge again, and beside it the hint, or `Found here: {weapon}` once the
    weapon is revealed (M41), in `body` Bold. The badge and the words stand centred together."""
    ih = r05(seal_w * BADGE); tw = cw - ih - S.pad_s
    key = 'menu.land.found_hint' if dark else 'menu.land.found_named'
    words_ = K(key) if dark else K(key, weapon=N(weapon))
    n = _own_n(S, words_, 'body', tw, 'bold') if OWN_LINES else _n(S, key, 'body', tw, 'bold'); h = max(ih, S.line_h('body', n))
    # the widest line as the tool draws it (round 3 read, Dec 2: where the words wrap, the width of the words on one
    # line is the whole room, and the badge stood at the row's edge far from the centred words)
    aw = min(tw, math.ceil(max(x for _, x in _drawn(S, words_, 'body', tw, 'bold'))) + 2)
    own = (dict(own_words=True, note=OWN_RULING) if OWN_WORDS_LIVE else dict(note=OWN_RULING)) if OWN_LINES else {}

    def make(b):
        # the words' box holds the longest weapon's name; the words stand centred in it and the badge directly before them
        tb = Box(b.x + ih + S.pad_s, b.y, tw, h); x = max(b.x, r05(tb.cx - aw / 2 - S.pad_s - ih))
        return [badge(S, Box(x, r05(b.cy - ih / 2), ih, ih), None, weapon, dark, name='found weapon badge'),
                text(S, tb, words_, 'body', tone='bold', lines=n, name='found weapon line', **own)]
    return h, make


GAP_MOST = 2             # P2C-161 (d) (2): where the rows scroll, a gap grows to twice its least, no more
EDGE = 0.75              # P2C-186 (b): the window's edge gives 6 pt of the 8 pt gap at the most (PROPOSAL of the writer: the same share, 8 of 11 px, on the computer)
OWN_LINES = True         # the lead's ruling of 2:57 AM MT, Dec 2 (PROPOSAL of Project Planner, for P2C-194): `a text that shows one entry's own value, in a pane filled anew when the entry changes, takes the lines of its own words`: the featured event's line and the found weapon's line (the panel is filled anew when another level is chosen)
OWN_RULING = 'The lead\'s ruling of 2:57 AM MT, Dec 2 (for P2C-194): a text that shows one entry\'s own value, in a pane filled anew when the entry changes, takes the lines of its own words; P2C-71: marked as sized to its own words'
BAR_WHOLE = True         # the lead's ruling of the same mail (PROPOSAL of Project Planner): `the best lord bar at a foot is whole or not there`; the line `Best lord fight` does not stand at the foot without its bar (PROPOSAL of the writer)
RULE = 'rule'            # a block's rule with its diamond, in the list of things of a row (level_panel())
GAP_GIVE = ('upright_phone', 'sideways_phone', 'ipad', 'computer')
RULE_MOST = 3            # P2C-87 (c): a gap at a rule between two blocks grows to three times its least, no more
BOSS_RULING = 'P2C-72 (a): a boss row is as high as its own name; P2C-71: marked as sized to its own words'
OWN_WORDS_LIVE = 'own_words' in _el.KEYS      # P2C-71's mark for a box sized to its own words; the library and the tool hold the key since 6:23 AM MT, Dec 1


def _boss_room(S, cw):
    """(the clock's width, the name's room beside it): the clock's box holds the longest clock; `S.gap` stands
    between the name and the clock (P2C-72 (b))."""
    ck = _lw(S, 'menu.land.boss_time', 'number')
    return ck, cw - S.gap - ck


def _boss_stacked(S, cw):
    """True where a boss's clock gives way and stands under its name: where one word of any boss name the plan
    holds is wider than the room beside the clock. Counted over every legal name (PART2-CORRECTIONS-1 C 1 and C 5),
    so it is one answer for a shape and a Text size, whatever the level."""
    key = (S.name, S.text_scale, cw)
    if key not in _STACK:
        ck, nw = _boss_room(S, cw); st = _measure_style(style_for('body', 'dark', 'bold'))
        _STACK[key] = any(measure.widest(strings.fill('menu.land.boss_row', boss=t), st, S.drawn('body'), nw) > nw for t in strings.values('boss'))
    return _STACK[key]


_STACK = {}


def _boss(S, clock, enemy, dread, cw, i, stacked=False):
    """One boss, a fact row (P2C-72 (b)): the name in `body` Bold at the left, its clock in `number` at the right,
    `S.gap` between them. The row is as high as its own name (P2C-72 (a)): one line for a name of one line. The name
    stands at the row's top; the clock stands on the base line of the name's first line. The lines stand at the list
    pitch (point 10). stacked: the name across the panel, the clock under it at the right."""
    ck, nw = _boss_room(S, cw)
    if stacked: nw = cw
    boss = K('run.boss.dread_name', base_boss=N(enemy)) if dread else N(enemy)
    words_ = K('menu.land.boss_row', boss=boss)
    stn, stc = style_for('body', 'dark', 'bold'), style_for('number', 'dark'); sn, sc = S.drawn('body'), S.drawn('number')
    filled = strings.fill('menu.land.boss_row', boss=strings.fill('run.boss.dread_name', base_boss=strings.names.name(enemy)) if dread else strings.names.name(enemy))
    n = max(1, measure.lines(filled, _measure_style(stn), sn, nw))
    one = r05(max(sn, sc) * shapes.LIST_PITCH + 0.249)
    nh = one if n == 1 else r05(one + sn * shapes.LIST_PITCH * (n - 1) + 0.249)
    h = nh + one if stacked else nh

    # The clock stands on the base line of the name's first line: two sizes centred in one row do not share a base line.
    # Every name stands at its row's top, of one line or of more, so the first line of every name starts as far
    # under the row above; what the clock's line is higher than the name's lies under a name of one line (round 3
    # read, Dec 2: a name of one line stood in the middle of a row as high as its clock's line, so a name of two
    # lines, at its row's top, started higher than it by half of that). Counted both ways at the three Text sizes,
    # 2:20 to 2:23 AM MT, Dec 2: with every name at the top the bare bands over START sum to 4 pt in two layouts;
    # with every name in the middle of its box, to 189 pt in nine.
    first = sn * shapes.LIST_PITCH / 2                                          # the middle of the name's first line, from the row's top
    base = first - w.cap_lift(stn, sn) + shapes.CAP_H * sn / 2                  # its base line
    cy = base - shapes.CAP_H * sc / 2 + w.cap_lift(stc, sc)                     # the clock's line box, middle

    own = dict(own_words=True, note=BOSS_RULING) if OWN_WORDS_LIVE else dict(note=BOSS_RULING)

    def make(b):
        return [text(S, Box(b.x, b.y, nw, nh), words_, 'body', tone='bold', lines=n, align='left',
                     valign='top', line_height=shapes.LIST_PITCH, name=f'boss {i + 1}', **own),
                text(S, Box(b.x1 - ck, (b.y + nh) if stacked else r05(b.y + cy - one / 2), ck, one), K('menu.land.boss_time', clock=clock), 'number', align='right',
                     line_height=shapes.LIST_PITCH, name=f'boss {i + 1} clock', kind='read')]
    return h, make


BEST_TRACK = 'bar.bestlord.track'      # the kit's best lord fight bar: pointed steel ends (entry 3.27; loaded with the kit switch)


def _lord_bar(S, value, cw):
    """`Best lord fight` centred, and under it the lord's bar across the panel's inside with its phase marks
    (DIFF.md line 11; UI71-3_m4). The bar is as high as `body` is large; its track is the kit's `bar.bestlord.track`.
    STAND-IN (K): bar.bestlord, the diamond mark at each third (entry 3.27: `the diamond marker its own piece`) is
    not loaded; the kit's boss notch stands in."""
    bh = S.type_size('body'); nw = r05(bh * NOTCH[0]); over = r05(bh * NOTCH[1])

    def bar_in(b):
        bar = Box(b.x, r05(b.cy - bh / 2), b.w, bh); well = w.bar_well(S, bar, BEST_TRACK)
        return [w.bar(S, bar, value, track=BEST_TRACK, fill='bar.fill.red', name='best lord fight bar')] + \
               [part(Box(r05(well.x + well.w * at - nw / 2), bar.y - over, nw, bh + 2 * over), 'bar.boss.notch', name=f'phase notch at {at:.2f}',
                     note='STAND-IN (K): bar.bestlord, the diamond mark at a third of the bar; it is not loaded, `bar.boss.notch` stands in')
                for at in PHASES]
    return [_line(S, K('menu.land.best_lord'), 'menu.land.best_lord', 'body', cw, tone='bold', name='best lord fight'),
            (bh + 2 * over + S.pad_s, bar_in)]


def _reward(S, amount, cw):
    """The first clear reward: the coin stack, a thin upright rule, the figure in `number_l` gold (DIFF.md line 12;
    UI71-3_m1). The figure's box holds the longest amount; the three stand centred as drawn where that box allows.
    The coin stack is the kit's `icon.coin` (the painted stack since the kit switch)."""
    words_ = K('menu.land.first_clear_value', amount=num(amount))
    nl = S.type_size('number_l'); ih = r05(nl * COIN); iw = icon_w('icon.coin', ih); g = S.pad
    aw = math.ceil(width_of(S, words_, 'number_l', 'number_gold')) + 2; vw = _lw(S, 'menu.land.first_clear_value', 'number_l', 'gold')
    h = max(S.line_h('number_l'), ih)

    def make(b):
        x = r05(min(b.cx - (iw + 2 * g + aw) / 2, b.x1 - (iw + 2 * g + vw)))
        return [el(Box(x, r05(b.cy - ih / 2), iw, ih), 'first clear coins', icon='icon.coin', icon_h=ih),
                w.rule(S, Box(x + iw, b.y, 2 * g, h), across=False, name='first clear rule'),
                text(S, Box(x + iw + 2 * g, b.y, vw, h), words_, 'number_l', tone='gold', align='left', name='first clear reward', kind='read')]
    return h, make


def panel_rows(S, land, sv, n, cw):
    """The panel's rows for level n, from the top, in the painted order (UI71-3_m1 to m4): [Cleared]; [the found
    weapon]; [FEATURED EVENT and its name in `body` Bold, P2C-87 (b)]; BOSSES and their rows; LENGTH [Longest
    survived] [Best lord fight and its bar]; [FIRST CLEAR REWARD]. A long rule with a diamond stands between two
    blocks. Each row is (height, maker); `rules` are the places of the rules among the rows."""
    event, bosses = land['levels'][n]
    state = 'cleared' if n < sv['open'] else 'open' if n == sv['open'] else 'locked'
    blocks = []
    if state == 'cleared': blocks.append([_cleared(S, cw)])
    wp = land['found'].get(n)
    if wp: blocks.append([_found(S, seal_w(S), wp, wp not in sv['revealed'], cw)])
    if event:
        ev = {'rule': lambda: K('menu.land.event_rule', rule=K(land['rule']))}.get(event, lambda: K(f'menu.land.event_{event}'))()
        blocks.append([_shead(S, 'menu.land.featured', cw), _line(S, ev, f'menu.land.event_{event}', 'body', cw, tone='bold', name='featured event', own=OWN_RULING if OWN_LINES else None)])
    stacked = _boss_stacked(S, cw)
    blocks.append([_shead(S, 'menu.land.bosses', cw)] + [_boss(S, c, e, d, cw, i, stacked) for i, (c, e, d) in enumerate(bosses)])
    # a level ends with its last boss (ENEMIES-bosses.md section 5). The facts are lines of `body` Bold (PROPOSAL: no
    # role is ruled for them; painted as heavy as the bosses' rows).
    facts = [_line(S, K('menu.land.length', clock=bosses[-1][0]), 'menu.land.length', 'body', cw, tone='bold', name='length')]
    longest = sv['longest'].get(n) if state != 'cleared' else None    # LR14: the record until the first clear, then the tick
    if longest:
        facts += [_hair(S), _line(S, K('menu.land.longest', clock=longest), 'menu.land.longest', 'body', cw, tone='bold', name='longest survived')]
    if sv['best_lord'] is not None and n == 10 and state != 'cleared':
        facts += [_hair(S)] + _lord_bar(S, sv['best_lord'], cw)
    blocks.append(facts)
    if state != 'cleared':
        blocks.append([_shead(S, 'menu.land.first_clear', cw), _reward(S, land['lord_reward'] if n == 10 else FIRST_CLEAR, cw)])
    rows = []; rules = []
    for k, bl in enumerate(blocks):
        if k: rules.append(len(rows)); rows.append(_rule(S))
        rows += bl
    return rows, state, rules


def _ink(S, e):
    """(top, foot) of the letters of a text element as the tool will draw them, down the space its box stands in:
    the library's reading (`w.ink_lines`), which counts a letter's lower layer, the pixel a line is set on and the
    lines the words take in their box. The lead's ruling of 1:03 AM MT, Dec 2 (PROPOSAL of Project Planner), for
    round 4: `a line's foot and an end stop's top are taken from the library's reading (w.ink_lines), which counts
    a letter's lower layer`; the player sees the lower layer as part of the letter, and one reading serves every
    writer. The page's place of a row is not known while the rows are counted (a gap grows by half points, the list
    moves by half points to its end), so the library gives each line as it stands on a whole unit and on a half,
    and the higher top and the lower foot of the two are taken. A text on several lines is one thing, from its
    first line's top to its last line's foot. P2C-186 (b): the window's edge never cuts through letters; it may
    stand in the air a line's box holds round them.
    Until 1:09 AM MT, Dec 2 (round 3) this was the writer's own count from the face's numbers, which read the
    light ink only: round 3's pictures show the end stop's top in the lower layer of BOSSES
    (`panel_scrolled_upright_phone_t125`) and a clock's lower layer across the foot on eight layouts."""
    ls = w.ink_lines(S, [e])
    if not ls: return e['box'][1], e['box'][1] + e['box'][3]
    return math.floor(min(a for a, _, _, _ in ls) * 2 + 1e-6) / 2, math.ceil(max(f for _, _, f, _ in ls) * 2 - 1e-6) / 2


def level_panel(S, scr, P, land, sv, n, st):
    """The Level Panel (`land_view 2`, `land_view 5`): the head of point 20 with the small seal and LEVEL n in
    `display2`; the rows in a list that scrolls; START (`hero`, `land_view 1`) or the lock line fixed at the foot
    (M40, M42). On the upright phone the panel's foot is fixed and it is as high as its rows ask, up to the room
    under the route; on the other shapes it has one height."""
    most = P['panel']; title = K('menu.land.level', level=n); among = (K('menu.land.level', level=10),)
    cw = most.w - 2 * S.panel_in - 2 * S.scroll_w
    rows, state, rules = panel_rows(S, land, sv, n, cw); total = sum(h for h, _ in rows)
    if state == 'locked':            # P2-3: the lock line is in the role `lock` (16, 16, 20, 30 Bold)
        ln = _n(S, 'menu.land.level_lock', 'lock', most.w - 2 * S.panel_in - r05(S.drawn('lock') * 0.95) - r05(S.pad_s / 2))
        fh = max(S.kind_h('hero'), S.line_h('lock', ln))
    else: fh = S.kind_h('hero')
    probe = w.panel(S, most, head=title, small=True, among=among)
    need = (probe.inner.y - most.y) + total + S.gap + fh + S.panel_in
    box = Box(most.x, most.y1 - min(most.h, r05(need + 0.249)), most.w, min(most.h, r05(need + 0.249))) if S.is_upright else most
    wh = box.h - (probe.inner.y - most.y) - S.panel_in - fh - S.gap        # the window's height: the panel's inside less the fixed foot and one gap
    if wh < S.tap: raise LayoutError(f'the Level Panel\'s rows have {wh:g} pt on {S.name}: the panel needs more height')
    # PROPOSAL of the writer: where the rows ask no more than the window's edge may give (P2C-186 (b): 6 pt of the
    # 8 pt gap) more than their window, the gap over the fixed foot gives it and nothing scrolls: no rail is drawn
    # for a scroll of a few points (seen: `level_cleared`, upright phone, 150%: half a point; `level_after_abandon`,
    # iPad, 100%: 2.5 pt).
    wh0 = wh; give = math.floor(S.gap * EDGE + 1e-6); lift0 = 0
    if 0 < total - wh <= give + 1e-6: wh = total
    # PROPOSAL of the writer (Dec 1, between 11:47 and 11:49 PM MT, on the library's twenty-third stamp, whose head under a crest is
    # taller: P2C-193 (x) B): where the rows ask more than the foot edge may give and no more than both edges may
    # give, the foot edge gives all it may, the top edge gives the rest in whole points from the gap under the
    # head's rule, and nothing scrolls. Why: P2C-72 (e) (Level 4's rows hold whole on the upright phone at 100%),
    # and no rail for a scroll of a few points (seen: `level_open`, upright phone, 100%: 1 pt on the new stamp).
    elif give < total - wh <= 2 * give + 1e-6: wh = wh + give; lift0 = math.ceil(total - wh - 1e-6)
    # The lead's ruling of 2:57 AM MT, Dec 2 (PROPOSAL of Project Planner), on `lord_level_no_bar` on the iPad at
    # 100%: `count whether the gaps, each giving an equal part and none under S.pad_s, hold the reward whole with
    # no scroll. If they do, that.` Counted, 3:00 AM MT, Dec 2: they do (each rule row gives 2.5 of its 18 pt).
    # So, where the rows ask more than both edges may give: the two edges give all they may, and the rule rows
    # between the blocks give the rest, each the same part, in half points. PROPOSAL of the writer: a rule row
    # keeps its diamond and half of its air (`S.pip + S.gap / 2`, which is over the ruling's `S.pad_s` on every
    # shape), so a row gives 4 pt at the most on the phones and the iPad; and the same holds on every shape and
    # Text size, not on that one layout alone (GAP_GIVE names the shapes). Where that holds every row, nothing
    # scrolls.
    elif rules and S.name in GAP_GIVE and total - wh > 2 * give + 1e-6:
        least = rows[rules[0]][0]; each = math.ceil((total - wh - 2 * give) / len(rules) * 2 - 1e-6) / 2
        if each <= least - max(S.pad_s, S.pip + S.gap / 2) + 1e-6:
            for i in rules: rows[i] = (least - each, rows[i][1])
            total -= each * len(rules); wh = wh + give; lift0 = max(0, math.ceil(total - wh - 1e-6))
    # P2C-87 (c): on the iPad and the computer, where the panel is higher than its rows, the spare height is shared
    # between the blocks, at the rules that part them, each gap at most three times its least; what is left stands
    # over START. Nothing moves where the rows scroll.
    spare = wh - total
    if S.name in ('ipad', 'computer') and spare > 0 and rules:
        least = rows[rules[0]][0]; more = min(math.floor(spare / len(rules) * 2 + 1e-6) / 2, (RULE_MOST - 1) * least)
        for i in rules: rows[i] = (least + more, rows[i][1])
        total += more * len(rules)
    # P2C-147 (j) with P2C-161 (d) and P2C-186 (b): where the rows scroll, what the window's foot cuts at rest.
    # The rows here are rows of words, as high as their words ask, with no plate; none is lowered ((d) (3)).
    #   A head or a line of words (a boss's name, a clock, a fact, the reward's figure) shows whole or not at all.
    #   A head does not stand alone at the foot: a third or more of its group's first row shows with it, and where
    #   that row holds words one line of them at the least stands whole in view (a boss's name without its clock,
    #   where the clock stands under the name), or the head does not show.
    #   Any other thing (a rule's diamond, the lord's bar) shows a third of its height or more, or nothing.
    # PROPOSAL of the writer: "whole" and "not at all" are said of a line's letters, not of its box (_ink()): a
    # line's box holds air round its letters, and a clock's box, on its name's base line, laps the row above it.
    # The letters are the library's reading of them (`w.ink_lines`, the lead's ruling of 1:03 AM MT, Dec 2), with
    # their lower layer. The first clear reward's coins, rule and figure are one line.
    # The order of P2C-186 (b): (1) where 6 pt or less are lacking, the window's edge gives them from the gap over
    # the fixed foot, in whole points (EDGE of the gap at the most; 2 pt of it stay on the phones and the iPad).
    # (2) Where more is lacking, the gaps grow ((d) (2)): the rule rows in view, evenly, by half points, each up to
    # twice its least, until nothing of the thing shows; at each step the edge may give as in (1). (3) Where the
    # gaps cannot do it, the window's foot moves up to the nearest place that cuts nothing. On the upright phone,
    # where the panel is as high as its rows (Part 2, `land_view 5`), the panel is that much lower and no bare band
    # stands in it, and its gaps keep their least; on the other shapes the panel has one height, the gaps stand at
    # the size that leaves the least band, and the band stands over the fixed foot. One window per panel: the same
    # when the list is scrolled to its end.
    # At the window's top, with the list at its end, the cut never falls through letters (P2C-186 (b)): the same
    # window is tried at both rests. The window's two edges give: its foot from the gap over the fixed foot, then
    # its top from the gap under the head's rule (8.5 pt; 11.5 px on the computer), each EDGE of `S.gap` at the
    # most, in whole points. The gaps that lie under the window's foot with the list at its top grow too, each up
    # to twice its least; they move nothing of what stands in view there. Of two sets of gaps that hold, the one
    # that grew least is kept, and of those the one whose gaps in view grew least.
    parts = {}

    def part(i, h):
        """What row i holds when it is h high, from its own top: (top, foot, words) of each thing, and whether it is a head."""
        if (i, h) not in parts:
            m = rows[i][1](Box(0, 0, cw, h)); th = []; head = False
            for e in (m if isinstance(m, list) else [m]):
                if not (isinstance(e, dict) and e.get('box')) or e['box'][3] <= 1.01: continue
                words = 'text_key' in e; rule = str(e.get('name', '')) == 'block rule'
                th.append((*_ink(S, e), True) if words else (e['box'][1] - 0.5, e['box'][1] + e['box'][3] + 0.5, RULE) if rule       # half a point each way: the rule is set on the half point of the page, not of its row
                          else (e['box'][1], e['box'][1] + e['box'][3], False))
                head = head or (words and str(e.get('name', '')).endswith(' head'))
            names = [str(e.get('name', '')) for e in (m if isinstance(m, list) else [m]) if isinstance(e, dict)]
            # PROPOSAL of the writer (round 3 read, Dec 2): the first clear reward is one line, its coin stack, its
            # upright rule and its figure: whole or not at all together (seen: `lord_level_no_bar`, iPad, 100%: the
            # coins cut at two thirds beside a figure that had lost its lower layer).
            if 'first clear reward' in names and th: th = [(min(a for a, _, _ in th), max(b for _, b, _ in th), True)]
            if BAR_WHOLE and 'best lord fight bar' in names and th: th = [(min(a for a, _, _ in th), max(b for _, b, _ in th), True)]
            if BAR_WHOLE and 'best lord fight' in names: head = True          # the line does not stand at the foot without its bar
            parts[(i, h)] = (th, head)
        return parts[(i, h)]

    def lay(hs):
        things = []; heads = []; at = []; y = 0
        for i, h in enumerate(hs):
            th, head = part(i, h); at.append(y)
            things += [(a + y, b + y, wd, i) for a, b, wd in th]
            if head: heads.append(i)
            y += h
        return None, things, heads, at, y, hs

    def clean(V, y):
        """Nothing stands against the rules above with the window's foot at y and the list at its top."""
        _, things, heads, at, tot, hs = V
        if y >= tot - 0.01: return True
        for a, b, words, _ in things:
            if a < y - 0.01 and b > y + 0.01 and (words is True or words is RULE or y - a < (b - a) / 3 - 0.01): return False
        for i in heads:
            if i + 1 < len(hs) and any(a < y - 0.01 for a, _, wd, k in things if wd is True and k == i):        # the head shows
                mine = [b for _, b, wd, k in things if wd is True and k == i + 1]
                if y - at[i + 1] < hs[i + 1] / 3 - 0.01 or (mine and min(mine) > y + 0.01): return False
        return True

    def rest(V, y):
        """The window y high holds at both rests: its foot with the list at its top, its top with the list at its end."""
        if not clean(V, y): return False
        return top_clean(V, V[4] - y)
    def top_clean(V, t):
        """The window's top at t in the list cuts no letters."""
        return t <= 0.01 or not any(wd is True and a < t - 0.01 and b > t + 0.01 for a, b, wd, _ in V[1])
    V = lay([h for h, _ in rows]); edge = 0; lift = lift0; trim = 0; tail = 0
    if total > wh + lift0 + 0.01 and not rest(V, wh):
        least = rows[rules[0]][0] if rules else 0

        def more(V0, inview):
            """The next set of gaps: half a point more on the least grown rule row in view (or under the foot)."""
            hs = V0[5]; live = [i for i in rules if (V0[3][i] < wh - 0.01) == inview and hs[i] < GAP_MOST * least - 0.01]
            if not live: return None
            i = min(live, key=lambda k: hs[k]); out = list(hs); out[i] += 0.5
            return lay(out)
        A = [V]; B = {}

        def gapset(a, b):
            while len(A) <= a:
                if A[-1] is None: return None
                A.append(more(A[-1], True))
            if A[a] is None: return None
            ch = B.setdefault(a, [A[a]])
            while len(ch) <= b:
                if ch[-1] is None: return None
                ch.append(more(ch[-1], False))
            return ch[b]
        got = None; seen = []; g = 0
        while got is None:
            some = False
            for a in range(0, g + 1):
                T = gapset(a, g - a)
                if T is None: continue
                some = True; seen.append(T)
                k = next((k for k in range(0, 2 * give + 1) if rest(T, wh + k)), None)
                if k is not None: got = (T, k); break
            if not some: break
            g += 1
        if got: V, edge = got[0], min(got[1], give); lift = got[1] - edge
        else:
            # The lead's mail of 7:42 PM MT, Dec 1 (for P2C-193): at the list's end a tail of bare ground under
            # the last row is allowed where, without it, the window's top would cut through letters; it is the
            # least that sets the cut between two lines, it is less than the height of the row it clears, and
            # it shows at the end stop only. So, where no set of gaps and no give of the two edges holds at both
            # rests: of the sets and edges that cut nothing at the window's foot with the list at its top, the
            # one that asks the least tail is kept (then the least given edge, then the least grown gaps); the
            # tail goes by half points. Only where no set of gaps clears the foot does the window's foot move
            # up: P2C-186 (b) hides what would stand cut there, and the band stands.
            most_t = max(h for h, _ in rows)

            def tail_of(T, y):
                t = 0
                while not top_clean(T, T[4] + t - y):
                    t += 0.5
                    if t >= most_t: return None
                return t
            best = None
            for n, T in enumerate(seen):                 # in the order they grew: the least grown first
                for k in range(0, 2 * give + 1):
                    if not clean(T, wh + k): continue
                    t = tail_of(T, wh + k)
                    if t is not None and (best is None or (t, k, n) < best[0]): best = ((t, k, n), T)
            if best is not None:
                V = best[1]; tail = best[0][0]; edge = min(best[0][1], give); lift = best[0][1] - edge
            else:
                y = math.floor(wh * 2) / 2 - 0.5
                while best is None and y >= S.tap:
                    for n, T in enumerate(seen):
                        if not clean(T, y): continue
                        t = tail_of(T, y)
                        if t is not None and (best is None or (t, n) < best[0]): best = ((t, n), T)
                    if best is None: y -= 0.5
                if best is None: raise LayoutError(f'the Level Panel\'s rows on {S.name}: no window of {S.tap:g} pt or more cuts no line of words at its two rests (P2C-186 (b)): the panel needs more height')
                V = best[1]; tail = best[0][0]; trim = wh - y
    total = V[4]; made = []; y = 0
    for i, h in enumerate(V[5]):
        rows[i] = (h, rows[i][1]); made.append(rows[i][1](Box(0, y, cw, h))); y += h
    if S.is_upright and trim: box = Box(box.x, box.y + trim, box.w, box.h - trim)
    p = scr.add(w.panel(S, box, head=title, small=True, among=among, name='level panel'))
    room = p.inner
    if state == 'locked':            # M40: the lock line in START's place; LR-U12 (d): 16 pt or more inside the panel
        foot = Box(room.x, room.y1 - fh, room.w, fh)
        scr.add(text(S, foot, K('menu.land.level_lock'), 'lock', lines=max(2, ln), icon=icon_id('padlock'),
                     icon_h=r05(S.drawn('lock') * 0.95), gap=r05(S.pad_s / 2), icon_color=GOLD, name='lock line'))
        scr.add(title_padlock(S, p, box))
    else:                            # M42: START is fixed at the panel's foot, outside the list that scrolls
        sw = min(room.w, S.hero_start_w); foot = Box(r05(room.cx - sw / 2), room.y1 - fh, sw, fh)
        scr.add(w.button(S, foot, K('menu.land.start'), 'hero', focus=st.get('focus') == 'start', name='START'))
    if abs((foot.y - S.gap - room.y) - (wh0 - (trim if S.is_upright else 0))) > 0.01:
        raise LayoutError(f'the Level Panel on {S.name}: the window was counted {wh0:g} pt high and the panel gives {foot.y - S.gap - room.y:g}')
    win = Box(room.x, room.y - lift, room.w, wh + lift + edge - trim)
    if 0 < total - win.h <= give - edge + 1e-6 and not trim and not tail: win = Box(win.x, win.y, win.w, total)          # the same again, after the gaps grew
    full = max(total + tail, win.h)          # the tail of bare ground at the list's end, where one stands
    lst = w.Scroll(S, win, offset=max(0, full - win.h) if st.get('scroll') == 'end' else 0, content_h=full, name='level panel rows')
    for m in made: lst.add(m)
    # P2C-193 (aa): the library's window fixes its own foot against a sliver of a line (`settle()`). The foot laid
    # above shows of a line of words nothing or the whole line (P2C-186 (b)), which is more than (aa) asks, so the
    # window finds nothing to raise; the tail above was counted on this height. Should it ever rise, the count
    # above no longer holds and the layout stops here rather than be drawn on another window.
    lst.settle()
    if lst.rise: raise LayoutError(f'the Level Panel\'s rows on {S.name}: the library\'s window rose its foot by {lst.rise:g} after the module had laid it (P2C-193 (aa)); the tail and the end stop were counted on the other height')
    scr.add(lst)


def title_padlock(S, p, box):
    """The gold padlock beside a locked level's title (painted: UI71-3_m3), at the right of the word, as high as its
    capitals."""
    t = next(e for e in p.head if isinstance(e, dict) and 'text_key' in e and e.get('size') == p.head.size)
    tb = Box(box.x + t['box'][0], box.y + t['box'][1], t['box'][2], t['box'][3])
    sty = t['style']; size = p.head.size
    tw = measure.width(strings.fill(t['text_key'], **t.get('vars', {})), _measure_style(sty), size)
    ih = r05(size); cy = tb.cy - w.cap_lift(sty, size)      # the padlock's picture has air round it: a box as high as the type draws it about as high as the capitals
    return el(Box(r05(tb.cx + tw / 2 + S.pad_s), r05(cy - ih / 2), ih, ih), 'locked level padlock', icon=icon_id('padlock'), icon_h=ih, icon_color=GOLD)


def proposals(S, scr):
    for s in (
        'The route is shown whole on every shape and does not pan; on the upright phone its lane is as high as its two tiers '
        'ask with their rise and fall, and no higher. Why: a player who sees all ten levels at once knows how far the lord is, '
        'and the Level Panel keeps the most room.',
        'The route is laid in tiers, two of five seals (three of four, three and three on the iPad), and the knight stands '
        'behind and above the open level\'s seal, drawn under every seal. Why: ruled by the lead (P2C-169, Dec 1, 2026, '
        '2:55 PM MT, PROPOSAL of Project Planner): one place that reads at once at every level; the painted winding route and '
        'the painted place at seal 4\'s right are given up.',
        'A seal stands up to 0.08 of a seal over or under its tier\'s line, by a fixed pattern; less where the lane is short. '
        'Why: the way then reads as laid by hand (P2C-169 (f)).',
        'What the lane has more than its tiers ask is shared evenly over the tiers, between them and under them. Why: the route '
        'then fills its lane.',
        'Where his own seal bears a badge the knight stands left only as far as he keeps 1 pt off the next seal\'s ring. Why: '
        'a knight on a neighbour\'s ring is a MISS (T2); a badge that laps him is not.',
        'The selected seal carries a thin gold ring; the knight marks the level that is open. Why: agreed with the World Map: the '
        'marker says where you are, gold says what is selected.',
        'Longest survived and Best lord fight stand under LENGTH in `body` Bold with a hairline between. Why: the rows of the panel '
        'are one size (P2C-72 (b)), and the hairline is painted on the lord\'s level.',
        'Where one word of any boss name is wider than the room beside the clock at a larger Text size, the clock stands under the '
        'name at the right, on every level of that shape and Text size. Why: the name keeps its role and the clock stays whole.',
        'Where the rows ask for more than the panel\'s room they scroll and START stays fixed (M42); no rail where nothing scrolls. '
        'Why: `land_view 5`; the painted rail on a panel with every row in view says something scrolls when nothing does.',
        'On the sideways phone and the computer the panel\'s top edge stands under the page\'s top by the lap of its head seal. Why: '
        'the seal then stays inside the design box.',
        'Extra moments beyond the list: one panel per featured-event word, and the focus ring on START. Why: every event word is '
        'seen once, and one focus ring stands in one picture.',
        'The fog is a band over the tiers that lie wholly locked and a soft patch at each locked seal, drawn by code. Why: no fog '
        'layer is painted yet; the patches follow the levels, so the fog draws back as levels open.',
        'Where the lane under the header does not hold the tiers at S.node_seal, the seals fall to S.seal (52 pt, the floor). '
        'Why: each tier keeps the knight\'s height free over its seals.',
        'Where the rows ask half a point more than their window, the gap over START gives it. Why: a rail for a scroll of half '
        'a point says something scrolls when nothing does.',
        'The rule between two blocks of the panel is a row of S.pip + S.gap at its least; where P2C-87 (c) shares spare height, '
        'each rule row takes an equal share. Why: the painted rules stand close to their rows, and equal gaps read as one rhythm.',
        'The badge of a seal with a wide number (10) stands further out along its line, clear of the digits. Why: on the rim it '
        'lay over the `0`.',
    ): scr.propose(s)
