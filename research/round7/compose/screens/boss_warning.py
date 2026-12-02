"""Boss warning (Screen 17 of SCREENS-run.md): the 3.0 s danger banner when a boss, a Giant, a Dread boss, a Runner
or a Land Lord arrives. One layout filled by code for the five kinds (RULINGS-6 R11).

As painted and ruled (RULINGS-G2 Part 2, P2-33, P2-7; blocks boss_warning 1 to 3): the name on top in gold capitals
in the role `call` (21, 21, 30, 55), the kind word under it in `section`, cream, between two short rules; the
plate is as high as its rows ask. The name is never shortened and never under its size: the plate grows with it
to its room's width, then the name takes a second line (R12). Neither word grows with Text size (LR327 (1): a key
under `run.boss.` that is not a sentence), so the banner is the same at 100%, 125% and 150%.
R12 as amended on the iPad by the lead's ruling on round 3's reading (by mail, 2:57 AM MT, Dec 2; it goes into
P2C-194): a name that misses one line at 30 and holds on one line at the ladder's next step down (26, the kind
word's size) stands there on one line, in the one-line plate; a name no step holds keeps its two lines at 30. Of
the 128 names, 64 stand on one line at 30, 33 at 26 (18 Dread names and 15 others) and 31 on two lines (MEASURED
by me, Dec 2, 3:02 AM MT, in the room 420 pt wide). The phones and the computer are as before (STEP_SHAPES).

Where it stands: in the HUD's room for the boss's block (dk.hud.rooms 'boss_zone'), the place the bar takes at
3.0 s, on the three wide shapes. On the upright phone that room is 199 pt wide (L2: right of the slots) and holds
2 of the game's 128 boss names on one line at 21 and 46 more on two; the rest need three or four, which R12 does
not give. So there the banner stands under the slots, across the design box, where every name holds on one line
(110) or two (18): one place for every boss (MEASURED by me, Dec 1, 3:39 PM MT, with the name clear of the plate's studs). Ruled by the lead: P2C-51 (a) (P2-53's place beside the slots falls
for the warning only; the bar keeps it).

The plate is the kit's `banner.danger` as painted again (kit redraw order 3.14: red, cut corners, a gold rim, four
rivets; loaded Dec 1, 11:50 AM MT): no stand-in. The name stands S.pad_s clear of the corner studs (side(), STUD_PX). STAND-IN (one search finds them): the two short rules beside the
kind word are the library's plain rule by code (`w.rule`); painted they taper to a point, and the kit's `divider`
(order 2.11) is still the old piece with a fault.

Under the HUD: the painting's thin dark crimson edge (P2C-143 (s), sheet item 105) and the faint ring that moves
with the knight (LR29). Both are drawn on the whole window with the field (bleed), outside the design box: they
are the field's, not pinned pieces (P2C-141 (e), P2C-170 (b) (2)). The banner's five pieces carry `pin: top` and the
layout says `over_field` (P2C-151 (c)); the HUD's pieces carry the HUD's pins (dk.hud). The entry marker is the HUD's own (LR83).

Other screens: `banner_box(S, state)` is the plate as laid (the first-boss lesson lays its notice clear of it);
`hud_state(state)` is the part of a state that is the HUD's.
Rulings: R9 (clock 05:00, a dash for level, health, gold and kills, `Layout fixture: values not modelled`), R11
(pictures kept for the longest name and for LORD), R12. Run:  python3 make.py boss_warning --text-scale all
"""
import math

from dk import chrome, hud, measure, shapes, widgets as w
from dk.box import Box, r05
from dk.chrome import Screen
from dk.el import K, N, LayoutError, part, rect, ring, text

ID = 'UI64'
TITLE = 'Boss warning'
SHEETS = ['UI64', 'UI29', 'UI53']        # Round 6 UI64-1 (the first-boss lesson); Round 5 UI29 moment 3, UI53 moment 3

REF = '/home/user/workspace/tdr/references/drafts/round-5/Rouge lite Game - Round 5 UI29-3 - 1964x662.jpg'        # the board's reference (upright phone strip)

