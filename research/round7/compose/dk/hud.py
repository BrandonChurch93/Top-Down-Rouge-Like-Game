"""dk.hud: the run's HUD, one layout for every screen that lies over a run. Owner: /root/hud_layout_writer.

    from dk import hud
    scr.add(hud.hud(S, {'fixture': 'C'}))          # the same as chrome.hud(S, {...})
    R = hud.rooms(S, {'fixture': 'C'})             # the rooms other screens may use, each a Box
    st = hud.state({'fixture': 'A', 'hp': 0})      # the state with every key filled

The state's keys, the fixtures and the rooms are written in dk/HUD-STATE.md. hud() lays, from the back: the
stand-in field (state 'field'), the rider, the HUD, the boss bar, the edge markers, the stick, the Pause box.
It lays no dim layer and no panel.

PROPOSAL (HUD writer), all of it where no line is named: the plan's HUD tables (LR147, SCREENS-run.md 149-333)
were measured on pictures drawn before the Pause box, the design boxes (LR-K4) and the 14 pt floor of the HUD's
words existed, so the places are laid again here inside the boxes. What the plan rules is kept: seal as level badge
top left (LR57), experience bar across the top, health beside the level, two rows of six slots under them (LR10),
kills under gold on the upright phone and beside it elsewhere (LR35), the boss bar centred under the clock on the
wide shapes and across the width on the upright phone (LR11), phase words under the bar on the upright phone and in
the name plate elsewhere (LR140), the word READY on iPad and computer and a double frame with a star on phones
(LR142), +n directly after the level word (R2), no key cap on the HUD (R4), the fixed ring's place (R5).
"""
import math
from .box import Box, r05, union
from .el import (El, K, N, F, num, el, text, part, picture, rect, ellipse, ring, group, width_of, style_for,
                 LayoutError)
from . import widgets as w, art, strings

# ------------------------------------------------------------------ type roles (dk/shapes.py; all fixed, R3)
ROLE = {'value': 'hud',            # the level word, health, gold, kills
        'clock': 'hud_clock',      # the run clock
        'boss_name': 'hud_name',   # the boss's name on its plate, the phase words in the plate
        'under': 'hud_name',       # the words under the boss bar: Guarded, Phase 1 of 3, Level clear, Escaping
        'tag': 'hud_tag'}          # the word READY, the +n after the level word

# ------------------------------------------------------------------ fixtures (dk/HUD-STATE.md section 1)
_SLOTS = dict(weapons=[('greatsword', 3), ('knight_lance', 5)],
              relics=[('relic_gilded_spurs', 2), ('relic_whetstone', 1)], ready=['knight_lance'])
FIXTURES = {
    'A': dict(clock='07:42', level=21, xp=0.52, hp=79, max_hp=100, gold=624, kills=2504, boss=None, **_SLOTS),
    'C': dict(clock='15:00', level=36, xp=0.65, hp=112, max_hp=120, gold=1118, kills=7989,
              boss=dict(kind='lord', name='enemy_la1_castellan_vane', hp=0.78, phase=1, phases=3), **_SLOTS),
    'first_ride': dict(clock='00:00', level=1, xp=0.0, hp=100, max_hp=100, gold=0, kills=0, boss=None,
                       weapons=[('greatsword', 1)], relics=[], ready=[]),
    'dash': dict(clock='05:00', level=None, xp=0.0, hp=None, max_hp=None, gold=None, kills=None, boss=None,
                 weapons=[('greatsword', 1)], relics=[], ready=[]),
}
_DEFAULTS = dict(levelups_waiting=0, mount_bar=True, chest_arrow=None, elite_arrow=None, boss_marker=None,
                 guide_arrows='on', damage_numbers='big_hits', paused=False, stick='hidden', stick_size='medium',
                 stick_at=None, stick_push=(0, 0))
_BOSS_DEFAULTS = dict(hp=1.0, phase=1, phases=3, guarded=False, clear=False, escape=None, escape_paused=False,
                      escaping=False, got_away=False, reduce_motion=False)
_BOSS_KINDS = ('boss', 'giant', 'dread', 'runner', 'lord', 'twins')
_SIDES = (None, 'right', 'left', 'top', 'bottom')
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
                       ('field', ('waves', 'ring', 'none')), ('device', ('touch', 'keyboard', 'controller'))):
        if out[k] not in allowed: raise LayoutError(f'HUD {k} must be one of {allowed}, not {out[k]!r}')
    if len(out['weapons']) > 6 or len(out['relics']) > 6: raise LayoutError('the HUD has six weapon and six relic slots')
    return out


