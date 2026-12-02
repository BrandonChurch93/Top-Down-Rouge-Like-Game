"""dk.hud: the run's HUD, one layout for every screen that lies over a run. Owner: /root/hud_layout_writer.

    from dk import hud
    scr.add(hud.hud(S, {'fixture': 'C'}))          # the same as chrome.hud(S, {...})
    R = hud.rooms(S, {'fixture': 'C'})             # the rooms other screens may use, each a Box
    st = hud.state({'fixture': 'A', 'hp': 0})      # the state with every key filled
    hud.health_plate(S, st, x, y)                  # the health bar with its numerals, alone, at the HUD's size

The state's keys, the fixtures and the rooms are written in dk/HUD-STATE.md (section 11 for this build). hud() lays,
from the back: the stand-in field (state 'field'), the rider, the HUD, the boss's block, the edge markers, the stick,
the Pause box. It lays no dim layer and no panel. `.over` is what stands above a run panel's dim, `.under` the rest.

Built to RULINGS-G2 Part 2 (Dec 1): SHARED L2 as amended by P2-15 (the upright phone's places and the type), S5 (the
boss's name), N2, P2-1, P2-38 and correction 14 (a) (what is drawn while a run panel is open: state 'run_panel'),
P2-8 (the slot: 24, 28, 44, 72), P2-30 (no word READY on any shape), P2-44 (the Pause box: S.pause_box), hud 9 (the
level plate and the health bar joined on all four shapes, the fill's zero at the plate's visible edge).
Nothing in the HUD grows with Text size (LR336, LR327 (1)): every box is laid on the shape at 100%.
The boss's block is laid by screens/boss_bar.py inside rooms()['boss_zone'] once that module has block(); until then
this module's own stand-in block stands there.

The clock is bare, `head`, in the tool's style `hud_clock_outline` (P2-15, hud 3; in styles.json since 1:27 AM, Dec 1).
The slot is the library's `S.hud_slot` (P2-8). The boss's block is screens/boss_bar.block() (live since 1:33 AM).

Part B, the kit switch (1:13 PM, Dec 1; the pieces painted again are in parts/parts.json since 11:50 AM): the level
plate is `plate.level` (its take by drawn height), the pills are the plain dark pill (`w.pill_plate(plain=True)`,
P2C-41 (e)), the seal is the blank wax with the pale star (`seal.star.pale`) where no count stands on it, the chest's
edge marker is `marker.chest` laid whole with the chest in it, the sparks keep the piece's own proportion, and the
health track's left point lies under the level plate's body (hud 9). The coin and the skull are as high as the plain
pill's inside (P2C-46 (e): 54 of its 72 px, MEASURED on the piece).
Part B, second half (3:08 PM, Dec 1): every top-level piece hud() returns carries its `pin` (P2C-141 (e), P2C-151 (c);
pins(S) is the table): the experience bar `span_top`; the seal, the level plate and line, the health bar and the slots
`top_left`; the clock and its sparks `top`; gold, kills and the Pause box `top_right`; the boss's block `top_left` on
the upright phone and `top` on the other three (the boss writer's own pins win); an edge marker the middle of its
edge; the fixed stick `bottom` on the upright phone and `bottom_left` on the sideways phone and the iPad, the floating
stick `bottom_left`. The field keeps `bleed` and has no pin: it is the ground. A layout that lies over the field
writes `"over_field": true` on what its Screen.layout() returns; this module writes the pins alone.
A slot that holds a final form (an evolved or a fused weapon: its rank is None) shows its own icon, no rank marks and
no READY frame (P2C-166 (b)). P2C-179 (a), (g), P2C-190 (h): the slot's rim is the gold of card.frame.evolved; that
slot is the kit's slot.hud.final (kit load 3), drawn by the library's hook `w.slot(..., hud=True, final=True)` since
its twenty-second stamp. The stand-in form (the ordinary slot) has left.
Where a hand draws the build strip its caller passes hide=('slots',) on the iPad and the computer (P2C-165 (c)).
STAND-IN (what the kit as loaded does not hold; look/RULES.md section 5 is the list):
  the field: no HUD-free field is painted (art owed); a tile of the upright painting is laid;
  the elite's and the boss's edge markers: a backing by code and the tool's `icon.guide_arrow`; no kit entry orders them;
  `icon.boss_skull` on the kills pill and the boss's marker: the first kit's cut, a placeholder in parts.json (P2C-130 (e)).
Of the numbered stand-ins of the first build none stands (1, 2, 4, 5 and 6 are cured, 3 is closed; they keep their numbers):
  3. closed 3:15 AM, Dec 1, by P2C-46 (a): the level line is one line in one size on every shape; no split line;
  4. cured 2:27 AM, Dec 1: the longest values (`Level 99`, `+9`, `200 / 200`, `99,999`: P2C-23 (a)) are read from
     `strings.longest` (held per key in `strings.KEY_LONGEST`, P2C-24);
  6. cured 3:42 AM, Dec 1: the count of level-ups waiting on the seal is in the tool's style `hud_count_outline`
     (flat gold, outlined; in styles.json since 3:35 AM, Dec 1).
Rebuilt 3:21 AM, Dec 1, to P2C-46 (RULINGS-G2): the level line whole in one size (`small` Bold on the phones, `body`
Bold on the iPad and the computer); on the three wide shapes the number stands a quarter of the pill's height after
its icon and the icon is as high as the pill's inside. Rebuilt 2:38 AM, Dec 1, to P2C-39 (PART2-CORRECTIONS-2): on the upright phone a word or a number keeps 8 pt from its
plate's end and an icon 6, the health bar gives the room (73.5), and on every shape a pill's number starts right
after its icon. Rebuilt 2:10 AM, Dec 1, to PART2-CORRECTIONS-1 P2C-23: the count on the seal, the upright clock `name_l` with 8 pt of
air, the health bar 90 at the most upright and 108, 170, 260 wide, the experience bar 17 and 27 on iPad and computer.
Rebuilt 3:54 AM, Dec 1, to P2C-58: the health numerals in the tool's cream outlined style on all four shapes.
  The outline's colour and width in styles.json are working values until read off the painting (P2-31).
"""
import math
from .box import Box, r05, union
from .el import (El, K, N, F, num, el, text, part, picture, rect, ellipse, ring, group, width_of, style_for,
                 LayoutError)
from . import widgets as w, art, strings, shapes

# ------------------------------------------------------------------ type roles (the library's table 7; none grows here)
def role(S, what):
    """The library's type role of one of the HUD's words on this shape (L2, P2-15, S5).
    word: the level line. plus: the count of level-ups waiting, on the seal (P2C-23 (b)). value: the numerals of health, gold and kills. clock. boss_name. under: the tags
    under the boss's bar in this module's stand-in block (the boss writer's block has its own)."""
    wide = not S.is_phone
    return {'word': 'body' if wide else 'small',                   # P2C-46 (a), (b): the level line whole in one size: `small` Bold 14 on the phones, `body` Bold 20, 30
            'plus': 'fine', 'value': 'value' if wide else 'small',
            'clock': 'name_l' if S.is_upright else 'head',        # P2C-23 (c): 21 on the upright phone; 24, 40, 55
            'boss_name': 'value', 'under': 'value', 'hit': 'small', 'big_hit': 'value'}[what]


# Kept for modules written before Part 2 (they read ROLE['value'], ROLE['boss_name'], ROLE['under']): the phones' roles.
ROLE = {'value': 'small', 'clock': 'head', 'boss_name': 'value', 'under': 'value', 'tag': 'small'}


def _S0(S):
    """The shape at Text size 100%: the HUD is one layout at every Text size."""
    return S if S.text_scale == 1 else shapes.get(S.name)


# ------------------------------------------------------------------ fixtures (dk/HUD-STATE.md sections 1 and 11)
_SLOTS = dict(weapons=[('greatsword', 3), ('knight_lance', 5)],
              relics=[('relic_gilded_spurs', 2), ('relic_whetstone', 1)], ready=['knight_lance'])