# ---- named values of this screen: roles and parts of the library, and this screen's own shares; none is a size
PLATE = 'banner.danger'                  # R12, P2-33: the painted cut-corner plate, landed with the kit switch (order 3.14)
NAME_ROLE, NAME_STYLE = 'call', 'item_name'      # P2-7, P2-33: 21, 21, 30, 55, Bold, gold capitals
KIND_ROLE, KIND_STYLE = 'section', 'heading'     # P2-33: 16, 16, 26, 39, cream, between two short rules
MOST_LINES = 2                           # R12: the plate grows, then the name takes a second line; never a third
STEP_SHAPES = ('ipad',)                  # the lead's ruling on round 3's reading (by mail, 2:57 AM MT, Dec 2; it goes into P2C-194), on
                                         # `warning_dread_ipad.webp`, where DREAD stood alone over HOLLOW SENTINEL: the name takes the ladder's next step
                                         # down where that holds it on one line; if no step holds it, the two lines stand. Built on the shape of the
                                         # fault and of the ruling's figures (the iPad: P2C-193 point 3, the iPad's cost), for every name there, one step
                                         # and no more. PROPOSAL of mine until the lead says which: the ruling names no ladder for a name and no shape
NAME_STEPS = shapes.DISPLAY_STEPS        # the ladder taken: the display face's own, a head set by fit on one line (G2R-13 point 8: 1.0, 0.87, ...);
                                         # its next step sets the iPad's name at 26 pt, the kind word's size, where the buttons' ladder (0.85) gives 25.5
NAME_AIR = 0.5                           # P2C-161 (g), the cure of the words that crossed: a one-line name's box reaches this share of S.pad_s into each
                                         # of the plate's sides. The box was as wide as the name by this library's measure (0.047 pt of air under
                                         # DREAD HOLLOW SENTINEL on both phones, 0.337 px on the computer: MEASURED by me, 3:06 PM MT, Dec 1), it may
                                         # hold two lines (the longest name is judged in it), and the tool's browser broke the name after HOLLOW:
                                         # its second line stood on the kind word. The plate and the words do not move: the name is centred
STUD_PX, PIECE_H = 41, 153               # the painted-again plate's four corner studs end 41 px from the plate's ends, on a piece 153 px high: MEASURED by me on
                                         # `redraw/banner.danger.plate.png` (715 by 153 px), Dec 1, by 3:33 PM MT: the last gold pixel of a stud is index 38 to 40 from
                                         # each end, in rows 24 to 36 and 116 to 128. The kit's `clear_from` for the piece is 17 px (the frame alone), so the
                                         # library's side set a one-line name 0.1 pt from the studs: seen by me in the 100% pictures of 3:25 PM MT
BAND = 17 / 153                          # the painted plate's band over and under: from its top and from its foot to its red face, past the gold rim and the
                                         # rim's dark inner line, as a share of its height (the piece is drawn whole, scaled by its height). MEASURED by me on
                                         # `redraw/banner.danger.plate.png` (715 by 153 px), Dec 1, 8:42 PM MT, columns 300 to 399: gold in rows 6 to 12 and
                                         # 138 to 144, the dark line to row 16 and from row 136, the face in rows 17 to 135
PIN = 'top'                              # P2C-141 (e), P2C-151 (c): the banner hangs from the top middle of the real safe box on every shape (agreed with
                                         # the HUD writer and the lessons writer, Dec 1)
RING_L = {'boss': 6, 'giant': 6, 'dread': 6, 'runner': 9, 'lord': 8}                     # ENEMIES-bosses section 1: arena radius in L
RING_SLANT = 0.6                         # the HUD's field draws a ring seen from above at this slant
EDGE_PT = 11                             # the edge is gone this far from the window's border: MEASURED by me, Dec 1, between 1:04 and 1:09 PM MT, on R6 UI64-1_m3 take 2
                                         # (upright phone, 852 px wide, 2.168 px per pt): whole for about 3 px, gone by about 24 px
EDGE = (172, 28, 33)                     # the painting's dark crimson at the border: MEASURED by me on the same picture, the mean of its left
                                         # edge (175, 29, 36) and its right edge (168, 25, 29) over 48 rows. P2C-143 (s) item 105
KIND_KEY = {'boss': 'run.boss.kind_boss', 'giant': 'run.boss.kind_giant', 'dread': 'run.boss.kind_dread',
            'runner': 'run.boss.kind_runner', 'lord': 'run.boss.kind_lord'}