# ------------------------------------------------------------------ sizes (PROPOSAL; pt, computer px)
# seal, slot, bars and pills inside the kit's drawn sizes (kit/kit_parts.json) except the slot on iPad and
# computer: 42 and 62, so the word READY (38.4 pt, 57.6 px) stands over its own slot and two ready slots side
# by side do not run into each other. Round 5 drew them 44 pt and 72 px (LR147).
_T = {
    'upright_phone':  dict(xp_h=12, seal=30, plate_h=24, hp_w=None, hp_h=20, slot=24, slot_gap=2, row_gap=4, pill_h=24,
                           name_h=24, boss_w=345, boss_h=16, notch=(4, 22), under_h=28, esc=(225, 8), pad=10, gap=4, mark=32),
    'sideways_phone': dict(xp_h=12, seal=30, plate_h=24, hp_w=130, hp_h=20, slot=24, slot_gap=2, row_gap=4, pill_h=24,
                           name_h=24, boss_w=300, boss_h=16, notch=(4, 22), under_h=28, esc=(300, 8), pad=10, gap=4, mark=32),
    'ipad':           dict(xp_h=14, seal=40, plate_h=30, hp_w=200, hp_h=26, slot=42, slot_gap=4, row_gap=4, pill_h=30,
                           name_h=30, boss_w=420, boss_h=20, notch=(5, 26), under_h=24, esc=(420, 10), pad=12, gap=4, mark=40),
    'computer':       dict(xp_h=16, seal=56, plate_h=40, hp_w=300, hp_h=34, slot=62, slot_gap=6, row_gap=6, pill_h=40,
                           name_h=36, boss_w=760, boss_h=26, notch=(6, 34), under_h=32, esc=(760, 12), pad=16, gap=6, mark=56),
}
# The field's scale: px per L in waves and in a boss ring (STATED RULINGS-6 R6; SCREENS-run.md line 10).
_PPL = {'upright_phone': (96.4, 96.4), 'sideways_phone': (96.4, 77.2), 'ipad': (98.5, 81.4), 'computer': (80.0, 64.0)}
# The ring by the kind of fight, in L (STATED ENEMIES-bosses.md section 1; LR145), and each ring's own scale in px per L
# (STATED BALANCE-feel.md, the rings table). The first number of _PPL is the waves; its second is the lord ring.
_RING_L = {'boss': 6, 'giant': 6, 'dread': 6, 'twins': 6, 'lord': 8, 'runner': 9}
_RING_PPL = {'upright_phone': {6: 96.4, 8: 96.4, 9: 96.4}, 'sideways_phone': {6: 79.2, 8: 77.2, 9: 77.2},
             'ipad': {6: 98.5, 8: 81.4, 9: 78.8}, 'computer': {6: 74.2, 8: 64.0, 9: 64.0}}


class Geo:
    """Every box of the HUD on one shape. Made once per call; it does not depend on the state."""


def _longest(key, role, S): return width_of(S, F(strings.longest(key), 'longest'), role)