# 'deep' (P2-2): the boss's block at its deepest on the upright phone, a name on two lines, the bar, the tags. A real
# fight: the Runner with the catalogue's longest boss name, its escape bar and the word Escaping. Every lord's name
# holds on one line there (the longest, The Winter Sovereign, is 163.2 pt at `value` in a room of 175).
_DEEP_NAME = 'enemy_la4_gold_thief_on_a_sand_strider'
FIXTURES = {
    'A': dict(clock='07:42', level=21, xp=0.52, hp=79, max_hp=100, gold=624, kills=2504, boss=None, **_SLOTS),
    'C': dict(clock='15:00', level=36, xp=0.65, hp=112, max_hp=120, gold=1118, kills=7989,
              boss=dict(kind='lord', name='enemy_la1_castellan_vane', hp=0.78, phase=1, phases=3), **_SLOTS),
    'deep': dict(clock='15:00', level=36, xp=0.65, hp=112, max_hp=120, gold=1118, kills=7989,
                 boss=dict(kind='runner', dread=True, name=_DEEP_NAME, hp=0.67, escape=0.4, escaping=True), **_SLOTS),
    'first_ride': dict(clock='00:00', level=1, xp=0.0, hp=100, max_hp=100, gold=0, kills=0, boss=None,
                       weapons=[('greatsword', 1)], relics=[], ready=[]),
    'dash': dict(clock='05:00', level=None, xp=0.0, hp=None, max_hp=None, gold=None, kills=None, boss=None,
                 weapons=[('greatsword', 1)], relics=[], ready=[]),
}
_DEFAULTS = dict(levelups_waiting=0, mount_bar=True, chest_arrow=None, elite_arrow=None, boss_marker=None,
                 guide_arrows='on', damage_numbers='big_hits', paused=False, stick='hidden', stick_size='medium',
                 stick_at=None, stick_push=(0, 0), run_panel=None, hide=())
_BOSS_DEFAULTS = dict(hp=1.0, phase=1, phases=3, guarded=False, clear=False, escape=None, escape_paused=False,
                      escaping=False, got_away=False, reduce_motion=False, dread=False)   # dread: a Dread of another kind (a Dread Runner): the name is `run.boss.dread_name`
_BOSS_KINDS = ('boss', 'giant', 'dread', 'runner', 'lord', 'twins')
_SIDES = (None, 'right', 'left', 'top', 'bottom')
_PANELS = (None, 'level_up', 'head')
_PIECES = ('clock', 'boss', 'kills', 'slots', 'all')
DASH = '\u2013'          # R9: a dash where a value is not modelled


def state(st=None, S=None):
    """The state with every key filled (dk/HUD-STATE.md). A wrong key or value stops here, by name."""
    st = dict(st or {})
    fx = st.pop('fixture', 'A')
    if fx not in FIXTURES: raise LayoutError(f'HUD fixture must be one of {list(FIXTURES)}, not {fx!r}')
    out = dict(_DEFAULTS); out.update({k: (list(v) if isinstance(v, list) else v) for k, v in FIXTURES[fx].items()})
    known = set(out) | {'device', 'field'}
    for k in st:
        if k not in known: raise LayoutError(f'HUD state has no key {k!r}; the keys are in dk/HUD-STATE.md')
    out.update(st); out['fixture'] = fx
    if out['boss'] is not None:
        b = dict(_BOSS_DEFAULTS); b.update(out['boss'])
        for k in out['boss']:
            if k not in _BOSS_DEFAULTS and k not in ('kind', 'name'): raise LayoutError(f'HUD boss has no key {k!r}')
        if b.get('kind') not in _BOSS_KINDS: raise LayoutError(f'HUD boss kind must be one of {_BOSS_KINDS}')
        if not b.get('name'): raise LayoutError('HUD boss needs a name: a catalogue id')
        if b['kind'] == 'runner' and b['escape'] is None: b['escape'] = 1.0
        out['boss'] = b
    touch = S.is_touch if S is not None else True
    out.setdefault('device', 'touch' if touch else 'keyboard')
    out.setdefault('field', 'ring' if out['boss'] else 'waves')
    for k in ('chest_arrow', 'elite_arrow', 'boss_marker'):
        if out[k] not in _SIDES: raise LayoutError(f'HUD {k} must be one of {_SIDES}')
    for k, allowed in (('guide_arrows', ('on', 'off')), ('damage_numbers', ('off', 'big_hits', 'all')),
                       ('stick', ('hidden', 'floating', 'fixed')), ('stick_size', ('small', 'medium', 'large')),
                       ('field', ('waves', 'ring', 'none')), ('device', ('touch', 'keyboard', 'controller')),
                       ('run_panel', _PANELS)):
        if out[k] not in allowed: raise LayoutError(f'HUD {k} must be one of {allowed}, not {out[k]!r}')
    out['hide'] = tuple(out['hide'] or ())
    for p in out['hide']:
        if p not in _PIECES: raise LayoutError(f'HUD hide takes {_PIECES}, not {p!r}')
    if len(out['weapons']) > 6 or len(out['relics']) > 6: raise LayoutError('the HUD has six weapon and six relic slots')
    return out


def hidden(S, st):
    """What of the HUD is not drawn while a run panel is open, by ruling, plus the state's own 'hide'.
    -> a set of 'clock', 'boss', 'kills', 'slots', or {'all'}.
    run_panel 'level_up': the upright phone loses kills, the slots and the boss's block (correction 14 (a)); on the
    sideways phone nothing of the HUD is drawn (P2-38); the iPad and the computer keep all of it.
    run_panel 'head' (a panel with a head plate: chest, evolution, fusion, the choice): the sideways phone loses the
    clock and the boss's block (P2-1). The upright phone keeps all (P2-2 is not ruled): a writer whose head collides
    with the boss's block there passes hide=('boss',) and says so.
    P2C-165 (c): where a hand draws the build strip the HUD's two slot rows are not drawn, on the iPad and the computer
    as on the upright phone: the hand's writer passes hide=('slots',) there. Where no strip is drawn (the iPad at 125%
    and 150%) the slot rows stay: they are then the only place the build is seen.
    hide=('all',), on any shape: nothing of the HUD is drawn, the Pause box included; .over is empty and .under is the
    field alone (P2C-56 (e): the upright Level up's risen hand)."""
    h = set(st.get('hide') or ()); rp = st.get('run_panel')
    if rp == 'level_up':
        if S.is_upright: h |= {'kills', 'slots', 'boss'}
        elif S.name == 'sideways_phone': h = {'all'}
    elif rp == 'head' and S.name == 'sideways_phone': h |= {'clock', 'boss'}
    return h


# ------------------------------------------------------------------ sizes
# The library's: the type roles, S.pill_h (the row on the iPad and the computer), S.gap, S.pad, S.pause_box, the
# stick. L2's, the upright phone, typed here as ruled: the bar 10, the row 21 from 22 pt under the box's top, kills
# 2 pt under the row, the slots' rows 35 and 62 pt under the row's top, the boss's block 49 pt under it, gaps never
# under 4. The HUD's own (PROPOSAL where no ruling is named), in the order upright, sideways, iPad, computer:
_NAMES = ('upright_phone', 'sideways_phone', 'ipad', 'computer')
_OWN = {
    'xp_h':   (10, 10, 17, 27),      # L2 on the phones; P2C-23 (f) on the iPad and the computer, as painted
    'row_h':  (21, 21, None, None),  # L2; None: S.pill_h
    'hp_w':   (90, 108, 170, 260),   # P2C-23 (d), (f): the health bar as long as painted; on the upright phone 90 is the most, the row gives what is left
    'mark':   (32, 32, 40, 56),      # an edge marker's side
    'boss_w': (None, 300, 420, 760), # the fallback block's bar (dormant: screens/boss_bar.block() is live)
    'boss_h': (16, 16, 20, 26),
}
# The field's scale: px per L in waves and in a boss ring (STATED RULINGS-6 R6; SCREENS-run.md line 10).
_PPL = {'upright_phone': (96.4, 96.4), 'sideways_phone': (96.4, 77.2), 'ipad': (98.5, 81.4), 'computer': (80.0, 64.0)}
# The ring by the kind of fight, in L (STATED ENEMIES-bosses.md section 1; LR145), and each ring's own scale in px per L
# (STATED BALANCE-feel.md, the rings table). The first number of _PPL is the waves; its second is the lord ring.
_RING_L = {'boss': 6, 'giant': 6, 'dread': 6, 'twins': 6, 'lord': 8, 'runner': 9}
_RING_PPL = {'upright_phone': {6: 96.4, 8: 96.4, 9: 96.4}, 'sideways_phone': {6: 79.2, 8: 77.2, 9: 77.2},
             'ipad': {6: 98.5, 8: 81.4, 9: 78.8}, 'computer': {6: 74.2, 8: 64.0, 9: 64.0}}
# The HUD's longest values (P2C-23 (a): the HUD writer's VALUES.md): every shape is laid for these. They are held per
# key in `strings.KEY_LONGEST` (P2C-24, the text tools builder, 2:25 AM MT, Dec 1) and read by `strings.longest`:
# `Level 99`, `200 / 200`, gold `99,999`, kills `99,999`, `+9`. STAND-IN 4 is cured: nothing is typed here.