# GAME-PLAN-settings.md, `Three danger-mark colour sets`: the core stroke of the two palettes that are not the default, as r, g, b.
# PROPOSAL (open): with one of them chosen the edge takes its colour, in the painting's form; the default is the painting's crimson (ruled)
PALETTE = {'default': EDGE, 'red_green': (26, 117, 255), 'blue_yellow': (224, 58, 20)}
INK = {'ring': 'rgba(240,214,150,.5)', 'ring_shade': 'rgba(30,20,10,.3)'}                 # the HUD's ring line, fainter
MINE = ('kind', 'name', 'dread', 'danger_mark_palette')       # this screen's own keys; the rest of a state is the HUD's
NOT_MODELLED = 'Layout fixture: values not modelled'           # LR102, R9


def moments():
    def m(i, entry, kind, name, clock, note, dread=False, **more):
        st = {'fixture': 'dash', 'clock': clock, 'boss': None, 'boss_marker': 'right', 'damage_numbers': 'off',
              'kind': kind, 'name': name, 'dread': dread, 'danger_mark_palette': 'default'}
        return dict({'id': i, 'entry': entry, 'state': st, 'note': note + '. ' + NOT_MODELLED}, **more)
    return [
        m('warning_giant', 'The first Giant arrives at 05:00', 'giant', 'enemy_la1_giant_boar_raider', '05:00',
          'GIANT BOAR RAIDER over GIANT; clock 05:00, a dash for level, health, gold and kills (R9)', ref=REF),
        m('warning_boss', 'A level boss arrives at 10:00', 'boss', 'enemy_la1_siege_breaker_ogre', '10:00',
          'SIEGE-BREAKER OGRE over BOSS; the faint ring is 6 L'),
        m('warning_dread', 'A Dread boss arrives at 10:00', 'dread', 'enemy_la2_hollow_sentinel', '10:00',
          'DREAD HOLLOW SENTINEL over DREAD BOSS', dread=True),
        m('warning_runner', 'A Runner arrives at 07:00', 'runner', 'enemy_la1_fox_plunder_rider', '07:00',
          'FOX PLUNDER-RIDER over RUNNER; the faint ring is 9 L'),
        m('warning_lord', 'The Land Lord arrives at the parked 15:00', 'lord', 'enemy_la1_castellan_vane', '15:00',
          'CASTELLAN VANE over LORD; the faint ring is 8 L (R11 keeps this picture)'),
        m('warning_longest_name', 'A Dread Runner arrives at 07:00 (Land 4 level 7)', 'runner', 'enemy_la4_gold_thief_on_a_sand_strider', '07:00',
          'The longest name of the game: DREAD GOLD-THIEF ON A SAND STRIDER, on two lines where one cannot hold it (R11, R12)', dread=True),
    ]


def hud_state(state):
    """The part of a moment's state that is the HUD's (dk/HUD-STATE.md)."""
    return {k: v for k, v in state.items() if k not in MINE}


def name_words(state):
    """The banner's name, in capitals (`run.boss.name_banner`); a Dread boss through `run.boss.dread_name`."""
    n = K('run.boss.dread_name', base_boss=N(state['name'])) if state.get('dread') else N(state['name'])
    return K('run.boss.name_banner', boss=n.text.upper())


def _still(S):
    """The same shape at Text size 100%: the banner's words do not grow, so they are measured and laid on it."""
    return S if S.text_scale == 1 else shapes.get(S.name)


def still(S, box, words, role, style, name, lines=1, tone=None, size=None):
    """Words in a role's size that stay that size at every Text size (LR327 (1)): the library's `text(...,
    scales=False)` (README section 0b). The style is asked for by name so the count and the drawing agree.
    size: the role's next step down, where the name stands on it (name_step()); the element then says that size, as
    the library's own stepped words do (w.button: `wt['size'] = sizes[j]`)."""
    e = text(S, box, words, role, style=style, tone=tone, scales=False, kind='read', lines=lines, name=name)
    if size:
        e['size'] = size; e['note'] = 'the name one step down its ladder, on one line (the lead\'s ruling of Dec 2 on round 3\'s reading)'
    return e


def _width(S, words, role, style):
    return measure.width(words.text, style, _still(S).type_size(role))


def name_step(S):
    """The size a name takes one step down its ladder on a shape where it may (STEP_SHAPES), else None."""
    return _still(S).steps(NAME_ROLE, NAME_STEPS)[1] if S.name in STEP_SHAPES else None