def geo(S):
    g = Geo(); t = _T[S.name]; g.t = t; b = S.box; pz = S.pause_box; g.S = S
    scr = S.screen; cx = scr.cx
    lvl_w = math.ceil(_longest('run.hud.level', ROLE['value'], S))
    plus_w = math.ceil(_longest('run.hud.levelups_waiting', ROLE['tag'], S))
    hp_w = math.ceil(_longest('run.hud.health', ROLE['value'], S))
    clock_w = math.ceil(_longest('run.hud.clock', ROLE['clock'], S)) + 2 * (t['pad'] - 2)       # its dark plate
    val_w = math.ceil(max(_longest('run.hud.gold', ROLE['value'], S), _longest('run.hud.kills', ROLE['value'], S)))
    ih = r05(S.drawn(ROLE['value']))                              # icon height in a pill
    g.icon_h = ih; g.pill_w = val_w + ih + t['gap'] + 2 * t['pad']
    left = b.x if S.is_touch else 20; top = b.y if S.is_touch else 12
    right = pz.x - S.gap if S.is_touch else pz.x - 16
    # experience bar: across the top, beside the Pause box where the Pause box stands in its way (touch shapes)
    g.xp = Box(left, top, (right if S.is_touch else scr.w - 20) - left, t['xp_h'])
    ry = g.xp.y1 + t['gap'] if S.is_touch else r05(pz.cy - t['seal'] / 2); rcy = ry + t['seal'] / 2
    g.seal = Box(left, ry, t['seal'], t['seal'])
    ix = g.seal.x1 + t['gap']                                       # where the level word starts
    g.level_in = Box(ix, rcy - t['plate_h'] / 2, lvl_w + t['gap'] + plus_w, t['plate_h'])
    g.plate = Box.ltrb(g.seal.cx, g.level_in.y, g.level_in.x1 + t['pad'], g.level_in.y1)
    hx = g.plate.x1 + t['gap']
    g.health = Box(hx, rcy - t['hp_h'] / 2, (right - hx) if t['hp_w'] is None else t['hp_w'], t['hp_h'])
    if g.health.w < hp_w + 2 * t['pad']: raise LayoutError('the health bar does not hold its longest value')
    sy = g.seal.y1 + (6 if S.is_phone else 12 if S.name == 'ipad' else 16)
    if S.is_upright: sy = pz.y1 + 4
    pitch = t['slot'] + t['slot_gap']
    g.slots = [[Box(left + i * pitch, sy + r * (t['slot'] + t['row_gap']), t['slot'], t['slot']) for i in range(6)] for r in range(2)]
    g.slot_block = union(g.slots[0] + g.slots[1])
    ch = math.ceil(S.drawn(ROLE['clock']) * 1.25) + (0 if S.is_phone else 2)
    if S.is_upright:
        # the clock stands between the slots and the gold, as near the middle of the screen as the slots allow
        ccx = max(cx, g.slot_block.x1 + S.gap + clock_w / 2); cy0 = g.slots[0][0].cy
        g.clock = Box(r05(ccx - clock_w / 2), r05(cy0 - ch / 2), clock_w, ch)
        g.gold = Box(b.x1 - g.pill_w, g.slots[0][0].cy - t['pill_h'] / 2, g.pill_w, t['pill_h'])
        g.kills = Box(b.x1 - g.pill_w, g.slots[1][0].cy - t['pill_h'] / 2, g.pill_w, t['pill_h'])
    else:
        g.clock = Box(r05(cx - clock_w / 2), r05(rcy - ch / 2), clock_w, ch)
        g.kills = Box(right - g.pill_w, rcy - t['pill_h'] / 2, g.pill_w, t['pill_h'])
        g.gold = Box(g.kills.x - S.gap - g.pill_w, g.kills.y, g.pill_w, t['pill_h'])
    for a, c in ((g.clock, g.gold), (g.health, g.clock) if not S.is_upright else (g.slot_block, g.clock)):
        if a.x1 > c.x + 0.01: raise LayoutError(f'HUD on {S.name}: {a.list()} runs into {c.list()}')
    g.top = union([g.xp, g.seal, g.plate, g.health, g.slot_block, g.clock, g.gold, g.kills, pz])
    # the boss: name, bar (with the room of the Dread band round it), the row under the bar
    name_w = math.ceil(_longest('run.boss.bar_name', ROLE['boss_name'], S)); phase_w = math.ceil(_longest('run.boss.phase', ROLE['boss_name'], S))
    g.phase_w = phase_w
    if S.is_upright:
        g.boss_name = Box(b.x, g.slot_block.y1 + 4, b.w, t['name_h'])
        g.boss_bar = Box(b.cx - t['boss_w'] / 2, g.boss_name.y1 + 6, t['boss_w'], t['boss_h'])
        nw = b.w
    else:
        nw = max(t['boss_w'], name_w + phase_w + 3 * t['pad'] + 4 * t['gap'])
        ny = g.clock.y1 + (2 if S.is_phone else 4 if S.name == 'ipad' else 10)
        g.boss_name = Box(r05(cx - nw / 2), ny, nw, t['name_h'])
        g.boss_bar = Box(r05(cx - t['boss_w'] / 2), g.boss_name.y1 + (6 if S.is_touch else 8), t['boss_w'], t['boss_h'])
        if g.boss_name.x < g.slot_block.x1 + S.gap: raise LayoutError(f'HUD on {S.name}: the boss plate runs into the slots')
    g.boss_band = g.boss_bar.outset(8, 6) if S.is_touch else g.boss_bar.outset(11, 8)
    g.under_bar = Box(g.boss_name.x, g.boss_band.y1 + 2, nw, t['under_h'])
    g.boss = union([g.boss_name, g.boss_band, g.under_bar])
    # the warning banner: the boss's own place before the bar is there, as wide as the slots leave it
    if S.is_upright: g.warning = g.boss
    else:
        half = cx - (g.slot_block.x1 + S.gap)
        g.warning = Box(r05(cx - half), g.boss.y, 2 * half, g.boss.h)
    # the rider: the middle of the screen
    ppl = _PPL[S.name]; g.ppl = ppl
    g.rider_c = (scr.cx, scr.cy)
    L = ppl[0] / S.k; rw = r05(1.75 * L); rh = r05(rw * 401 / 515)
    g.rider_art = Box(r05(scr.cx - rw / 2), r05(scr.cy - rh * 0.62), rw, rh)
    g.mount_bar = Box(r05(scr.cx - rw * 0.3), g.rider_art.y1 + (3 if S.is_touch else 4), r05(rw * 0.6), 5 if S.is_touch else 7)
    g.rider = union([g.rider_art, g.mount_bar]).outset(S.gap)
    # a caption or a passing notice: under what stands above it (see rooms()), above the rider
    g.caption_x = (b.x, b.x1) if S.is_upright else (g.warning.x, g.warning.x1)
    g.field = Box.ltrb(0, g.top.y1, scr.w, scr.h)
    g.steer = Box.ltrb(0, r05(scr.h * 0.6), scr.w, scr.h) if S.is_phone else None
    # the fixed ring (R5): its centre 103 pt inside the box's bottom edge; mid-width upright, 103 pt in from the left elsewhere
    if S.is_touch:
        c = (b.cx, b.y1 - 103) if S.is_upright else (b.x + 103, b.y1 - 103)
        g.stick_c = c; g.stick = Box(c[0] - S.stick_l / 2, c[1] - S.stick_l / 2, S.stick_l, S.stick_l)
        g.thumb = (r05(scr.w * 0.3), r05(scr.h * 0.8)) if S.is_upright else (r05(scr.w * 0.2), r05(scr.h * 0.72))
    else:
        g.stick_c = None; g.stick = None; g.thumb = None
    return g