def slot_size(S):
    """The HUD's slot (P2-8): the library's named value `S.hud_slot` (24, 28, 44, 72)."""
    return S.size('hud_slot')


_OUTLINE_EM = 0.06        # P2C-23 (e), styles.json treatment `outline`: 0.12 em in all, 0.06 em outside the letter
_CLOCK_AIR = 8            # P2C-23 (d): the upright clock's letters keep this much air or more on each side
_PILL_RIM = 9 / 72        # the rim of the kit's `pill.dark.plain`: MEASURED on the piece, 9 px of its 72 over and 9 under (the dark face: rows 9 to 62). Before the switch 13 / 200, on the first `pill.dark`
# The pieces' points, as shares of their height (MEASURED on the pieces, Dec 1, 1:07 PM): the level plate's right point
# (16 px of 58) and the health track's left point (71 px of 130). hud 9: the track's point lies under the plate's body.
_PLATE_POINT = 16 / 58
_TRACK_POINT = 71 / 130
_LEVEL_TAKES = (('plate.level', 58), ('plate.level.h145', 145))          # the level plate's takes and the height each is painted at, px
_CHEST_MARK_H = (30, 26, 39, 56)     # the chest's marker, its height: STATED kit order 3.30 (painted 43 x 30) and SCREENS-run.md (45 x 26 pt, 54 x 39 pt, 87 x 56 px); its width is the piece's own
_CHEST_BODY = (11 + 116) / 2 / 156   # the middle of the marker's body from its blunt end, a share of its length (MEASURED on `marker.chest`: full height from x 11 to 116 of 156)
_ICON_AIR = 6             # P2C-39 (a): on the upright phone an icon keeps this much from its pill's end


def _own(S, k): return _OWN[k][_NAMES.index(S.name)]


def _take(S, takes, h):
    """The take of a kit plate for a drawn height of h pt: the one painted nearest that height in px, by ratio
    (P2C-130 (g)). A take the kit does not hold is not picked."""
    have = []
    for pid, ph in takes:
        try: w.part_size(pid, h=1); have.append((pid, ph))
        except LayoutError: pass
    if not have: raise LayoutError(f'HUD: the kit holds none of {[t[0] for t in takes]}')
    return min(have, key=lambda t: abs(math.log(h * S.k / t[1])))[0]


def _style(S, what, tone=None):
    r = role(S, what)
    if r in ('small', 'fine', 'body'): return 'small_gold' if tone == 'gold' else 'small_bold'
    return style_for(r, 'dark', tone)


def _up(x): return math.ceil(x * 2 - 1e-6) / 2          # up to the next half point


def _longest(S, key, what):
    """The width the longest value of a key asks (P2C-23 (a))."""
    words = strings.longest(key)
    return _up(width_of(S, F(words, 'longest'), role(S, what), _style(S, what)))


class Geo:
    """Every box of the HUD on one shape. Made once per call; it does not depend on the state or the Text size."""


def geo(S):
    S = _S0(S); g = Geo(); g.S = S; b = S.box; pz = S.pause_box; scr = S.screen; cx = scr.cx
    rh = _own(S, 'row_h') or S.pill_h                             # the level row's height: every plate of it
    seal = rh + 2 * round(rh * 0.2)                               # the seal stands a fifth of the row over each edge
    gs = r05(r05(rh / 7) * 2 / 3)                                 # seal to word
    if S.is_upright:
        gi = r05(rh / 7); ih = r05(rh * 0.7)                      # P2C-46 (c), (e): 3 after the icon, the icon 14.5 (P2C-39 (b)'s count)
    else:
        gi = _up(rh / 4)                                          # P2C-46 (c): a quarter of the pill's height, to the half point
        ih = r05(rh * (1 - 2 * _PILL_RIM))                        # P2C-46 (e): the icon as high as the pill's inside
    lvl_w = _longest(S, 'run.hud.level', 'word')
    hp_w = _longest(S, 'run.hud.health', 'value')
    ol = r05(S.drawn(role(S, 'clock')) * _OUTLINE_EM)             # the outline's room round the clock's numerals
    # on the upright phone the clock's box is its letters: the outline stands in the 8 pt of air (P2C-23 (d))
    clock_w = _longest(S, 'run.hud.clock', 'clock') + (0 if S.is_upright else 2 * ol); ch = math.ceil(S.drawn(role(S, 'clock')) * 1.25)
    gold_w = _longest(S, 'run.hud.gold', 'value'); kills_w = _longest(S, 'run.hud.kills', 'value')
    left = b.x if S.is_touch else 20; top = b.y if S.is_touch else 12
    right = pz.x - (4 if S.is_upright else S.gap if S.is_touch else 16)
    g.xp = Box(left, top, (right if S.is_touch else scr.w - 20) - left, _own(S, 'xp_h'))
    if S.is_upright:
        ry = b.y + 22                                             # L2: the row y 82 to 103
        # P2C-39 (a): a word or a number keeps 0.4 of the row from its plate's end, to the half point under (8); an icon 6
        p = math.floor(rh * 0.4 * 2) / 2; pi = _ICON_AIR; val_w = gold_w
    else:
        ry = g.xp.y1 + 4 if S.is_touch else r05(pz.cy - seal / 2) - round(rh * 0.2)
        p = r05(rh * 0.4); pi = p; val_w = max(gold_w, kills_w)
    g.row = (ry, rh); rcy = ry + rh / 2; g.pad = p; g.icon_pad = pi; g.gi = gi; g.gs = gs; g.icon_h = ih; g.ol = ol
    g.seal = Box(left, rcy - seal / 2, seal, seal)
    g.level_in = Box(g.seal.x1 + gs, ry, lvl_w, rh)               # P2C-23 (b): the plate ends after `Level 99`
    g.plate = Box.ltrb(g.seal.cx, ry, g.level_in.x1 + p, ry + rh)
    g.pill_w = pi + ih + gi + val_w + p                           # P2C-39 (c): the air at the pill's end; one width, the longest value's
    hw = _own(S, 'hp_w')
    if S.is_upright:                                              # P2C-23 (d), P2C-39 (b): what the row leaves, up to the painted 90
        hw = min(hw, math.floor(((right - g.pill_w) - g.plate.x1 - clock_w - 2 * _CLOCK_AIR) * 2) / 2)
    if hw < hp_w + 2 * p: raise LayoutError(f'HUD on {S.name}: the health bar ({hw:g}) does not hold its longest value ({hp_w + 2 * p:g})')
    g.health = Box(g.plate.x1, ry, hw, rh)                        # what is seen of the bar: its numerals stand in it
    # hud 9: the track's left end under the plate. Since the kit switch both pieces end in a point: the track's own
    # point (0.546 of the row) lies wholly under the plate's body, which ends 0.276 of the row before the plate's tip
    g.health_track = Box.ltrb(g.plate.x1 - _up(rh * (_PLATE_POINT + _TRACK_POINT)), ry, g.health.x1, ry + rh)
    # The lead's word of 2:57 AM MT, Dec 2 (goes into P2C-194): like pictures in a row with gaps under 4 pt stand on
    # whole points with whole gaps, since a browser draws every box on whole points (round 3: the sideways phone's
    # gaps of 2.5 were drawn 3, 2, 3, 2, 3). The gaps are whole, a half upward: 2, 2, 4 pt, 6 px between slots
    # (2.5 and 3.5 before on the sideways phone and the iPad) and 4 pt, 6 pt, 9 px between the two rows (3.5, 5.5).
    sl = slot_size(S); sg = math.floor(sl / 12 + 0.5); rg = math.floor(sl / 8 + 0.5)
    if S.is_upright:
        g.gold = Box(right - g.pill_w, ry, g.pill_w, rh)
        g.kills = Box(g.gold.x, ry + rh + 2, g.pill_w, rh)        # L2: y 105 to 126, under gold
        between = (g.gold.x - g.health.x1 - clock_w) / 2          # the clock's air: 8 or more on each side
        if between < _CLOCK_AIR - 0.01: raise LayoutError(f'HUD on {S.name}: the level row leaves {between:g} pt of air beside the clock; {_CLOCK_AIR} is the least')
        g.clock = Box(r05(g.health.x1 + between), r05(rcy - ch / 2), clock_w, ch)
        sy = ry + 35                                              # L2: y 117 and 144
        rows_y = (sy, ry + 62)
    else:
        g.kills = Box(right - g.pill_w, ry, g.pill_w, rh)
        g.gold = Box(g.kills.x - S.gap - g.pill_w, ry, g.pill_w, rh)
        g.clock = Box(r05(cx - clock_w / 2), r05(rcy - ch / 2), clock_w, ch)
        sy = g.seal.y1 + S.gap; rows_y = (sy, sy + sl + rg)
    g.slots = [[Box(left + i * (sl + sg), y, sl, sl) for i in range(6)] for y in rows_y]
    g.slot_block = union(g.slots[0] + g.slots[1])
    # the sparks beside the clock: the three wide shapes only (P2-15)
    fh = r05(S.drawn(role(S, 'clock')) / 2); fw = w.part_size('timer.flourish', h=fh)[0]         # the piece's own proportion (200 by 99 px)
    g.sparks = None if S.is_upright else (Box(g.clock.x - S.gap - fw, r05(g.clock.cy - fh / 2), fw, fh),
                                          Box(g.clock.x1 + S.gap, r05(g.clock.cy - fh / 2), fw, fh))
    for a, c in ((g.health, g.sparks[0] if g.sparks else g.clock), (g.sparks[1] if g.sparks else g.clock, g.gold)):
        if a.x1 > c.x + 0.01: raise LayoutError(f'HUD on {S.name}: {a.list()} runs into {c.list()}')
    g.level_row = Box.ltrb(left, ry, max(g.gold.x1, g.kills.x1), ry + rh)
    g.stays = union([g.xp, g.seal, g.level_row, g.clock, pz])     # what the upright Level up leaves drawn (14 (a))
    g.top = union([g.xp, g.seal, g.plate, g.health, g.slot_block, g.clock, g.gold, g.kills, pz])
    # the rider: the middle of the screen
    ppl = _PPL[S.name]; g.ppl = ppl
    g.rider_c = (scr.cx, scr.cy)
    L = ppl[0] / S.k; rw = r05(1.75 * L); rhh = r05(rw * 401 / 515)
    g.rider_art = Box(r05(scr.cx - rw / 2), r05(scr.cy - rhh * 0.62), rw, rhh)
    g.mount_bar = Box(r05(scr.cx - rw * 0.3), g.rider_art.y1 + (3 if S.is_touch else 4), r05(rw * 0.6), 5 if S.is_touch else 7)
    g.rider = union([g.rider_art, g.mount_bar]).outset(S.gap)
    # the boss's zone: where its block may stand, the top edge fixed, the height open down to the rider
    if S.is_upright:
        g.zone = Box.ltrb(g.slot_block.x1 + S.gap, ry + 49, b.x1, g.rider.y - S.gap)          # L2: from y 131, right of the slots
    else:
        half = cx - (g.slot_block.x1 + S.gap)
        g.zone = Box.ltrb(r05(cx - half), g.clock.y1 + r05(S.gap / 4), r05(cx + half), g.rider.y - S.gap)
    g.caption_x = (b.x, b.x1) if S.is_upright else (g.zone.x, g.zone.x1)
    g.field = Box.ltrb(0, g.top.y1, scr.w, scr.h)
    g.steer = Box.ltrb(0, r05(scr.h * 0.6), scr.w, scr.h) if S.is_phone else None
    # the fixed ring (R5): its centre 103 pt inside the box's bottom edge; mid-width upright, 103 pt in from the left elsewhere
    if S.is_touch:
        c = (b.cx, b.y1 - 103) if S.is_upright else (b.x + 103, b.y1 - 103)
        g.stick_c = c; g.stick = Box(c[0] - S.stick_l / 2, c[1] - S.stick_l / 2, S.stick_l, S.stick_l)
        g.thumb = (r05(scr.w * 0.3), r05(scr.h * 0.8)) if S.is_upright else (r05(scr.w * 0.2), r05(scr.h * 0.72))
    else:
        g.stick_c = None; g.stick = None; g.thumb = None
    # the names modules written before Part 2 read
    g.t = dict(xp_h=g.xp.h, seal=seal, plate_h=rh, hp_w=g.health.w, hp_h=rh, slot=sl, slot_gap=sg, row_gap=rg, pill_h=rh,
               pad=p, gap=gi, mark=_own(S, 'mark'))
    return g