def room(S, state):
    """Where the banner may stand and how wide it may grow: the boss's zone (its x, top and width); on the upright
    phone the design box's width from under the slots (see the head of this file). -> (Box with no depth, least width)"""
    R = hud.rooms(_still(S), hud_state(state)); z = R['boss_zone']; least = S.boss_bar_w or z.w
    if S.is_upright: return Box(S.box.x, R['slots'].y1 + S.gap, S.box.w, 0), least
    return Box(z.x, z.y, z.w, 0), least


def _ink(S):
    """(over, under): how far the name's capitals stand under their line's top, and the kind word's base line over
    its line's foot, read on the two faces: what the banner's words may lend to its band."""
    S0 = _still(S); lk = S0.line_h(KIND_ROLE)
    return (w._cap_top(S0, NAME_ROLE, S0.line_h(NAME_ROLE)),
            lk - w._cap_top(S0, KIND_ROLE, lk) - measure.cap_height(KIND_STYLE, S0.type_size(KIND_ROLE)))


def _rows_h(S, lines):
    S0 = _still(S); return S0.line_h(NAME_ROLE, lines) + S0.line_h(KIND_ROLE)


def _clear_top(S, lines, h):
    """Where the rows start on a plate h high so that the words stand clear of its band on both sides, or None where
    no place on the half point does it: half of what the rows leave, as before; where that would set a word on the
    band, the words' ink (the capitals' top to the kind word's base line) is centred on the plate instead, on the
    half point the library lays boxes on, the nearer one first."""
    rows = _rows_h(S, lines); spare = h - rows; o, u = _ink(S); need = BAND * h + w.FRAME_AIR * S.pad_s - 1 / 64
    ok = lambda t: t + o >= need and h - t - rows + u >= need
    if ok(spare / 2): return spare / 2
    mid = (spare + u - o) / 2; lo = math.floor(mid * 2) / 2
    for t in sorted((lo, lo + 0.5), key=lambda t: abs(t - mid)):
        if ok(t): return t
    return None


def plate_h(S, lines):
    """The plate: the name's lines and the kind word's row, half of S.pad_s clear of the plate's edge above and
    below (as high as its rows ask, block boss_warning 3), and higher where the words would stand on the plate's
    band: the name's capitals and the kind word's base line keep w.FRAME_AIR of S.pad_s inside the red face
    (RULINGS-G2 G2R-6, P2C-188 (c) (1): what a plate holds stands inside its inset; the plate grows, its height
    first, and the words are not made smaller). The band is BAND of the height, so a higher plate has a broader
    band; the height is solved for it, and it grows by half points until the rows have a place on the half point
    that keeps both words clear (stamp 23 reads the capitals' top as the tool places it, w._cap_top; the solved
    height alone left the capitals 0.15 pt short on the phones' two lines, MEASURED by me Dec 1, 2026, before the count of 11:47 PM MT)."""
    rows = _rows_h(S, lines); o, u = _ink(S); air = w.FRAME_AIR * S.pad_s
    h = max(r05(S.pad_s + rows), r05((rows + 2 * air - o - u) / (1 - 2 * BAND) + 0.249))
    for _ in range(16):
        if _clear_top(S, lines, h) is not None: return h
        h += 0.5
    raise LayoutError(f'boss warning on {S.name}: no plate height keeps {lines} line(s) clear of the band')


def rows_top(S, lines):
    """From the plate's top to its rows (see _clear_top; plate_h() is solved for it)."""
    return _clear_top(S, lines, plate_h(S, lines))


def side(S, h):
    """From each end of the plate to its words: the plate's corner stud and S.pad_s of air (G2R-5 (2): a rivet and a word
    stand evenly), or the library's own side for the plate where that is more. See STUD_PX."""
    return w.plate_pad(S, PLATE, h, max(S.pad, STUD_PX * h / PIECE_H + S.pad_s))


def _holds(S, text, run, lines):
    size = _still(S).type_size(NAME_ROLE)
    return measure.widest(text, NAME_STYLE, size, run) <= run + 1 / 64 and measure.lines(text, NAME_STYLE, size, run) <= lines


def _even(S, text, wide):
    """The least width, in steps of half of S.pad_s, at which these words still stand on two lines: a box that
    wide breaks them evenly and not with one word left over."""
    step = S.pad_s / 2; v = wide
    while v - step > 0 and _holds(S, text, v - step, MOST_LINES): v -= step
    return v