ROOMS = ('top', 'pause', 'boss_name', 'boss_bar', 'boss_band', 'under_bar', 'boss', 'warning', 'caption', 'field',
         'rider', 'stick', 'steer', 'clock', 'slots', 'gold', 'kills', 'level', 'health', 'xp')


def rooms(S, st=None):
    """The rooms the HUD gives out, each a Box in the shape's unit (dk/HUD-STATE.md section 4). They are the same
    whatever the state (a room is a place, not a thing drawn), but 'caption', which starts under what the state
    draws above it: the HUD, the boss bar, or the row under the bar when the state fills it. 'stick' and 'steer' are None where the shape has none
    (the computer; 'steer', the lower 40% the thumbs own, on phones only).
    top: the HUD's block with no boss, Pause box included. pause: S.pause_box.
    boss_name, boss_bar, boss_band (the bar and the Dread band's room round it), under_bar, boss (all four).
    warning: where banner.danger goes. caption: from under the boss's place down to the rider; a ribbon stands at
    its top, centred. field: the screen under the HUD's lowest edge with no boss. rider: the rider, mount and mount
    bar with a margin. stick: the fixed ring at its largest size."""
    g = geo(S); st = state(st, S); boss = st['boss']
    if not boss: above = g.top.y1 if S.is_upright else g.clock.y1
    elif boss['guarded'] or boss['clear'] or boss['kind'] in ('runner', 'twins') or (S.is_upright and boss['kind'] == 'lord'): above = g.under_bar.y1
    else: above = g.boss_band.y1
    g.caption = Box.ltrb(g.caption_x[0], above + S.gap, g.caption_x[1], max(above + S.gap, g.rider.y - S.gap))
    return {'top': g.top, 'pause': S.pause_box, 'boss_name': g.boss_name, 'boss_bar': g.boss_bar, 'boss_band': g.boss_band,
            'under_bar': g.under_bar, 'boss': g.boss, 'warning': g.warning, 'caption': g.caption, 'field': g.field,
            'rider': g.rider, 'stick': g.stick, 'steer': g.steer, 'clock': g.clock, 'slots': g.slot_block,
            'gold': g.gold, 'kills': g.kills, 'level': g.plate, 'health': g.health, 'xp': g.xp}


# ------------------------------------------------------------------ small pieces
def _t(S, box, words, role, **kw):
    kw.setdefault('kind', 'read')
    if role == 'tag': kw['style'] = 'small_gold' if kw.pop('tone', None) == 'gold' else 'small_bold'
    return text(S, box, words, ROLE[role], **kw)


def _val(n, what): return F(DASH, f'{what}: not modelled (R9)') if n is None else None