# ------------------------------------------------------------------ the boss's block
def _boss_mod():
    try:
        import importlib
        return importlib.import_module('screens.boss_bar')
    except ImportError:
        return None


_PLAIN_BOSS = dict(_BOSS_DEFAULTS, kind='lord', name='enemy_la1_castellan_vane')


def _has_under(S, boss):
    return bool(boss['guarded'] or boss['clear'] or boss['kind'] in ('runner', 'twins', 'lord'))


def _own_block(S, zone, boss):
    """This module's own block in the zone: dormant, drawn only if screens/boss_bar has no block()."""
    nm = _boss_words(boss); r = role(S, 'boss_name'); pad = S.pad
    nw = _up(width_of(S, nm, r))
    bh = _own(S, 'boss_h'); ox, oy = (8, 6) if S.is_touch else (11, 8)
    if S.is_upright:
        lines = 1 if nw <= zone.w - 2 * pad else 2
        name = Box(zone.x, zone.y, zone.w, math.ceil(S.line_h(r, lines)) + S.pad_s)
        bar = Box(zone.x + ox, name.y1 + oy, zone.w - 2 * ox, bh)
    else:
        lines = 1; bw = min(_own(S, 'boss_w'), zone.w - 2 * ox); pw = min(zone.w, max(nw + 2 * pad, bw / 2))
        name = Box(r05(zone.cx - pw / 2), zone.y, pw, math.ceil(S.line_h(r)) + S.pad_s)
        bar = Box(r05(zone.cx - bw / 2), name.y1 + oy, bw, bh)
    band = bar.outset(ox, oy)
    under = Box(band.x, band.y1 + 2, band.w, S.pill_h)
    return dict(name=name, bar=bar, band=band, under=under, lines=lines,
                all=union([name, band, under] if _has_under(S, boss) else [name, band]))


def block(S, boss=None, g=None):
    """The boxes of the boss's block for one boss (None: a lord with a one-line name): name, bar, band, under, all."""
    St = S; S = _S0(S); g = g or geo(S); boss = dict(_PLAIN_BOSS if boss is None else boss)
    f = getattr(_boss_mod(), 'block', None)
    if f is None: return _own_block(S, g.zone, boss)
    bl = f(St, g.zone, boss)          # the true shape: `{boss} got away.` is a sentence and grows (LR327 (1), P2-5); the boss writer holds the rest still
    return {k: (bl[k] if isinstance(bl, dict) else getattr(bl, k)) for k in ('name', 'bar', 'band', 'under', 'all')}


def deepest_boss(S):
    """The boss's block at its deepest on this shape (a name on two lines, the bar, the tags): its 'all' box."""
    St = S; S = _S0(S); g = geo(S); f = getattr(_boss_mod(), 'deepest', None)
    if f is not None:
        d = f(St, g.zone); return d if isinstance(d, Box) else (d['all'] if isinstance(d, dict) else d.all)
    return block(St, state({'fixture': 'deep'}, S)['boss'], g)['all']


ROOMS = ('top', 'pause', 'boss_zone', 'boss_name', 'boss_bar', 'boss_band', 'under_bar', 'boss', 'warning', 'caption',
         'field', 'rider', 'stick', 'steer', 'clock', 'slots', 'gold', 'kills', 'level', 'health', 'xp', 'level_row', 'stays')