def _laid(S, state):
    """-> (plate box, name's box, kind row's box, the lines this name takes, the lines the name's box is judged for,
    the name's size where it stands a step down, else None)"""
    rm, least = room(S, state); nm = name_words(state); S0 = _still(S)
    nw = _width(S, nm, NAME_ROLE, NAME_STYLE); kw = _width(S, K(KIND_KEY[state['kind']]), KIND_ROLE, KIND_STYLE)
    h1 = plate_h(S, 1); s1 = side(S, h1); one = nw <= rm.w - 2 * s1 + 1 / 64; size = None
    if not one and name_step(S):
        # a name that misses one line at its size and holds on one line a step down stands there, in the one-line plate of
        # every other boss and in the same row: the smaller capitals are centred in it, so they stand further inside the band
        nw2 = measure.width(nm.text, NAME_STYLE, name_step(S))
        if nw2 <= rm.w - 2 * s1 + 1 / 64: one = True; nw = nw2; size = name_step(S)
    longest = measure.widest_fill('run.boss.name_banner', NAME_STYLE, S0.type_size(NAME_ROLE))[0]
    if one:
        n = 1; h = h1; sd = s1
        pw = min(rm.w, max(least, r05(max(nw, kw + 2 * rule_w(S, kw) + 2 * S.pad_s) + 2 * sd + 0.249)))
        run = pw - 2 * sd
    else:
        n = MOST_LINES; h = plate_h(S, n); sd = side(S, h); pw = rm.w; run = pw - 2 * sd       # R12: grown to the room, then wrapped
        if not _holds(S, nm.text, run, n):
            raise LayoutError(f'boss warning on {S.name}: `{nm.text}` does not stand on {n} lines of {run:g} at {S0.type_size(NAME_ROLE):g}')
        run = max(_even(S, nm.text, run), nw / n)
    # the name's own box is as wide and as high as the longest name of the game needs here, so the tool judges it there
    wide = rm.w - 2 * side(S, plate_h(S, MOST_LINES)); most = 1 if measure.width(longest, NAME_STYLE, S0.type_size(NAME_ROLE)) <= rm.w - 2 * s1 else MOST_LINES
    if not _holds(S, longest, wide, MOST_LINES):
        raise LayoutError(f'boss warning on {S.name}: the longest name `{longest}` does not stand on {MOST_LINES} lines of {wide:g}')
    plate = Box(r05(rm.cx - pw / 2), rm.y, pw, h)
    rows = Box(plate.x, plate.y + rows_top(S, n), plate.w, _rows_h(S, n))       # clear of the plate's band (see plate_h())
    name_row = rows.top(S0.line_h(NAME_ROLE, n)); kind = Box(plate.x + sd, name_row.y1, plate.w - 2 * sd, S0.line_h(KIND_ROLE))
    bw = max(run, _even(S, longest, wide)) if most > 1 else run        # the longest name, were it here, would wrap in it
    if n == 1: bw += 2 * min(sd, S.pad_s * NAME_AIR)        # P2C-161 (g): a name that asks one line never takes a second (see NAME_AIR)
    name = Box(r05(plate.cx - bw / 2), r05(name_row.cy - S0.line_h(NAME_ROLE, max(n, most)) / 2), bw, S0.line_h(NAME_ROLE, max(n, most)))
    return plate, name, kind, n, max(n, most), size


def rule_w(S, word_w):
    """A short rule beside the kind word, as the library's `rules` head lays it (point 33): three S.pad_s and half
    the word."""
    return r05(3 * S.pad_s + word_w / 2)


def banner_box(S, state):
    """The banner's plate as laid for this state (kind, name, dread, and the HUD's keys), in the shape's unit."""
    return _laid(S, state)[0]


def _rule(S, box, name):
    """A short rule beside the kind word: the library's plain rule, with the note that names the part it stands for."""
    e = w.rule(S, box, name=name)
    e['note'] = 'STAND-IN: the plain rule by code for the painted pointed rule (kit `divider`, redraw order 2.11, not landed)'
    return e