def _chip(S, g, room, words, icon, tone=None, name='pill'):
    """A dark pill as wide as its number, at the right end of its room; the room holds the longest value."""
    t = g.t; ih = g.icon_h
    pw = math.ceil(width_of(S, words, ROLE['value'])) + ih + t['gap'] + 2 * t['pad']
    pill = Box(room.x1 - pw, room.y, pw, room.h)
    return [part(pill, 'pill.dark', name=f'{name} plate', role='read'),
            part(Box(pill.x + t['pad'], r05(pill.cy - ih / 2), ih, ih), icon, name=f'{name} icon'),
            _t(S, Box.ltrb(room.x + t['pad'] + ih + t['gap'], room.y, room.x1 - t['pad'], room.y1), words, 'value',
               tone=tone, align='right', name=name)]


def _pips(S, slot, rank):
    """Rank pips along the slot's lower edge: five places, `rank` filled. They touch on a phone's 24 pt slot."""
    p = 6 if S.is_phone else 8 if S.name == 'ipad' else 11
    step = min(p * 1.25, (slot.w - p - 2) / 4); x0 = slot.cx - (4 * step + p) / 2; y = slot.y1 - p - 1
    return [part(Box(r05(x0 + i * step), r05(y), p, p), 'pips', state=f'diamond {"filled" if i < rank else "empty"}',
                 name=f'rank pip {i + 1}') for i in range(5)]


def _slot(S, g, box, item, ready, name):
    if item is None: return [w.slot(S, box, name=name)]
    pid, rank = item
    out = [w.slot(S, box, art.path(pid), name=name)] + _pips(S, box, rank)
    if ready:
        # The frame is a fixed piece (352 by 346, laid whole): its box stays square, centred on the slot, 1 pt out.
        # Where the slot stands on the design box's edge the whole frame is drawn smaller; it is never cut.
        d = S.box
        half = min(box.w / 2 + 1, box.cx - d.x, d.x1 - box.cx, box.cy - d.y, d.y1 - box.cy)
        fb = Box(box.cx - half, box.cy - half, 2 * half, 2 * half)
        out.append(part(fb, 'frame.ready', name=f'{name} ready frame', floor=False))
        if S.is_phone:                                   # LR142: no word on a phone; a star in the upper right corner
            s = 9; out.append(part(Box(box.x1 - s + 2, box.y - 2, s, s), 'pips', state='star filled', name=f'{name} ready star'))
        else:                                            # LR142: the word READY over the slot on iPad and computer
            wd = K('run.hud.ready'); tw = math.ceil(width_of(S, wd, ROLE['tag'])); th = math.ceil(S.drawn(ROLE['tag']) * 1.25)
            tb = Box(r05(box.cx - (tw + 6) / 2), r05(box.y - th * 0.6), tw + 6, th)
            if tb.x < S.box.x: tb = Box.ltrb(S.box.x, tb.y, tb.x1, tb.y1)          # slot 1 stands on the design box's edge
            out.append(part(tb, 'pill.dark', name=f'{name} ready plate'))
            out.append(_t(S, tb, wd, 'tag', tone='gold', name=f'{name} ready word'))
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
        kids.append(ring(rb, 'rgba(60,40,20,.55)', 6 if S.is_touch else 8, name='boss ring (stand-in line)'))
        kids.append(ring(rb.inset(2 if S.is_touch else 3), 'rgba(214,180,110,.75)', 2, name='boss ring line'))
        boss = st['boss']
        if boss and boss['kind'] == 'runner':          # STATED ENEMIES-bosses.md line 540: two gates on opposite sides, barred gaps
            gw = r05(1.6 * L); gh = max(6, r05(0.3 * L))
            for side, gx in (('left', rb.x), ('right', rb.x1)):
                gb = Box(r05(gx - gw / 2), r05(c[1] - gh / 2), gw, gh)
                if gb.x1 > 0 and gb.x < scr.w:
                    kids.append(rect(gb, 'rgba(20,16,12,.8)', name=f'Runner gate mark, {side} (stand-in)', radius=2,
                                     stroke='rgba(214,180,110,.85)', stroke_w=1))
        if boss and not boss.get('got_away') and not st['boss_marker']:          # a marker says the boss is off the screen
            tall = 4.1 if boss['kind'] == 'lord' else 3.0 if boss['kind'] in ('giant', 'dread', 'twins') else 2.4
            bk, bbx = body(boss['name'], 2.9, 0.9, tall, 'the boss'); kids += bk
            if st['damage_numbers'] != 'off': hits.append((bbx, '164', True))
    else:
        # the stand-in foes stay in the open field: none under the HUD, and room for a number over the highest
        roof = (g.top.y1 if S.is_upright else g.clock.y1) + S.gap + math.ceil(S.drawn(ROLE['clock']) * 1.25)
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
        role = ROLE['clock'] if big else ROLE['value']; hh = math.ceil(S.drawn(role) * 1.25)
        hw = math.ceil(width_of(S, F(v, 'hit'), role)) + 4
        hb = Box(r05(bx.cx - hw / 2), r05(bx.y - hh + 2), hw, hh)
        if ring_on: hb = Box(r05(bx.x1 - hw * 0.2), r05(bx.y + bx.h * 0.3), hw, hh)          # beside the boss, clear of its bar
        hb = Box(min(max(hb.x, S.box.x + 3), S.box.x1 - hw - 3), min(max(hb.y, S.box.y), S.box.y1 - hh), hw, hh)
        kids.append(rect(hb.outset(3, 0), 'rgba(12,9,6,.62)', name=f'damage number {v} shade', radius=r05(hh / 2)))
        kids.append(text(S, hb, F(v, f'damage number, a sample {"big hit" if big else "hit"}'),
                         role, tone='gold' if big else None, name=f'damage number {v}'))
    return [group(scr, kids, 'the field (stand-in: tiles of the Round 5 field, no HUD-free field is painted)', bleed=True)]