def rooms(S, st=None):
    """The rooms the HUD gives out, each a Box in the shape's unit (dk/HUD-STATE.md sections 4 and 11). They are the
    same at every Text size, but the boss's rooms and 'caption' where the boss writer's block grows (`{boss} got
    away.` is a sentence). The boss's rooms follow the state's boss (its name may take two lines on the upright
    phone); with no boss they are a lord's with a one-line name. 'stick' and 'steer' are None where the
    shape has none.
    top: the HUD's block with no boss, Pause box included. pause: S.pause_box.
    level_row: the level row as L2 rules it (level, health, clock, gold), its foot the row's foot.
    stays: all that the upright Level up leaves drawn: experience bar, seal, level row, clock, Pause box.
    boss_zone: where the boss's block may stand, its top fixed, its foot the rider's top.
    boss_name, boss_bar, boss_band, under_bar, boss: the block's boxes for this state (screens/boss_bar.block()).
    warning: where banner.danger goes. caption: from under what the state draws down to the rider.
    field: the screen under the HUD's lowest edge with no boss. rider: the rider, mount and mount bar with a margin."""
    St = S; S = _S0(S); g = geo(S); st = state(st, S); boss = st['boss']; bl = block(St, boss, g)
    hid = hidden(S, st)
    if not boss or hid & {'boss', 'all'}: above = g.top.y1 if S.is_upright else g.clock.y1
    else: above = bl['all'].y1
    caption = Box.ltrb(g.caption_x[0], above + S.gap, g.caption_x[1], max(above + S.gap, g.rider.y - S.gap))
    warning = g.zone if S.is_upright else Box(g.zone.x, g.zone.y, g.zone.w, block(St, None, g)['all'].h)
    return {'top': g.top, 'pause': S.pause_box, 'boss_zone': g.zone, 'boss_name': bl['name'], 'boss_bar': bl['bar'],
            'boss_band': bl['band'], 'under_bar': bl['under'], 'boss': bl['all'], 'warning': warning, 'caption': caption,
            'field': g.field, 'rider': g.rider, 'stick': g.stick, 'steer': g.steer, 'clock': g.clock, 'slots': g.slot_block,
            'gold': g.gold, 'kills': g.kills, 'level': g.plate, 'health': g.health, 'xp': g.xp, 'level_row': g.level_row,
            'stays': g.stays}


# ------------------------------------------------------------------ small pieces
def _t(S, box, words, what, **kw):
    kw.setdefault('kind', 'read'); r = role(S, what); tone = kw.pop('tone', None)
    if kw.get('style'): pass                                   # a style of the tool's, named by the caller
    elif r == 'small': kw['style'] = 'small_gold' if tone == 'gold' else 'small_bold'
    elif tone and tone != 'plain': kw['tone'] = tone          # a number is cream as it stands: no 'plain' tone
    e = text(S, box, words, r, **kw); e['scales'] = False          # LR336: nothing in the HUD grows with Text size
    return e


def _clock_style():
    from .el import STYLES
    return 'hud_clock_outline' if 'hud_clock_outline' in STYLES else None


def _count_style(): return 'hud_count_outline'


def _chip(S, g, room, words, icon, tone=None, name='pill'):
    """A dark pill as wide as its room, which holds the longest value: the icon at its left, the number right after
    it (P2C-39 (c): both numbers start at one x on every shape; the air stands at the pill's end)."""
    p = g.pad; pi = g.icon_pad; ih = g.icon_h
    # P2C-41 (e): a readout in a row wears the plain pill (no rivets); its take by the drawn height (P2C-130 (g))
    return [part(room, w.pill_plate(S, room.h, plain=True), name=f'{name} plate', role='read'),
            part(Box(room.x + pi, r05(room.cy - ih / 2), ih, ih), icon, name=f'{name} icon'),
            _t(S, Box.ltrb(room.x + pi + ih + g.gi, room.y, room.x1 - p, room.y1), words, 'value', tone=tone, align='left', name=name)]


# MEASURED on the kit's picture `frame.ready.frame.webp` (Dec 1, 8:44 PM MT; alpha over 128): the canvas is 352 by
# 346 px; the double frame's body runs x 0 to 328 and y 28 to 346; the rest is the reach of the piece's own corner spark.
_READY_PX = (352, 346, 328, 28)
# The piece's own spark, MEASURED on the same picture (Dec 1, 9:16 PM MT): four points, its centre at x 312, y 41 px,
# its points 40.5 px from the centre, its waist 12 px out on each diagonal. The lead's word of 9:12 PM MT: P2-30's
# five-pointed star (`pips`, `star filled`) is laid so that it covers the spark whole, its centre on the spark's
# centre, then moved by the least that hides the last tip, and it is not grown. Counted on the two pictures' own
# alpha at the four shapes: with the star's box centred on the spark and moved down by 0.07 of its side nothing of
# the spark shows; at 0.04 and at 0.08 a tip does, and above 0.08 it grows fast. The box stands on the half point as
# every box does: across to the nearest, down to the half point above, never below. What then shows, counted the
# same way: under a quarter of one pixel on the upright phone and the iPad, a tenth on the sideways phone, nothing
# on the computer.
_READY_SPARK = (312, 41, 0.07)


def _slot(S, g, box, item, ready, name):
    # P2C-57, P2C-67 (f): the slot and its five rank marks are the library's (`w.slot(..., rank=, hud=True)`): one
    # drawing for the HUD, the Level up's strip, the Pause and the Resume card; the HUD's own slot piece by its hook.
    if item is None: return [w.slot(S, box, name=name, hud=True)]
    pid, rank = item
    # P2C-166 (b): a final form (rank None) shows its own icon, no rank marks, and is never ready for anything.
    # P2C-179 (a), P2C-190 (h): its slot is the kit's `slot.hud.final`, by the library's hook (the twenty-second stamp).
    out = [w.slot(S, box, art.path(pid), rank=rank, name=name, hud=True, final=rank is None)]
    if ready and rank is not None:
        # P2-30: on every shape the gold double frame and a corner star, no word. The key run.hud.ready stays for a
        # screen reader. The frame is a fixed piece laid whole: its box stays square, centred on the slot, and where
        # the slot stands on the design box's edge the whole frame is drawn smaller; it is never cut.
        # Round 2's pictures (seen 8:44 PM MT, Dec 1): the kit's picture carries its own corner star, and the frame's
        # body does not fill its canvas (_READY_PX). Laid in a square box on the slot, the body stood left and low and
        # its right rail cut the fifth rank mark. So the body, not the canvas, is centred on the slot, and the corner
        # star (P2-30's, at its ruled size, 3/8 of the slot) lies on the piece's own spark and hides it (_READY_SPARK).
        cw, ch, bw, bt = _READY_PX
        if w.part_size('frame.ready', w=cw) != (cw, ch):
            raise LayoutError(f'frame.ready is no longer {cw} by {ch} px: measure its body again (_READY_PX in dk/hud.py)')
        # Round 3's pictures (seen 2:05 AM MT, Dec 2): the browser draws a picture's box on whole points (each edge to
        # the nearest whole point, a half upward; MEASURED on the four shapes with the star taken off). A frame laid on
        # half points was so drawn up to 0.6 pt from where it was reckoned, and on the upright phone the dark rim of the
        # piece's own star showed left of the corner star's top point. Frame and star are laid on whole points, reckoned
        # from the slot as it is drawn; the star's side is 3/8 of the slot, cut down to a whole point, never grown.
        d = S.box; rn = lambda v: math.floor(v + 0.5)
        x0, y0, x1, y1 = rn(box.x), rn(box.y), rn(box.x1), rn(box.y1); cx, cy = (x0 + x1) / 2, (y0 + y1) / 2      # the slot as drawn
        out_ = max(1, rn((x1 - x0) / 24)); bh = (ch - bt) / bw
        half = min((x1 - x0) / 2 + out_, cx - d.x, (d.x1 - cx) / (2 * cw / bw - 1),
                   (cy - d.y) / (bh + 2 * bt / bw), (d.y1 - cy) / bh)
        k = 2 * half / bw; fw = rn(cw * k); fh = rn(fw * ch / cw); kx, ky = fw / cw, fh / ch
        fx = rn(cx - bw / 2 * kx); fy = rn(cy - (bt + (ch - bt) / 2) * ky)
        fx = max(math.ceil(d.x), min(fx, math.floor(d.x1) - fw)); fy = max(math.ceil(d.y), min(fy, math.floor(d.y1) - fh))
        fb = Box(fx, fy, fw, fh)
        out.append(part(fb, 'frame.ready', name=f'{name} ready frame', floor=False))
        sx, sy, down = _READY_SPARK; s = math.floor(box.w * 3 / 8)
        px = fb.x + sx * kx; py = fb.y + sy * ky
        out.append(part(Box(rn(px - s / 2), rn(py - s / 2 + down * s), s, s), 'pips', state='star filled', name=f'{name} ready star'))
    return out


def health_plate_size(S):
    """(width, height) of health_plate() on this shape: the HUD's own bar as it is seen beside the level plate."""
    g = geo(S); return (g.health.w, g.health.h)