def banner(S, state):
    plate, name, kind, n, most, size = _laid(S, state); kd = K(KIND_KEY[state['kind']])
    kw = r05(_width(S, kd, KIND_ROLE, KIND_STYLE) + 0.249); wb = kind.centre(w=kw)
    rw = min(rule_w(S, kw), wb.x - S.pad_s - kind.x)
    out = [part(plate, PLATE, name='boss warning banner', role='read'),
           still(S, name, name_words(state), NAME_ROLE, NAME_STYLE, 'boss name in capitals', lines=most, size=size),
           _rule(S, Box(wb.x - S.pad_s - rw, kind.y, rw, kind.h), 'rule before the kind word'),
           still(S, wb, kd, KIND_ROLE, KIND_STYLE, 'boss kind'),
           _rule(S, Box(wb.x1 + S.pad_s, kind.y, rw, kind.h), 'rule after the kind word')]
    for e in out: e['pin'] = PIN        # every piece of the banner hangs from one anchor, so the five keep their places to each other
    return out


def under_hud(S, state):
    """What the warning adds to the field, under the HUD: the faint ring round the knight and the thin dark crimson
    edge, as painted (P2C-143 (s) item 105): whole at the window's border, gone EDGE_PT in. Both lie on the whole
    window with the field (bleed), outside the design box: the field's, with no pin (P2C-141 (e))."""
    R = hud.rooms(S, hud_state(state)); L = hud.geo(S).ppl[0] / S.k            # one knight length at the waves' scale
    c = S.screen; rx = RING_L[state['kind']] * L; ry = rx * RING_SLANT
    rb = Box(r05(c.cx - rx), r05(c.cy - ry), r05(2 * rx), r05(2 * ry)); lw = S.pad_s / 4
    r, g, b = PALETTE[state.get('danger_mark_palette') or 'default']; d = S.pt(EDGE_PT)
    tint = ', '.join(f'linear-gradient(to {side}, rgba({r},{g},{b},1), rgba({r},{g},{b},0) {d:g}px)' for side in ('right', 'left', 'bottom', 'top'))
    return [ring(rb.outset(lw / 2), INK['ring_shade'], lw * 2, name='faint arena ring, shade', bleed=True),
            ring(rb, INK['ring'], lw, name=f'faint arena ring, {RING_L[state["kind"]]} L, moves with the knight (LR29)', bleed=True),
            rect(S.screen, tint, name='thin dark crimson edge at the window\'s border, as painted (at most one pulse a second)', bleed=True)]


def build(S, m):
    st = dict(m['state'])
    scr = Screen(S, f'{TITLE}, {m["id"]}', ID, ref=m.get('ref'))
    els = list(chrome.hud(S, hud_state(st)))             # back to front: the field first, then the HUD's own parts
    cut = 1 if st.get('field', 'waves') != 'none' else 0
    scr.add(els[:cut]); scr.add(under_hud(S, st)); scr.add(els[cut:])
    scr.add(banner(S, st))
    # ruled, no longer proposals: the upright banner under the slots, across the design box (P2C-51 (a)); the banner as
    # wide as its name asks, never shorter than the bar that replaces it, never wider than its room (P2C-143 (c), item 42);
    # the edge is the painting's thin dark crimson (P2C-143 (s), item 105); a Dread Runner's kind word is RUNNER (P2C-143 (c), item 45)
    scr.propose('The name and the kind word keep their size at every Text size. Why: LR327 (1), a key under '
                '`run.boss.` that is not a sentence does not grow; the name is already the largest word on the field.')
    if (st.get('danger_mark_palette') or 'default') != 'default':
        scr.propose('With a danger palette that is not the default the edge takes that palette\'s core colour, in the '
                    'painting\'s thin form; the plate stays the painted red and the faint ring pale gold. Why: P2C-143 (s) '
                    'rules the painting\'s dark crimson and names no palette; a player who has left red for the marks '
                    'reads the edge as one of them.')
    scr.propose('Clocks: Giant 05:00, level boss and Dread boss 10:00, Runner 07:00, lord 15:00 parked. Why: the '
                'plan\'s four warning times (Screen 17); the other values are a dash (R9).')
    scr.propose('The banner lies over the field and over damage numbers; these pictures show the numbers off. Why: '
                'a hit number that slides under the plate for a moment costs nothing, one drawn over the name costs '
                'the name; the dash fixture models no hits (R9).')
    lay = scr.layout(); lay['notes'] = [NOT_MODELLED]
    lay['over_field'] = True            # P2C-141 (e): shown over the live field; the HUD's pieces carry the HUD's pins, the ring and the edge are the field's (bleed)
    return lay