# ------------------------------------------------------------------ the boss bar (a stand-in until screens/boss_bar.py)
def _boss_words(boss):
    if boss['kind'] == 'dread': return K('run.boss.dread_name', base_boss=N(boss['name']))
    return K('run.boss.bar_name', boss=N(boss['name']))


def _own_boss_bar(S, g, boss):
    """The bar as this module draws it: used when screens/boss_bar.py has no boss_bar(S, R, boss) yet."""
    t = g.t; out = []; role = ROLE['boss_name']; nm = _boss_words(boss)
    lord = boss['kind'] == 'lord'
    if boss['got_away']:
        wd = K('run.boss.escaped', boss=N(boss['name']))
        out.append(w.caption(S, g.boss_name, wd, lines=1))
    else:
        nwid = math.ceil(width_of(S, nm, role)); pad = t['pad'] + 6
        if S.is_upright or not lord:
            pw = max(nwid + 2 * pad, 117 if S.is_touch else 164); pb = Box(r05(g.boss_name.cx - pw / 2), g.boss_name.y, pw, g.boss_name.h)
            out.append(part(pb, 'plate.pointed', name='boss name plate', role='read'))
            out.append(_t(S, g.boss_name.inset(pad, 0), nm, 'boss_name', name='boss name'))
        else:                                   # LR140: name and phase in one plate on the wide shapes
            ph = K('run.boss.phase', phase=boss['phase'], phases=boss['phases']); phw = math.ceil(width_of(S, ph, role))
            sep = 2 * t['gap'] + 1; pw = nwid + sep + phw + 2 * pad
            pb = Box(r05(g.boss_name.cx - pw / 2), g.boss_name.y, pw, g.boss_name.h)
            out.append(part(pb, 'plate.pointed', name='boss name plate', role='read'))
            ncx = pb.x + pad + nwid / 2; half = ncx - (g.boss_name.x + pad)
            out.append(_t(S, Box(r05(ncx - half), pb.y, r05(2 * half), pb.h), nm, 'boss_name', name='boss name'))
            sx = pb.x + pad + nwid + t['gap']
            out.append(rect(Box(sx, pb.y + pb.h * 0.25, 1, pb.h * 0.5), 'rgba(214,180,110,.6)', name='plate divider'))
            out.append(_t(S, Box(sx + 1 + t['gap'], pb.y, g.phase_w, pb.h), ph, 'boss_name', tone='plain', align='left', name='boss phase'))
    bb = g.boss_bar
    if boss['kind'] == 'dread': out.append(part(g.boss_band, 'bar.boss.dread', name='Dread band'))
    marks = [(i + 1) / boss['phases'] for i in range(boss['phases'] - 1)] if lord else []
    hp = 0.0 if (boss['clear'] or boss['got_away']) else boss['hp']
    out.append(w.bar(S, bb, hp, track='bar.boss.track', fill='bar.fill.red', name='boss health bar'))
    nw_, nh_ = t['notch']
    for m in marks:
        out.append(part(Box(r05(bb.x + bb.w * m - nw_ / 2), r05(bb.cy - nh_ / 2), nw_, nh_), 'bar.boss.notch', name=f'phase notch {m:.2f}'))
    if boss['kind'] == 'twins':
        out.append(part(Box(r05(bb.cx - nw_ / 2), r05(bb.cy - nh_ / 2), nw_, nh_), 'bar.boss.twin', name='twin divider'))
    u = g.under_bar; lh = math.ceil(S.drawn(ROLE['under']) * 1.25)
    row = Box(bb.x, u.y, bb.w, lh)
    if boss['clear']:
        out.append(_t(S, row, K('run.boss.stage_clear'), 'under', name='under bar: level clear'))
    elif boss['kind'] == 'runner' and not boss['got_away']:
        ew, eh = t['esc']; eb = Box(r05(bb.cx - ew / 2), u.y, ew, eh)
        out.append(w.bar(S, eb, boss['escape'] or 0.0, track='bar.escape.track', fill='bar.fill.gold', name='escape bar'))
        if boss['escaping'] or boss['escape_paused']:
            out.append(_t(S, Box(bb.x, eb.y1 + 2, bb.w, lh), K('run.boss.escape'), 'under', tone='plain', name='under bar: escaping'))
    elif boss['kind'] == 'twins':
        out.append(_t(S, row, K('run.boss.twin_label'), 'under', tone='plain', name='under bar: twins'))
    elif lord:
        if boss['guarded']:
            out.append(_t(S, row, K('run.boss.phase_break'), 'under', align='left' if S.is_upright else 'center', name='under bar: guarded'))
        if S.is_upright:                           # LR140: the phase under the bar at its right end on the upright phone
            out.append(_t(S, row, K('run.boss.phase', phase=boss['phase'], phases=boss['phases']), 'under', tone='plain',
                          align='right', name='boss phase'))
    return out