def health_plate(S, st=None, x=None, y=None, width=None, g=None, _lap=0):
    """The health bar with its numerals as a piece of its own, at the HUD's size: its box is (x, y) plus
    health_plate_size(S), or `width` wide. st: the HUD's state (hp, max_hp). -> a list with .b, its box.
    The Level up's rail on the sideways phone stands it under the counter (P2-38); nothing in it grows."""
    from .chrome import Els
    S = _S0(S); g = g or geo(S); st = state(st, S) if not (isinstance(st, dict) and 'fixture' in st and 'hide' in st) else st
    b = g.health if x is None else Box(x, y, width or g.health.w, g.health.h)
    out = Els(); out.b = b
    dash = st['hp'] is None or st['max_hp'] is None
    share = 0.0 if dash or not st['max_hp'] else max(0.0, min(1.0, st['hp'] / st['max_hp']))
    track = Box.ltrb(b.x - _lap, b.y, b.x1, b.y1)
    # hud 9: where the bar's left end lies under the level plate, zero is the plate's visible edge
    # (the fill is cut to the track's well by the tool: 0 is the well's left tip, 1 its right tip; the share is laid
    # from the bar's seen left end, b.x, to the well's right tip, so a full bar is full to its point)
    wl = w.bar_well(S, track, 'bar.health.track'); x0 = max(b.x, wl.x)
    out.append(w.bar(S, track, (x0 + share * (wl.x1 - x0) - wl.x) / wl.w if share and wl.w > 0 else 0.0, track='bar.health.track', fill='bar.fill.red', name='health bar'))
    hw = F(DASH, 'health: not modelled (R9)') if dash else K('run.hud.health', hp=num(st['hp']), max_hp=num(st['max_hp']))
    # P2C-58 (3:55 AM, Dec 1): the numerals outlined, in the tool's cream outlined style, on all four shapes. Why: on
    # the painted red of P2C-47 (f) (#e00c08) plain cream numerals read 4.22 to 1 at `small` Bold on the phones, under
    # the floor's 4.5. The outline (0.06 em outside the letter) stands in the air at the bar's ends, as the clock's does.
    out.append(_t(S, b.inset(g.pad, 0), hw, 'value', style=_clock_style(), name='health'))
    return out


# ------------------------------------------------------------------ the field (a stand-in: no HUD-free field is painted)
_TILE = ('art/field_upright_phone.jpg', (0, 1400, 1179, 800), 96.4)      # a piece of that picture with no HUD, rider or fence in it
_FOES = (('enemy_la1_boar_raider', -3.3, -2.2), ('enemy_la1_camp_looter', -2.2, -3.6), ('enemy_la1_brigand_crossbowman', 3.4, -3.0),
         ('enemy_la1_siege_sapper', 2.6, 1.9), ('enemy_la1_boar_raider', -3.8, 1.6), ('enemy_la1_camp_looter', 1.2, -4.6),
         ('enemy_la1_ironclad_captain', -1.4, 3.4), ('enemy_la1_boar_raider', 4.3, -0.6))
# Sample hits. PROPOSAL: the plan gives no fixture; the numbers are Greatsword and Knight's Lance hits of the
# illustrative build, written as free numbers and marked as samples in the report.
_HITS_ALL = ((0, '18'), (1, '18'), (2, '22'), (3, '18'), (4, '22'), (6, '18'))
_HITS_BIG = ((5, '164'), (7, '96'))


def _field(S, g, st):
    if st['field'] == 'none': return []
    scr = S.screen; ring_on = st['field'] == 'ring'
    ring_l = _RING_L.get((st['boss'] or {}).get('kind'), 8)             # no boss in the ring yet (the warning): the lord's
    ppl = _RING_PPL[S.name][ring_l] if ring_on else g.ppl[0]; L = ppl / S.k
    path, (cx0, cy0, cw, ch), src_ppl = _TILE
    tw = r05(cw * ppl / src_ppl / S.k); th = r05(ch * ppl / src_ppl / S.k)
    x0 = scr.cx - tw / 2; y0 = scr.cy - th / 2; kids = []
    for j in range(-math.ceil((y0) / th) , math.ceil((scr.h - y0) / th)):
        for i in range(-math.ceil(x0 / tw), math.ceil((scr.w - x0) / tw)):
            tb = Box(r05(x0 + i * tw), r05(y0 + j * th), tw, th)
            if tb.x1 <= 0 or tb.y1 <= 0 or tb.x >= scr.w or tb.y >= scr.h: continue
            fx, fy = i % 2, j % 2
            kids.append(picture(tb.outset(0.5), path, name=f'field tile {i} {j}', fit='stretch', crop=[cx0, cy0, cw, ch],
                                flip='h' if fx and not fy else 'v' if fy and not fx else None,
                                rotate=180 if fx and fy else None))
    c = g.rider_c
    def body(pid, dx, dy, tall, name):
        iw, ih = art.info(pid)['size']; h = r05(tall * L); bw = r05(h * iw / ih)
        bx = Box(r05(c[0] + dx * L - bw / 2), r05(c[1] + dy * L - h), bw, h)
        return [ellipse(Box(bx.x + bw * 0.1, bx.y1 - bw * 0.16, bw * 0.8, bw * 0.3), 'rgba(0,0,0,.28)', name=f'{name} shadow'),
                picture(bx, art.path(pid, S=S, box=bx), name=name, fit='contain')], bx
    hits = []
    if ring_on:
        rx, ry = ring_l * L, ring_l * L * 0.6          # the ring of this kind of fight; drawn as a line, seen from above at a slant
        rb = Box(r05(c[0] - rx), r05(c[1] - ry), r05(2 * rx), r05(2 * ry))
        kids.append(ring(rb, 'rgba(60,40,20,.55)', 6 if S.is_touch else 8, name='boss ring (stand-in line; art owed: the field)'))
        kids.append(ring(rb.inset(2 if S.is_touch else 3), 'rgba(214,180,110,.75)', 2, name='boss ring line'))
        boss = st['boss']
        if boss and boss['kind'] == 'runner':          # STATED ENEMIES-bosses.md line 540: two gates on opposite sides, barred gaps
            gw = r05(1.6 * L); gh = max(6, r05(0.3 * L))
            for side, gx in (('left', rb.x), ('right', rb.x1)):
                gb = Box(r05(gx - gw / 2), r05(c[1] - gh / 2), gw, gh)
                if gb.x1 > 0 and gb.x < scr.w:
                    kids.append(rect(gb, 'rgba(20,16,12,.8)', name=f'Runner gate mark, {side} (stand-in; art owed: the field)', radius=2,
                                     stroke='rgba(214,180,110,.85)', stroke_w=1))
        if boss and not boss.get('got_away') and not st['boss_marker']:          # a marker says the boss is off the screen
            tall = 4.1 if boss['kind'] == 'lord' else 3.0 if boss['kind'] in ('giant', 'dread', 'twins') else 2.4
            bk, bbx = body(boss['name'], 2.9, 0.9, tall, 'the boss'); kids += bk
            if st['damage_numbers'] != 'off': hits.append((bbx, '164', True))
    else:
        # the stand-in foes stay in the open field: none under the HUD, and room for a number over the highest
        roof = (g.top.y1 if S.is_upright else g.clock.y1) + S.gap + math.ceil(S.drawn(role(S, 'big_hit')) * 1.25)
        sy = min(1.0, (c[1] - roof - 1.25 * L) / (4.6 * L))
        for n, (pid, dx, dy) in enumerate(_FOES):
            fk, fb = body(pid, dx, dy * sy if dy < 0 else dy, 1.25, f'foe {n + 1}'); kids += fk
            if st['damage_numbers'] == 'all':
                for i, v in _HITS_ALL:
                    if i == n: hits.append((fb, v, False))
            if st['damage_numbers'] in ('all', 'big_hits'):
                for i, v in _HITS_BIG:
                    if i == n: hits.append((fb, v, True))
    ra = g.rider_art
    kids.append(ellipse(Box(ra.x + ra.w * 0.12, ra.y1 - ra.w * 0.14, ra.w * 0.76, ra.w * 0.24), 'rgba(0,0,0,.3)', name='rider shadow'))
    kids.append(picture(ra, art.path('mount_destrier', S=S, box=ra), name='rider on the Destrier', fit='contain'))
    if st['mount_bar']:
        share = 0.0 if not st['max_hp'] else max(0.0, min(1.0, (st['hp'] or 0) / st['max_hp']))
        mb = g.mount_bar
        kids.append(rect(mb, 'rgba(12,9,6,.85)', name='mount health bar track', radius=1))
        kids.append(rect(Box(mb.x + 1, mb.y + 1, r05((mb.w - 2) * share), mb.h - 2), '#c8262a', name='mount health bar fill'))
    for bx, v, big in hits:
        hr = role(S, 'big_hit' if big else 'hit'); hh = math.ceil(S.drawn(hr) * 1.25)
        hw = math.ceil(width_of(S, F(v, 'hit'), hr, _style(S, 'big_hit' if big else 'hit'))) + 4
        hb = Box(r05(bx.cx - hw / 2), r05(bx.y - hh + 2), hw, hh)
        if ring_on: hb = Box(r05(bx.x1 - hw * 0.2), r05(bx.y + bx.h * 0.3), hw, hh)          # beside the boss, clear of its bar
        hb = Box(min(max(hb.x, S.box.x + 3), S.box.x1 - hw - 3), min(max(hb.y, S.box.y), S.box.y1 - hh), hw, hh)
        kids.append(rect(hb.outset(3, 0), 'rgba(12,9,6,.62)', name=f'damage number {v} shade', radius=r05(hh / 2)))
        kids.append(_t(S, hb, F(v, f'damage number, a sample {"big hit" if big else "hit"}'), 'big_hit' if big else 'hit',
                       tone='gold' if big else None, kind=None, name=f'damage number {v}'))
    return [group(scr, kids, 'the field (stand-in: tiles of the Round 5 field, no HUD-free field is painted; art owed: the field)', bleed=True)]


# ------------------------------------------------------------------ the boss's block, drawn (screens/boss_bar's; this module's only as a dormant fallback)
def _span_fill(bar):
    """A bar pinned `span_top` grows with the window, and its fill must grow with it. A fill with "well": true lies
    at its track's whole box, and the tool gives it that box where the layout names none (compose.py, the `well`
    branch); a box written here at the design width stops the window view (`with "well": true the fill lies at its
    track's whole box`, MEASURED by the Title writer, Dec 1, 4:26 PM MT). So the fill of a span names no box. The
    picture in the design window is the same."""
    for c in bar.get('children', []):
        if c.get('well'): c.pop('box', None)
    return bar


def _boss_words(boss):
    if boss['kind'] == 'dread' or boss.get('dread'): return K('run.boss.dread_name', base_boss=N(boss['name']))
    return K('run.boss.bar_name', boss=N(boss['name']))


def _own_boss_bar(S, g, boss, bl):
    """The block as this module draws it: used while screens/boss_bar.py has no block(S, zone, boss)."""
    out = []; nm = _boss_words(boss); lord = boss['kind'] == 'lord'; nb = bl['name']; bb = bl['bar']; u = bl['under']
    if boss['got_away']:
        out.append(w.caption(S, nb, K('run.boss.escaped', boss=N(boss['name'])), lines=1))
    else:
        out.append(part(nb, 'plate.pointed', name='boss name plate', role='read'))
        room = nb.inset(S.pad, 0) if S.is_upright else Box(g.zone.x + S.pad, nb.y, g.zone.w - 2 * S.pad, nb.h)          # the plate hugs the name; the longest holds in the zone
        out.append(_t(S, room, nm, 'boss_name', name='boss name', lines=bl.get('lines', 1)))
    if boss['kind'] == 'dread': out.append(part(bl['band'], 'bar.boss.dread', name='Dread band'))
    marks = [(i + 1) / boss['phases'] for i in range(boss['phases'] - 1)] if lord else []
    hp = 0.0 if (boss['clear'] or boss['got_away']) else boss['hp']
    out.append(w.bar(S, bb, hp, track='bar.boss.track', fill='bar.fill.red', name='boss health bar'))
    nw_, nh_ = r05(bb.h / 4), r05(bb.h * 1.35)
    for m in marks:
        out.append(part(Box(r05(bb.x + bb.w * m - nw_ / 2), r05(bb.cy - nh_ / 2), nw_, nh_), 'bar.boss.notch', name=f'phase notch {m:.2f}'))
    if boss['kind'] == 'twins':
        out.append(part(Box(r05(bb.cx - nw_ / 2), r05(bb.cy - nh_ / 2), nw_, nh_), 'bar.boss.twin', name='twin divider'))
    row = Box(bb.x, u.y, bb.w, u.h)
    if boss['clear']:
        out.append(_t(S, row, K('run.boss.stage_clear'), 'under', name='under bar: level clear'))
    elif boss['kind'] == 'runner' and not boss['got_away']:
        eh = r05(bb.h / 2); eb = Box(bb.x, u.y, bb.w, eh)
        out.append(w.bar(S, eb, boss['escape'] or 0.0, track='bar.escape.track', fill='bar.fill.gold', name='escape bar'))
        if boss['escaping'] or boss['escape_paused']:
            out.append(_t(S, Box.ltrb(bb.x, eb.y1, bb.x1, u.y1), K('run.boss.escape'), 'under', tone='plain', name='under bar: escaping'))
    elif boss['kind'] == 'twins':
        out.append(_t(S, row, K('run.boss.twin_label'), 'under', tone='plain', name='under bar: twins'))
    elif lord:
        if boss['guarded']: out.append(_t(S, row, K('run.boss.phase_break'), 'under', align='left', name='under bar: guarded'))
        out.append(_t(S, row, K('run.boss.phase', phase=boss['phase'], phases=boss['phases']), 'under', tone='plain',
                      align='right', name='boss phase'))
    return out


def _boss_bar(S, g, st, R, bl):
    mod = _boss_mod()
    if getattr(mod, 'block', None) is None or getattr(mod, 'boss_bar', None) is None: return _own_boss_bar(_S0(S), g, st['boss'], bl)
    return mod.boss_bar(S, R, dict(st['boss']))


# ------------------------------------------------------------------ edge markers (LR83; the chest's: the kit's `marker.chest`; the elite's and the boss's: one backing by code)
def _marker(S, g, side, kind, slot, boss_y1):
    m = _own(S, 'mark'); b = S.box if S.is_touch else S.screen.inset(20); scr = S.screen
    step = m + S.gap; off = (slot - 1) * step
    top_y = boss_y1 + S.gap
    if side == 'right': bx = Box(b.x1 - m, max(scr.cy - m / 2 + off, top_y if S.is_upright else g.top.y1 + S.gap), m, m)
    elif side == 'left': bx = Box(b.x, max(scr.cy - m / 2 + off, g.slot_block.y1 + S.gap), m, m)
    elif side == 'top':                    # away from the rider's column: upright under the boss's rooms, else right of them
        if S.is_upright: bx = Box(r05(scr.w * 0.72 - m / 2), top_y, m, m)
        else: bx = Box(g.zone.x1 + S.gap + off - step, g.gold.y1 + S.gap, m, m)
    else: bx = Box(scr.cx - m / 2 + off, b.y1 - m, m, m)
    if kind == 'chest':
        # the kit's `marker.chest` (order 3.30): a gold-rimmed plate with a point, a fixed piece laid whole at its own
        # proportion; its point toward the screen's edge; the chest in its body. No arrow: the point is the arrow.
        mh = _CHEST_MARK_H[_NAMES.index(S.name)]; mw = w.part_size('marker.chest', h=mh)[0]
        if side in ('left', 'right'):
            tb = Box(bx.x1 - mw if side == 'right' else bx.x, r05(bx.cy - mh / 2), mw, mh)
            cc = (tb.x + _CHEST_BODY * mw if side == 'right' else tb.x1 - _CHEST_BODY * mw, tb.cy)
            plate = part(tb, 'marker.chest', name='chest marker plate', flip='h' if side == 'left' else None)       # the piece points right
        else:                                 # turned: the checks read the upright box round the turned corners (SCHEMA: rotate)
            tb = Box(r05(bx.cx - mh / 2), bx.y if side == 'top' else bx.y1 - mw, mh, mw)
            cc = (tb.cx, tb.y1 - _CHEST_BODY * mw if side == 'top' else tb.y + _CHEST_BODY * mw)
            plate = part(Box(tb.cx - mw / 2, tb.cy - mh / 2, mw, mh), 'marker.chest', name='chest marker plate', rotate=270 if side == 'top' else 90)
        ch = r05(mh * 0.6)
        return group(tb, [plate, picture(Box(r05(cc[0] - ch / 2), r05(cc[1] - ch / 2), ch, ch), art.path('chest_ordinary'), name='chest mark', fit='contain')],
                     f'chest edge marker, {side}', role='read')
    rot = {'top': 0, 'right': 90, 'bottom': 180, 'left': 270}[side]          # the kit's guide arrow points up
    ih = r05(m * 0.5)
    kids = [rect(bx, 'rgba(20,16,12,.82)', name=f'{kind} marker backing', radius=r05(m * 0.2), stroke='rgba(214,180,110,.85)', stroke_w=1)]
    # the mark, away from the edge; the arrow, at the edge
    ax = {'right': (0.5, 0.0), 'left': (-0.5, 0.0), 'top': (0.0, -0.5), 'bottom': (0.0, 0.5)}[side]
    if kind == 'elite':
        kids.append(el(bx.centre(ih, ih), 'elite guide arrow', icon='icon.guide_arrow', icon_h=ih, rotate=rot or None))
    else:
        s2 = r05(m * 0.44)
        mk = Box(r05(bx.cx - ax[0] * m * 0.45 - s2 / 2), r05(bx.cy - ax[1] * m * 0.45 - s2 / 2), s2, s2)
        ar = Box(r05(bx.cx + ax[0] * m * 0.5 - s2 * 0.4), r05(bx.cy + ax[1] * m * 0.5 - s2 * 0.4), r05(s2 * 0.8), r05(s2 * 0.8))
        kids.append(part(mk, 'icon.boss_skull', name='boss mark'))
        kids.append(el(ar, f'{kind} guide arrow', icon='icon.guide_arrow', icon_h=ar.h, rotate=rot or None))
    return group(bx, kids, f'{kind} edge marker, {side}', role='read')