def _boss_bar(S, g, boss):
    try:
        import importlib
        mod = importlib.import_module('screens.boss_bar')
    except ImportError:
        mod = None
    f = getattr(mod, 'boss_bar', None) if mod else None
    if f is None: return _own_boss_bar(S, g, boss)
    return f(S, rooms(S, {'boss': boss}), dict(boss))


# ------------------------------------------------------------------ edge markers (LR83; kit: one backing by code)
def _marker(S, g, side, kind, slot):
    t = g.t; m = t['mark']; b = S.box if S.is_touch else S.screen.inset(20); scr = S.screen
    step = m + S.gap; off = (slot - 1) * step
    top_y = g.boss.y1 + S.gap
    if side == 'right': bx = Box(b.x1 - m, max(scr.cy - m / 2 + off, top_y if S.is_upright else g.top.y1 + S.gap), m, m)
    elif side == 'left': bx = Box(b.x, max(scr.cy - m / 2 + off, g.slot_block.y1 + S.gap), m, m)
    elif side == 'top':                    # away from the rider's column: upright under the boss's rooms, else right of them
        if S.is_upright: bx = Box(r05(scr.w * 0.72 - m / 2), top_y, m, m)
        else: bx = Box(g.warning.x1 + S.gap + off - step, g.gold.y1 + S.gap, m, m)
    else: bx = Box(scr.cx - m / 2 + off, b.y1 - m, m, m)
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
        if kind == 'chest': kids.append(picture(mk, art.path('chest_ordinary'), name='chest mark (stand-in: the chest art, small)', fit='contain'))
        else: kids.append(part(mk, 'icon.boss_skull', name='boss mark'))
        kids.append(el(ar, f'{kind} guide arrow', icon='icon.guide_arrow', icon_h=ar.h, rotate=rot or None))
    return group(bx, kids, f'{kind} edge marker, {side}', role='read')