# ------------------------------------------------------------------ the pins (P2C-141 (e), P2C-151 (c))
def pins(S):
    """Where each piece of the HUD hangs in a real window, by room: the `pin` hud() writes on its top-level pieces.
    A screen that places a piece of its own from one of these rooms gives it that room's pin, so the two keep their
    places by each other in any window. `stick` is the fixed ring; `stick_floating` the ring under the thumb;
    `marker` takes the side it stands on."""
    S = _S0(S)
    return {'xp': 'span_top', 'level': 'top_left', 'health': 'top_left', 'slots': 'top_left', 'clock': 'top',
            'gold': 'top_right', 'kills': 'top_right', 'pause': 'top_right',
            'boss': 'top_left' if S.is_upright else 'top',          # the boss writer's PROPOSAL (its mail of 1:10 PM, Dec 1): upright it stands against the slots, elsewhere under the clock
            'stick': None if not S.is_touch else 'bottom' if S.is_upright else 'bottom_left',
            'stick_floating': 'bottom_left' if S.is_touch else None,
            'marker': {'left': 'left', 'right': 'right', 'top': 'top', 'bottom': 'bottom'}}


def _pin(e, where):
    """Writes `pin` on one top-level piece or on each of a list; a piece that comes with a pin keeps it."""
    if e is None: return e
    if isinstance(e, (list, tuple)) and not isinstance(e, El):
        for x in e: _pin(x, where)
    elif 'pin' not in e: e['pin'] = where
    return e


# ------------------------------------------------------------------ the HUD
def hud(S, st=None):
    """The HUD's elements for one shape and one state, back to front, as a list Screen.add() takes whole.
    .rooms is rooms(S, st); .state the state with every key filled; .b the HUD's own block with no boss.
    .under and .over: the same elements in two lists, what lies under a run panel's dim layer and what stands above
    it (N2). State 'run_panel' and 'hide' leave pieces out (hidden()); under the sideways Level up .over is empty
    and .under is the field alone (P2-38)."""
    from .chrome import Els
    St = S; S = _S0(S); st = state(st, S); g = geo(S); out = Els(); out.state = st; R = rooms(St, st); out.rooms = R; out.b = g.top
    hid = hidden(S, st); gone = 'all' in hid; P = pins(S)
    out += _field(S, g, st)                                       # the ground: `bleed`, no pin
    ov = Els()                                                    # N2: these stand above a run panel's dim layer
    if not gone:
        ov.append(_pin(_span_fill(w.bar(S, g.xp, st['xp'], track='bar.xp.track', fill='bar.fill.cyan', name='experience bar')), P['xp']))
        # health first: its left end lies under the level plate (hud 9)
        ov += health_plate(S, st, g=g, _lap=g.health.x - g.health_track.x)
        # level: the plate under the seal's right half, the word; the count of level-ups waiting on the seal (P2C-23 (b))
        ov.append(part(g.plate, _take(S, _LEVEL_TAKES, g.plate.h), name='level plate', role='read'))
        ov.append(w.seal(S, g.seal, name='level seal', star=False))            # the blank wax: the HUD lays its own star
        # P2C-46 (a), (b): one keyed line in one size: `small` Bold on the phones, `body` Bold on the iPad and the computer
        lv = F(DASH, 'level: not modelled (R9)') if st['level'] is None else K('run.hud.level', run_level=st['level'])
        n = int(st['levelups_waiting'] or 0); li = g.level_in
        ov.append(_t(S, li, lv, 'word', align='left', name='level'))
        if n:
            # on the seal's face, centred, `fine` Bold, gold, outlined: the tool's style `hud_count_outline`
            # (P2C-23 (b), P2C-46 (f); STAND-IN 6 cured). The count stands on the plain wax: no star under it.
            ov.append(_t(S, g.seal, K('run.hud.levelups_waiting', n=n), 'plus', style=_count_style(),
                         name='level-ups waiting'))
        else:
            # no level-up waits: the pale star on the wax, the two pieces at one scale (the library's STAR_OF_SEAL)
            sw, sh = r05(g.seal.w * w.STAR_OF_SEAL[0]), r05(g.seal.h * w.STAR_OF_SEAL[1])
            ov.append(part(Box(r05(g.seal.cx - sw / 2), r05(g.seal.cy - sh / 2), sw, sh), w.kit_piece('seal.star.pale'), name='level seal star'))
        _pin(ov, P['level'])                                      # the health bar, the plate, the seal and what stands on them: one corner, so the join holds
        if 'clock' not in hid:
            n0 = len(ov)
            # bare, outlined numerals (P2-15, hud 3): `head`, on the upright phone `name_l` (P2C-23 (c)); the tool's face
            ov.append(_t(S, g.clock, K('run.hud.clock', clock=st['clock']), 'clock', style=_clock_style(), name='clock'))
            if g.sparks:
                ov.append(part(g.sparks[0], 'timer.flourish', name='clock flourish left'))
                ov.append(part(g.sparks[1], 'timer.flourish', name='clock flourish right', flip='h'))
            _pin(ov[n0:], P['clock'])
        gw = F(DASH, 'gold: not modelled (R9)') if st['gold'] is None else K('run.hud.gold', gold=num(st['gold']))
        kw_ = F(DASH, 'kills: not modelled (R9)') if st['kills'] is None else K('run.hud.kills', kills=num(st['kills']))
        ov += _pin(_chip(S, g, g.gold, gw, 'icon.coin', name='gold'), P['gold'])
        if 'kills' not in hid: ov += _pin(_chip(S, g, g.kills, kw_, 'icon.boss_skull', name='kills'), P['kills'])
        if 'slots' not in hid:                                    # weapons above, relics below
            for r, items in enumerate((st['weapons'], st['relics'])):
                for i in range(6):
                    it = items[i] if i < len(items) else None
                    ov += _pin(_slot(S, g, g.slots[r][i], it, bool(it and r == 0 and it[0] in st['ready']), f'{"weapon" if r == 0 else "relic"} slot {i + 1}'), P['slots'])
        if st['boss'] and 'boss' not in hid:
            ov += _pin(list(_boss_bar(St, g, st, R, block(St, st['boss'], g))), P['boss'])          # the boss writer's own pins stand; one that comes bare takes the room's
    out += ov
    if not gone:
        boss_y1 = R['boss'].y1 if st['boss'] and 'boss' not in hid else (g.top.y1 if S.is_upright else g.clock.y1)
        if st['guide_arrows'] == 'on':
            if st['chest_arrow']: out.append(_pin(_marker(S, g, st['chest_arrow'], 'chest', 1, boss_y1), P['marker'][st['chest_arrow']]))
            if st['elite_arrow']: out.append(_pin(_marker(S, g, st['elite_arrow'], 'elite', 0, boss_y1), P['marker'][st['elite_arrow']]))
        if st['boss_marker']: out.append(_pin(_marker(S, g, st['boss_marker'], 'boss', 2, boss_y1), P['marker'][st['boss_marker']]))
        # the stick: touch only, never under a panel
        if S.is_touch and st['device'] == 'touch' and not st['paused'] and st['stick'] != 'hidden':
            c = g.stick_c if st['stick'] == 'fixed' else (st['stick_at'] or g.thumb)
            out.append(_pin(w.stick(S, c[0], c[1], {'small': 's', 'medium': 'm', 'large': 'l'}[st['stick_size']], tuple(st['stick_push'])),
                            P['stick'] if st['stick'] == 'fixed' else P['stick_floating']))
        out.append(_pin(w.pause_box(S, dimmed=bool(st['paused'])), P['pause']))
    seen = {id(e) for e in ov}
    out.over = list(ov); out.under = [e for e in out if id(e) not in seen]
    return out