# ------------------------------------------------------------------ the HUD
def hud(S, st=None):
    """The HUD's elements for one shape and one state, back to front, as a list Screen.add() takes whole.
    .rooms is rooms(S); .state the state with every key filled; .b the HUD's own block with no boss.
    .under and .over: the same elements in two lists, what lies under a run panel's dim layer and what stands above it."""
    from .chrome import Els
    st = state(st, S); g = geo(S); t = g.t; out = Els(); out.state = st; out.rooms = rooms(S, st); out.b = g.top
    out += _field(S, g, st)
    # the readouts: G2R-13 point 35 draws these above a run panel's dim layer
    ov = Els()
    # experience
    ov.append(w.bar(S, g.xp, st['xp'], track='bar.xp.track', fill='bar.fill.cyan', name='experience bar'))
    # level: the plate under the seal's right half, the word, +n directly after it (R2)
    ov.append(part(g.plate, 'pill.dark', name='level plate', role='read'))
    ov.append(part(g.seal, 'seal', name='level seal'))
    lv = F(DASH, 'level: not modelled (R9)') if st['level'] is None else K('run.hud.level', run_level=st['level'])
    n = int(st['levelups_waiting'] or 0); li = g.level_in
    if n:
        pw = math.ceil(width_of(S, F('+99', 'longest'), ROLE['tag']))
        seam = li.x1 - pw - t['gap']
        ov.append(_t(S, Box.ltrb(li.x, li.y, seam, li.y1), lv, 'value', align='right', name='level'))
        ov.append(_t(S, Box.ltrb(seam + t['gap'], li.y, li.x1, li.y1), K('run.hud.levelups_waiting', n=n), 'tag', tone='gold',
                      align='left', name='level-ups waiting'))
    else:
        ov.append(_t(S, li, lv, 'value', name='level'))
    # health
    dash = st['hp'] is None or st['max_hp'] is None
    share = 0.0 if dash or not st['max_hp'] else st['hp'] / st['max_hp']
    ov.append(w.bar(S, g.health, share, track='bar.health.track', fill='bar.fill.red', name='health bar'))
    hw = F(DASH, 'health: not modelled (R9)') if dash else K('run.hud.health', hp=num(st['hp']), max_hp=num(st['max_hp']))
    ov.append(_t(S, g.health.inset(t['pad'], 0), hw, 'value', name='health'))
    # clock
    ov.append(part(g.clock, 'pill.dark', name='clock plate', role='read'))
    ov.append(_t(S, g.clock, K('run.hud.clock', clock=st['clock']), 'clock', name='clock'))
    if not S.is_phone:
        fw, fh = (22, 14) if S.name == 'ipad' else (44, 26); gp = 8 if S.name == 'ipad' else 12
        ov.append(part(Box(g.clock.x - gp - fw, r05(g.clock.cy - fh / 2), fw, fh), 'timer.flourish', name='clock flourish left'))
        ov.append(part(Box(g.clock.x1 + gp, r05(g.clock.cy - fh / 2), fw, fh), 'timer.flourish', name='clock flourish right', flip='h'))
    # gold and kills
    gw = F(DASH, 'gold: not modelled (R9)') if st['gold'] is None else K('run.hud.gold', gold=num(st['gold']))
    kw_ = F(DASH, 'kills: not modelled (R9)') if st['kills'] is None else K('run.hud.kills', kills=num(st['kills']))
    ov += _chip(S, g, g.gold, gw, 'icon.coin', tone='gold', name='gold')
    ov += _chip(S, g, g.kills, kw_, 'icon.boss_skull', name='kills')
    # slots: weapons above, relics below
    for r, items in enumerate((st['weapons'], st['relics'])):
        for i in range(6):
            it = items[i] if i < len(items) else None
            ov += _slot(S, g, g.slots[r][i], it, bool(it and r == 0 and it[0] in st['ready']), f'{"weapon" if r == 0 else "relic"} slot {i + 1}')
    # boss
    if st['boss']: ov += list(_boss_bar(S, g, st['boss']))
    out += ov
    # edge markers
    if st['guide_arrows'] == 'on':
        if st['chest_arrow']: out.append(_marker(S, g, st['chest_arrow'], 'chest', 1))
        if st['elite_arrow']: out.append(_marker(S, g, st['elite_arrow'], 'elite', 0))
    if st['boss_marker']: out.append(_marker(S, g, st['boss_marker'], 'boss', 2))
    # the stick: touch only, never under a panel
    if S.is_touch and st['device'] == 'touch' and not st['paused'] and st['stick'] != 'hidden':
        c = g.stick_c if st['stick'] == 'fixed' else (st['stick_at'] or g.thumb)
        out.append(w.stick(S, c[0], c[1], {'small': 's', 'medium': 'm', 'large': 'l'}[st['stick_size']], tuple(st['stick_push'])))
    out.append(w.pause_box(S, dimmed=bool(st['paused'])))
    # the same elements in two lists, each back to front, for a run panel (G2R-13 point 35): chrome lays .under, the dim
    # layer, .over, then the panel. PROPOSAL (OPEN.md line 8): the experience bar and the boss's name, bar and tags count
    # as readouts; the field, hit numbers, edge markers, the stick and the Pause box stay under the dim.
    seen = {id(e) for e in ov}
    out.over = list(ov); out.under = [e for e in out if id(e) not in seen]
    return out
