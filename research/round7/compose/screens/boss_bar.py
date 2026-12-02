"""Boss bar (Screen 18 of SCREENS-run.md): one design for every boss, the lord too (RULINGS-G2 Part 2, P2-32): a name
plate standing on a separate pointed bar, the name in gold; the lord's notches on the bar; the gate clock's strip,
the Twins' pill and the tags hanging under the bar.

The kit switch of Dec 1 (pieces loaded 11:50 AM MT): the bar's track, the gate clock's track, the Twin pin, the
tags' pill, the gate in its tile, the pause bars, the chevrons and the notice plate are the painted-again pieces.
Kit load 2 (lead/integrate3/KIT-LOAD-2.md; live Dec 1, 5:30 PM MT, STATED by the lead): the name plate is `plate.boss_name` (P2C-131 (a) 5: a dark plate, a gold
double rim, cut corners, a gold stud at each end, on all four shapes).
Kit load 3 (live Dec 1, 7:26 PM MT, STATED by the compose tool builder): the Dread frame is the kit's `bar.boss.dread`
painted again (P2C-131 (a) 4, P2C-190 (k) (3): the heavy frame round the bar alone, a pointed cap with one large boss
at each end laid whole, the rails in whole studs). The frame is the Dread bar's own track: its well is painted clear,
the red fill is cut to it by the tool, and the frame is as high as a well of the bar's height asks (P2-32).
By code and no stand-in: the hatch on a held fill (block boss_warning 9).
STAND-IN (one search finds them), two, both of the tool's release 6 (live Dec 2, 5:00 AM MT, STATED by the lead):
the floor under the Dread frame's clear well is the kit row `bar.boss.dread.floor` (FLOOR; kind `stretch`, a draft
take, not judged), where a dark floor by code stood from Dec 1, 7:50 PM MT (the lead's ruling for P2C-193: lost
health never shows the field); and the paused gate clock's steel is the ramp `bar.fill.steel` (STEEL), cut by the
tool to the well of its track as the gold is, where a square steel face by code stood (P2C-143 (k)). The ramp's two
colours are the ones this module drew, by PROPOSAL; it stands in until the kit holds a steel fill (the lead's mail
`round 4 loaded`, 5:00 AM MT, Dec 2).

The bar is drawn once, here. `block(S, zone, boss)` lays its boxes in the one room the HUD gives (`R['boss_zone']`:
the top edge and the width are the HUD's, the depth is the block's own), `boss_bar(S, R, boss)` returns its
elements, and `dk.hud.hud` calls it whenever `state['boss']` is set and the block is not switched off (P2-1). So
Pause, the HUD's own lord fight and the eleven moments below show the same bar. `deepest(S, zone)` is the deepest
block a fight can show (a name on two lines, the bar, the row under it): the chest and the evolve writers lay their
heads against it (P2-2); `DEEPEST` is the boss dict that draws it.

Rulings, the first over the next: Part 2 P2-1, P2-5 (`{boss} got away.` in the notice plate, in the name plate's
place), P2-31 (the name plate's height is a named value read off the painting), P2-32, P2-53; SHARED S5 (the name
in `value`, Bold; a name that does not hold on one line takes two and the plate grows by the line), L2 (upright:
the block stands right of the slots); blocks `boss_warning 4` to `9` of part2/hud_boss.md; RULINGS-6 R13 to R15.
Plan: Screen 18, LR41 (notches at 2/3 and 1/3), LR63 (the gate clock pauses), LR109 and LR140 (upright phone:
Guarded from the bar's left end, the phase tag to its right end), LR327 (1) (the name and the tags do not grow
with Text size; the got-away sentence does).
Run:  python3 make.py boss_bar --text-scale all
"""
import json
import math
import os

from dk import chrome, measure, widgets as w
from dk.box import Box, r05, union
from dk.chrome import Screen
from dk.el import K, N, LayoutError, el, icon_w, part, rect, text, width_of, words as _words

ID = 'UI57'
TITLE = 'Boss bar'
SHEETS = ['UI56', 'UI57', 'UI83', 'UI19', 'UI20', 'UI51']      # Round 6 UI56-1, UI57-1 to -4, UI83-1; Round 5 UI19, UI20, UI51

R6 = '/home/user/workspace/r6_drafts/references/drafts/round-6/clean/Rouge lite Game - Round 6 %s - Clean - 852x1846.webp'
# the boards' reference pictures (upright phone): the Round 6 painted bar of the same moment
REF = {'bar_lord_phase': R6 % 'UI56-1 take 2', 'bar_lord_guarded': R6 % 'UI83-1_m1 take 2', 'bar_reduce_motion': R6 % 'UI83-1_m1 take 2',
       'bar_level_clear': R6 % 'UI83-1_m2', 'bar_giant': R6 % 'UI57-3_m2', 'bar_dread': R6 % 'UI57-3_m3',
       'bar_runner_running': R6 % 'UI57-3_m4', 'bar_runner_paused': R6 % 'UI57-3_m5', 'bar_runner_escaping': R6 % 'UI57-3_m6',
       'bar_twin': R6 % 'UI57-3_m7'}

_PIECES = json.load(open(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'parts', 'parts.json'), encoding='utf-8'))


def cap_share(pid):
    """A plate's end cap as a share of the plate's height, read from the piece itself (parts/parts.json `caps` and
    `size`): the whole slanted end, which a second line of words must keep clear of."""
    e = _PIECES[pid]; return max(e['caps'][:2]) / e['size'][1]


# ---- named values and roles of the library (dk/README.md section 0a): S.boss_bar_h, S.boss_bar_w, boss_plate_h
# (S.painted; read from UI57-4_m2, UI57-2_m2, UI57-1_m2: out/boss_bar/look/DIFF.md, "After Part 2"); the notice plate w.notice
NAME_ROLE = 'boss_name'        # S5, P2-32: 16, 16, 22, 34, Bold, gold; a fixed role (LR327 (1): it does not grow)
NAME_PART = 'plate.boss_name'  # P2C-131 (a) 5: the lord's name plate, a part of its own (kit load 2)
TAG_ROLE = 'boss_tag'          # block boss_warning 6: 16, 16, 26, 32 on point 33's pill, S.section_pill_h high; a fixed role
TAG_PART = w.kit_piece('section.pill') or 'pill.dark'      # point 33's pill, the library's hook (block boss_warning 6): the kit's `section.pill`,
                               # dark, a gold rim, cut ends, a rivet each end; landed with the kit switch, no stand-in
PAUSE_TILE = w.kit_piece('pause.box')      # the pause tile beside the gate tile: the HUD's Pause box piece, small (PROPOSAL: one sign for one thing;
                               # painted, UI57-3_m5: a dark square with a gold rim and two cream bars)
# ---- this part's own shares, read on the kit's pieces (parts/parts.json) or on the paintings; none is a size
NOTCHES = (2 / 3, 1 / 3)       # LR41: phase marks at 2/3 and 1/3 of the lord's health
NOTCH_OVER = 3                 # kit: the notch stands 3 pt over a 16 pt bar above and below; scaled with the bar (screens/defeat.py reads it)
TWIN_OVER = 4                  # the Twin pin stands 4 pt over a 16 pt bar above and below, scaled with the bar and never past the gap under the
                               # bar (S.pad_s / 2): so the middles of its two diamonds lie on the bar's top and bottom rims, as painted (UI57-3_m7).
                               # MEASURED by me on the piece, Dec 1, between 1:09 and 1:16 PM MT: 22 by 108 px, the diamonds' widest rows 63.5 px apart
BAR_AT = 16                    # the bar height the two figures above were read at
DREAD = 'bar.boss.dread'       # the Dread frame (kit load 3): the bar's own track for a Dread boss; its `well` and `size` are read from the kit's row
FLOOR = 'bar.boss.dread.floor' # STAND-IN, a draft take: the floor under the Dread frame's clear well, the kit's row of release 6 (kind `stretch`: the whole
                               # picture resampled once to its box, never tiled). Before Dec 2, 5:00 AM MT a rectangle by code, rgb(35,31,23), the mean of the
                               # painted floor of `bar.boss.track` (MEASURED by me, Dec 1, 7:33 PM MT; taken by the lead, 7:50 PM MT)
STEEL = 'bar.fill.steel'       # STAND-IN: the paused gate clock's fill, a ramp of release 6 (#aeb6bd over #6f7880, no gloss: this module's own two colours
                               # of before, by PROPOSAL), cut by the tool to the well of its track; until the kit holds a steel fill
GLYPH = 0.5                    # the pause tile: the bars' share of the tile, as the HUD's Pause box lays them (w.pause_box)
HATCH = (1.5, 6)               # the light slanted lines over a held fill: line and pitch in pt (UI83-1_m1 take 2, UI57-3_m5)
INK = {'hatch': 'rgba(255,236,200,.6)'}
DEFAULT = dict(hp=1.0, phase=1, phases=3, guarded=False, clear=False, escape=None, escape_paused=False,
               escaping=False, got_away=False, reduce_motion=False, dread=False)
# P2-2: the deepest block a fight shows on the upright phone: a name on two lines, the bar, the row under it
DEEPEST = dict(kind='runner', dread=True, name='enemy_la4_gold_thief_on_a_sand_strider', hp=0.58, escape=0.62)       # the Dread Runner of Land 4 level 7: the longest name, the Dread frame, the gate clock
GUARDED = dict(kind='lord', name='enemy_la1_castellan_vane', hp=2 / 3, phase=2, guarded=True)      # a lord in a phase break: the two tags on one row (on the upright phone on the plain pill), stacked only where one row does not hold them
# the eight lords (game-plan/ENEMIES-lords.md, one head each; the ids of GAME-PLAN-catalogue.md). deepest() lays a phase break for each:
# with `plate.boss_name` a lord's name can ask more than the plate's room on the upright phone (`The Winter Sovereign`, 163.2 pt in
# a room of 159; MEASURED by me, Dec 1, 6:48 PM MT). By AIR_LEAST it stands on one line with 5.9 pt of air; deepest() still lays
# all eight, so a lord's name that one day takes two lines is counted.
LORDS = ('enemy_la1_castellan_vane', 'enemy_la2_the_horned_warden', 'enemy_la3_the_drowned_baron', 'enemy_la4_pharaoh_of_dust',
         'enemy_la5_the_winter_sovereign', 'enemy_la6_the_ashen_monarch', 'enemy_la7_the_gloaming_queen', 'enemy_la8_the_dawn_archon')


def filled(S, boss):
    """The boss dict with every default set (HUD-STATE.md section 3)."""
    b = dict(DEFAULT, **boss)
    if b['kind'] == 'runner' and boss.get('escape') is None and 'escape' not in boss: b['escape'] = 1.0
    return b


def name_words(boss):
    """The name on the bar: `Dread {base_boss}` for a Dread boss, else `{boss}`."""
    if is_dread(boss): return K('run.boss.dread_name', base_boss=N(boss['name']))
    return K('run.boss.bar_name', boss=N(boss['name']))


def is_dread(boss):
    """A Dread boss, or a Dread of another kind (the HUD's key `dread`: a Dread Runner)."""
    return boss['kind'] == 'dread' or bool(boss.get('dread'))


def _longest(key, style, size):
    return measure.widest_fill(key, style, size)[0]


# ------------------------------------------------------------------ the block's boxes
def plate_h(S, lines=1):
    """The name plate: the named height with one line, and one line of the name's role more for a second (S5)."""
    return S.painted('boss_plate_h') + (lines - 1) * S.line_h(NAME_ROLE)


def plate_side(S, lines=1):
    """From the plate's end to its words: the library's room on the kit's plate (w.plate_pad: the stud's end by the
    row's `clear_from`, and S.pad_s of air), at one line and at two: `plate.boss_name` has cut corners, so no row
    of a second line is cut by a slanted end. Its studs ask 7, 7, 10 pt and 15 px more on each side than the
    stand-in's rivets did (MEASURED by me, Dec 1, 5:44 PM MT): 20, 20, 25 pt and 36 px."""
    h = plate_h(S, lines); one = w.plate_pad(S, NAME_PART, h, S.pad_s)
    if lines == 1 or NAME_PART != 'plate.pointed': return one      # cut corners and a stud: the stud and S.pad_s of air, at any number of lines
    return max(one, r05(h * cap_share(NAME_PART) + 0.249))


def bar_w(S, zone):
    """The bar's length: the named value; on the upright phone from the slots to the design box's edge (P2-32)."""
    v = S.boss_bar_w
    if not v: return zone.w
    if v > zone.w + 0.01: raise LayoutError(f'boss bar on {S.name}: the bar is {v:g} long and its zone {zone.w:g}')
    return v


AIR_LEAST = 0.5                # the lead's ruling of Dec 1, 7:22 PM MT (it goes into P2C-193), for `plate.boss_name` only: a name keeps
                               # S.pad_s of air to each stud; a name that would take a second line with that air and holds on one
                               # with less stands on one line, on a plate as long as the bar, with the air that remains, never
                               # under this share of S.pad_s each side. A name that does not hold even so takes two lines with the
                               # full air. "The air gives way before the name breaks."


def stud_end(S, lines=1):
    """What the plate's stud takes of each end: the plate's side less its S.pad_s of air (12, 12, 17 pt and 25 px on a
    plate of one line: the stud's end by the row's `clear_from`, rounded up to the half)."""
    return plate_side(S, lines) - S.pad_s


def least_side(S):
    """From the plate's end to a name on one line with the least air the ruling gives (AIR_LEAST)."""
    return stud_end(S, 1) + S.pad_s * AIR_LEAST


def name_air(S, width, nm, style='item_name'):
    """The air between a name and each stud: S.pad_s where the name holds with it (on one line, the plate as wide as
    the name asks; on two, the full air); what remains on a plate as long as the bar (`width`) for a name that holds
    on one line only with less."""
    if not squeezed(S, width, nm, style): return S.pad_s
    return (width - width_of(S, nm, NAME_ROLE, style)) / 2 - stud_end(S, 1)


def squeezed(S, width, nm, style='item_name'):
    """True for a name that holds on one line only with less than S.pad_s of air to each stud (AIR_LEAST)."""
    nw = width_of(S, nm, NAME_ROLE, style)
    return width - 2 * plate_side(S, 1) + 1 / 64 < nw <= width - 2 * least_side(S) + 1 / 64


def name_lines(S, width, nm, style='item_name'):
    """1 where the name holds on one line of a plate as long as the bar, with S.pad_s of air to each stud or, where
    that would break it, with what remains down to half of S.pad_s (AIR_LEAST); else 2. Never smaller (S5)."""
    return 1 if width_of(S, nm, NAME_ROLE, style) <= width - 2 * least_side(S) + 1 / 64 else 2


def most_lines(S, width, style='item_name'):
    """The lines the longest name of the game takes on this shape (the tool judges every name's box by it)."""
    size = S.drawn(NAME_ROLE)
    longest = max((_longest(k, style, size) for k in ('run.boss.dread_name', 'run.boss.bar_name')), key=lambda t: measure.width(t, style, size))
    return 1 if measure.width(longest, style, size) <= width - 2 * least_side(S) + 1 / 64 else 2


NOTICE_SKIN = 'notice'          # P2C-4: the got-away line passes, so it stands on the flat `plate.notice` (the kit's frame and its stud, landed with the kit switch)
OWN = ('P2C-51 (b): the got-away plate follows its words, as high as the lines of the sentence it shows, no common height across '
       'runners; P2C-71: marked as sized to its own words (the longest sentence is laid in bar_got_away_longest)')
NOTICE_LINES = (2, 3)          # P2-5: a notice takes up to two lines (the library gives one more at a larger Text size).
                               # Count rules: on the upright phone at 150% the longest runner's sentence takes four in the
                               # bar's 199 pt, so the ceiling goes up one where two do not hold (block boss_warning 8: it wraps)


def escaped_words(b):
    return K('run.boss.escaped', boss=K('run.boss.dread_name', base_boss=N(b['name'])) if is_dread(b) else N(b['name']))


def notice_cap(S, room_w):
    """The least ceiling of NOTICE_LINES under which the library's notice plate holds the longest got-away sentence
    of the game in the bar's width (corrections section C: counted over every legal case). It is a ceiling only:
    a runner's plate takes the lines its own sentence asks (P2C-51 (b))."""
    wd = escaped_words(DEEPEST); nw = w.notice_w(S, wd, most=room_w, skin=NOTICE_SKIN)
    for n in NOTICE_LINES:
        try: w.notice_h(S, wd, nw, n, skin=NOTICE_SKIN); return n
        except LayoutError as e: err = e
    raise err


def notice_box(S, room_x, room_w, b, y, wd=None):
    """The got-away notice's plate. P2C-51 (b): it follows its words: as wide as the sentence shown asks on one
    line, no wider than the bar, centred on it; as high as the lines that sentence takes there at this Text size
    (the library's `follow`). No common height across runners. -> (Box, the lines' ceiling)"""
    wd = wd or escaped_words(b); n = notice_cap(S, room_w)
    nw = w.notice_w(S, wd, most=room_w, skin=NOTICE_SKIN, follow=True)
    return Box(r05(room_x + (room_w - nw) / 2), y, nw, w.notice_h(S, wd, nw, n, skin=NOTICE_SKIN, follow=True)), n


def longest_away(S, zone):
    """The proof for the longest runner: the notice of `Dread Gold-Thief on a Sand Strider got away.` on this shape
    at this Text size. Stops the build if the library's plate does not hold it. -> (Box, the lines' ceiling)"""
    bw = bar_w(S, zone)
    return notice_box(S, zone.x, bw, dict(DEEPEST), zone.y)


def has_row(S, b):
    """Does anything hang under the bar in this state?"""
    if b['got_away']: return False
    if b['kind'] == 'lord': return True
    return b['escape'] is not None or b['kind'] == 'twins'


def hang(S, b, bar, band):
    """How far a piece laid across the bar reaches under the bar's frame in this state: a lord's notch, the Twin pin;
    0 for every other boss. Round 3, read Dec 2: with the row S.pad_s / 2 under the bar the notches' feet stood 1 pt
    over the tags on the phones and on the tags' top rim on the iPad (0.5 pt in) and the computer (1.5 px in), and
    the pin's tip touched `One health for both` on every shape. A thing does not stand on another's."""
    if b['kind'] == 'lord': o = over_bar(bar.h)
    elif b['kind'] == 'twins': o = min(over_bar(bar.h, TWIN_OVER), S.pad_s / 2)
    else: return 0.0
    return max(0.0, bar.y1 + o - band.y1)


def block(S, zone, boss):
    """The block's boxes in the HUD's zone (its x, y and width are used; its depth is this block's own):
    'name' (the name plate's room, or the notice's), 'bar' (the red bar's track), 'band' (the frame the plate stands
    on: the Dread band, else the bar), 'under' (the row under the bar, None where the state has none), 'all'."""
    b = filled(S, boss); bw = bar_w(S, zone); x = zone.x if S.is_upright else r05(zone.cx - bw / 2)
    if b['got_away']: top = notice_box(S, x, bw, b, zone.y)[0].h
    else: top = plate_h(S, name_lines(S, bw, name_words(b)))
    name = Box(x, zone.y, bw, top); bh = S.boss_bar_h
    if is_dread(b):
        # the frame is as long as every other boss's bar (P2C-143 (c), item 42) and as high as a well of the bar's height
        # asks (the kit's row: `well` and `size`); the red bar is the frame's well, from tip to tip (the library's bar_well)
        e = _PIECES[DREAD]; wl = e['well']; ph = e['size'][1]
        band_h = r05(bh * ph / (ph - wl[1] - wl[3])); band = Box(x, name.y1, bw, band_h)
        bar = w.bar_well(S, band, DREAD)
    else:
        band = bar = Box(x, name.y1, bw, bh)
    rows = 2 if (b['kind'] == 'lord' and b['guarded'] and not b['clear'] and tag_pair(S, bw)[1]) else 1      # P2C-51 (c): stacked tags, the last step
    # the row keeps S.pad_s / 2 from the lowest thing over it: the bar, or the foot of a notch or of the Twin pin (hang())
    under = Box(x, band.y1 + hang(S, b, bar, band) + S.pad_s / 2, bw, rows * S.section_pill_h + (rows - 1) * S.pad_s / 2) if has_row(S, b) else None
    return {'name': name, 'bar': bar, 'band': band, 'under': under, 'all': union([name, band] + ([under] if under else []))}


def deepest(S, zone):
    """The deepest block a fight shows (P2-2). A Box: the candidates together. One is DEEPEST: the longest name of
    the game (on two lines where the shape wraps it), the Dread frame, and the row under it. The others are the eight
    lords in a phase break: where Guarded and the phase tag stack (P2C-51 (c)'s last step) their two rows reach lower
    than DEEPEST's one. Since Dec 1, 9:13 PM MT no shape stacks: on the upright phone the two tags stand on one row on
    the plain pill (tag_pair), and a phase break there ends at y 200, not 228.
    MEASURED by me, Dec 1, 7:35 PM MT, with `plate.boss_name`, AIR_LEAST and the Dread frame of kit load 3: the foot
    is DEEPEST's on every shape, y 239.5, 140.5, 258 pt and 307 px. Upright phone: every lord's name on one line (`The
    Winter Sovereign` with 5.9 pt of air), a phase break ends at y 228, DEEPEST on two lines. Sideways phone and
    computer: the longest name on one line (4.03 pt and 7.07 px of air). iPad: the longest name on two lines. A phase
    break ends at y 120.5, 202 pt and 260 px on the three wide shapes. (With the full air kept and the old frame, as
    laid from 6:59 to 7:22 PM MT: 247.5, 145.5, 236.5 pt and 313.5 px.)
    Since Dec 2 the row under a lord's bar stands under the notches' feet (hang()): MEASURED by me, Dec 2, 2:06 AM MT,
    a phase break ends at y 203, 123.5, 206.5 pt and 267 px, and the foot is still DEEPEST's, the four figures above."""
    return union([block(S, zone, DEEPEST)['all']] + [block(S, zone, dict(GUARDED, name=n))['all'] for n in LORDS])


def hud_rooms(S, st):
    from dk import hud                      # the HUD lays this module's block: imported when asked, not at load
    return hud.rooms(S, st)


def zone_of(S, R):
    """The HUD's room for the block (dk.hud.rooms 'boss_zone'): its x, top and width; the depth is this block's."""
    return R['boss_zone']


# ------------------------------------------------------------------ the parts
def hatch(S, box, name):
    """Light slanted lines over a held fill, steady (block boss_warning 9: drawn by code; the same under Reduce
    Motion). No stand-in: no kit piece is owed for it."""
    a, p = S.pt(HATCH[0]), S.pt(HATCH[1]); c = INK['hatch']
    return rect(box, f'repeating-linear-gradient(120deg, {c} 0 {a:g}px, rgba(0,0,0,0) {a:g}px {p:g}px)', name=name)


def health(S, R, b):
    """The red bar in its frame, in R['boss_bar'] (and R['boss_band'] round it for a Dread boss). Guarded: the held
    fill is hatched. A lord's two notches stay on the frame when the bar is empty (Level clear, LR68)."""
    bar = R['boss_bar']
    hp = 0.0 if (b['clear'] or b['got_away']) else max(0.0, min(1.0, float(b['hp'])))
    out = []
    if is_dread(b) and R.get('boss_band') is not None:
        # the Dread frame is the track: the fill is cut to its clear well by the tool. Under the well the kit's floor
        # (FLOOR), laid first: the frame hides its edge, and health that is lost reads dark, as on every other bar
        band = R['boss_band']; well = bar
        out.append(part(Box.ltrb(math.floor(well.x * 2) / 2, math.floor(well.y * 2) / 2, math.ceil(well.x1 * 2) / 2, math.ceil(well.y1 * 2) / 2), FLOOR,
                        name='Dread bar floor (the kit\'s floor piece, under the frame\'s clear well)'))
        out.append(w.bar(S, band, hp, track=DREAD, fill='bar.fill.red', name='boss health bar'))
    else:
        well = w.bar_well(S, bar, 'bar.boss.track')
        out.append(w.bar(S, bar, hp, track='bar.boss.track', fill='bar.fill.red', name='boss health bar'))
    if b['guarded'] and hp > 0:
        tip = min(well.w * hp, well.h / 2)                      # the well's pointed left end stays clear of the square hatch
        out.append(hatch(S, Box(well.x + tip, well.y, well.w * hp - tip, well.h), 'Guarded hatch on the held fill (light slanted lines, steady)'))
    if b['kind'] == 'lord':
        out += [_whole('bar.boss.notch', well.x + well.w * at, bar, NOTCH_OVER, f'phase notch at {at:.2f}') for at in NOTCHES]
    if b['kind'] == 'twins':          # the pin never reaches the pill under the bar
        out.append(_whole('bar.boss.twin', bar.cx, bar, TWIN_OVER, 'Twin pin (two diamonds on the bar\'s rims)', most=S.pad_s / 2))
    return out


def over_bar(bar_h, over=NOTCH_OVER):
    """How far a notch (or, with TWIN_OVER, the Twin divider) stands over a bar that high, above and below: the
    kit's figure at a 16 pt bar, scaled with the bar. Other screens that draw this bar ask it (screens/defeat.py)."""
    return r05(over * bar_h / BAR_AT)


def _whole(pid, cx, bar, over, name, most=None):
    """A fixed piece laid whole across the bar at cx: `over` pt above and below a 16 pt bar, scaled with the bar
    (never more than `most`), as wide as the piece's own shape makes it at that height (never stretched)."""
    o = over_bar(bar.h, over); o = o if most is None else min(o, most); h = bar.h + 2 * o
    return part(w.own_shape(pid, Box(r05(cx - h / 2), bar.y - o, h, h)), pid, name=name)


def name_plate(S, B, b):
    """The name on its plate, standing on the bar's frame: gold, `value`, Bold, on one line where it holds and on
    two where it does not; the plate is as wide as its words need and never longer than the bar. The air to each stud
    gives way before the name breaks (AIR_LEAST). The name's own box
    is as high as the longest name of the game needs on this shape, so the tool judges that name in it.
    The plate is `plate.boss_name` (P2C-131 (a) 5) on all four shapes."""
    room = B['name']; nm = name_words(b)
    n = name_lines(S, room.w, nm); most = max(n, most_lines(S, room.w)); side = plate_side(S, n)
    if n == 1 and squeezed(S, room.w, nm): plate = room      # AIR_LEAST: the plate as long as the bar, the name centred, the air that remains
    else: plate = room.centre(w=r05((width_of(S, nm, NAME_ROLE, 'item_name') if n == 1 else room.w - 2 * side) + 2 * side + 0.249))
    # The name's box. Two lines: the plate less its sides, so the name breaks with the full air. One line: the name is
    # centred in it and must never be broken by the tool's browser (the lead's ruling of 7:22 PM MT, points 1 and 4:
    # the cure of `warning_dread`). Where the longest name of the game holds on one line here the box is laid for one
    # line, which the tool never breaks, and is as wide as the least air leaves. Where the longest name takes two, the
    # box is judged for two lines, so it reaches to the studs' ends: a name on one line then has at least S.pad_s of
    # room in it over its own width, as the warning's has.
    if n > 1: bw_ = room.w - 2 * side
    elif most == 1: bw_ = room.w - 2 * least_side(S)
    else: bw_ = room.w - 2 * stud_end(S, 1)
    box = Box(r05(room.cx - bw_ / 2), r05(room.cy - S.line_h(NAME_ROLE, most) / 2), bw_, S.line_h(NAME_ROLE, most))
    return [part(plate, NAME_PART, name='boss name plate'),
            text(S, box, nm, NAME_ROLE, style='item_name', lines=most, name='boss name', kind='read')]


def notice(S, B, b):
    """`{boss} got away.` (R13) in the library's notice plate, in the name plate's place above the emptied bar
    (P2-5): `body` Bold, cream; it grows with Text size, and so does the plate."""
    room = B['name']; box, n = notice_box(S, room.x, room.w, b, room.y)
    # follow=True: the plate and the words' own box are planned for the words shown, and the words carry P2C-71's mark
    # (OWN): the plate is filled anew for each runner that gets away, so it takes the lines of its own sentence (P2C-51
    # (b); the lead's ruling `Own words` of 2:57 AM MT, Dec 2). The runner with the longest sentence holds by this
    # module's own moment, `bar_got_away_longest`, and by longest_away(), which stops the build. Before Dec 2, 5:00 AM
    # MT: follow=<the bar's width>, the words' own box as wide as the longest sentence asked. On the library's stamp 24
    # a plate keeps its studs a capital's height from the words where that costs its own words no line, so that box
    # came out 160 pt wide on the upright phone under `Fox Plunder-Rider got away.` and the longest sentence, which the
    # text tools now break as `Dread` / `Gold-Thief on` ..., missed in it at 100% and 125% (MEASURED by me, 5:01 AM MT)
    e = w.notice(S, box, escaped_words(b), lines=n, skin=NOTICE_SKIN, follow=True, name='boss got away (passing notice)')
    marked = [c for c in e.get('children', []) if c.get('text_key') or c.get('text') is not None]
    if len(marked) != 1: raise LayoutError(f'boss bar on {S.name}: the got-away notice holds {len(marked)} texts, one is asked')
    marked[0]['own_words'] = True; marked[0]['note'] = OWN
    return [e]


def tag_side(S, give=0.0, pid=None):
    """From a tag pill's end to its word: the pill's own rivet end (the plain pill's rim) and S.pad_s of air
    (w.plate_pad), less what a pair of tags gives up (tag_pair)."""
    return w.plate_pad(S, pid or TAG_PART, S.section_pill_h, S.pad_s) - give


def tag_w(S, w_, side):
    """A tag pill's width: its word (a plain string is measured as it stands: a key's widest fill) and two sides."""
    wd = measure.width(w_, 'heading', S.drawn(TAG_ROLE)) if isinstance(w_, str) else width_of(S, _words(w_), TAG_ROLE, 'heading')
    return r05(wd + 0.249) + 2 * side


def tag_pair(S, bar_w_):
    """Guarded and the phase tag on one row at the bar's two ends (P2C-51 (c)): they keep at least S.pad_s / 2
    between them. Where the words leave less, the four sides of the two pills give up the missing room equally (each the
    next half point, the library's grid), and no side keeps less than S.pad_s / 2 of air by its word. Where that is
    not enough on the upright phone, the two tags take the dark pill's take with no rivets, `pill.dark.plain`, and
    give up side padding by the same rule (the lead's ruling of Dec 1, 9:12 PM MT, a PROPOSAL of the lead: on the three
    wide shapes the state reads at the bar's left end and the phase at its right end, and a stack breaks that reading on
    the one shape where the block's height costs the field most; the words stay as they are). Where one row does not
    hold even so they stack, the state over the phase: P2C-51 (c)'s last step. Counted on the widest phase tag the key
    can show, so it is one answer per shape (corrections section C). -> (side of each pill, stacked?, the pill's part)"""
    air = S.pad_s / 2; far = measure.widest_fill('run.boss.phase', 'heading', S.drawn(TAG_ROLE))[0]

    def fit(pid):
        full = tag_side(S, pid=pid); missing = air - (bar_w_ - tag_w(S, K('run.boss.phase_break'), full) - tag_w(S, far, full))
        if missing <= 0.01: return full
        give = math.ceil(missing / 4 * 2 - 0.01) / 2                          # two pills, two sides each; on the half point the library lays boxes on
        return None if give > S.pad_s - air + 0.01 else full - give

    side = fit(TAG_PART)
    if side is not None: return side, False, TAG_PART
    if S.is_upright:
        plain = w.pill_plate(S, S.section_pill_h, plain=True)                 # by the drawn height (P2C-130 (g)): 24 pt, 72 px, `pill.dark.plain`
        side = fit(plain) if plain.startswith('pill.dark.plain') else None    # never the riveted take in its place
        if side is not None: return side, False, plain
    return tag_side(S), True, TAG_PART


def tag(S, room, w_, *, name, align='center', side=None, pid=None):
    """A state word on point 33's pill, S.section_pill_h high, as wide as its word asks, at the room's left, centre
    or right. It does not grow with Text size. The pill is the kit's `section.pill` (TAG_PART), or the part a pair of
    tags was given (tag_pair)."""
    pid = pid or TAG_PART
    w_ = _words(w_); h = S.section_pill_h; side = tag_side(S) if side is None else side
    pw = tag_w(S, w_, side)
    if pw > room.w + 0.01: raise LayoutError(f'boss bar on {S.name}: the tag `{w_.text}` asks {pw:g} and has {room.w:g}')
    pb = room.left(pw) if align == 'left' else room.right(pw) if align == 'right' else room.centre(w=pw)
    pb = Box(pb.x, room.y, pb.w, h)
    return [part(pb, pid, name=f'{name} pill'),
            text(S, pb.inset(side, 0), w_, TAG_ROLE, style='heading', name=name, kind='read')]


def gate_clock(S, B, b):
    """A Runner's gate clock, as painted (UI57 m4 to m6): a square gate tile at the bar's left end, joined to the
    strip; the strip runs to the bar's right end and drains. Paused: a pause tile next to the gate tile and a steel
    fill with light slanted lines. Run out: `Escaping` in gold inside the strip, between two pairs of chevrons.
    The kit's pieces, landed with the kit switch: `icon.gate` is the portcullis in its own gold-rimmed tile, laid
    whole as the gate tile; `icon.pause` is two cream bars, on the dark face of PAUSE_TILE; `icon.chevrons` is a
    gold double chevron, on the dark strip. Each reads on its ground (P2C-147 (i))."""
    row = B['under']; t = row.h; glyph = r05(t * GLYPH)
    out = [part(w.own_shape('icon.gate', row.left(t)), 'icon.gate', name='gate tile (the portcullis in its tile)', role='read')]
    x = row.x + t
    if b['escape_paused'] and not b['escaping']:
        out.append(el(Box(x, row.y, t, t), 'gate clock paused tile', role='read', part=PAUSE_TILE, icon='icon.pause', icon_h=glyph)); x += t
    if b['escaping']:
        strip = Box.ltrb(x, row.y, row.x1, row.y1); wd = K('run.boss.escape')
        side = w.plate_pad(S, 'bar.escape.track', t, S.pad); ch = r05(S.drawn(TAG_ROLE)); gap = S.pad_s / 2
        cw = icon_w('icon.chevrons', ch)                              # the chevrons' own proportion at the word's size
        tw = r05(width_of(S, wd, TAG_ROLE, 'item_name') + 0.249); inner = strip.inset(side, 0)
        if tw + 2 * (cw + gap) > inner.w + 0.01: raise LayoutError(f'boss bar on {S.name}: Escaping asks {tw + 2 * (cw + gap):g} in a strip of {inner.w:g}')
        wb = inner.centre(w=tw)
        chev = lambda bx, nm: el(Box(bx, r05(strip.cy - ch / 2), cw, ch), nm, role='read', icon='icon.chevrons', icon_h=ch)
        return out + [part(strip, 'bar.escape.track', name='gate clock strip (run out)'),
                      chev(wb.x - gap - cw, 'chevrons before Escaping'), text(S, wb, wd, TAG_ROLE, style='item_name', name='Escaping', kind='read'),
                      chev(wb.x1 + gap, 'chevrons after Escaping')]
    h = min(t, S.boss_bar_h); track = Box.ltrb(x, r05(row.cy - h / 2), row.x1, r05(row.cy - h / 2) + h)
    left = max(0.0, min(1.0, float(b['escape'])))
    if not b['escape_paused']:
        return out + [w.bar(S, track, left, track='bar.escape.track', fill='bar.fill.gold', name='gate clock')]
    # paused: the steel ramp (STEEL), cut by the tool to the well as the gold fill is (0 is the well's left tip, 1 its right
    # tip; G2R-8), so the well's pointed left end is steel too (round 3's fault: a black point left of a square steel face
    # by code; the lead's ruling of 2:57 AM MT, Dec 2). Over it the light lines by code (P2C-143 (k)): the well's two
    # pointed ends stay clear of the square hatch, as under the Guarded hatch (health()). Before Dec 1, 8:52 PM MT the face began
    # a whole end block of the piece in (`caps`, 22 pt on the phones): a dark gap at the left that the running clock has not
    well = w.bar_well(S, track, 'bar.escape.track'); tip = min(well.w / 2, well.h / 2)
    held = Box.ltrb(well.x + tip, well.y, max(well.x + tip, min(well.x + well.w * left, well.x1 - tip)), well.y1)
    return out + [w.bar(S, track, left, track='bar.escape.track', fill=STEEL, name='gate clock (paused)'),
                  hatch(S, held, 'gate clock hatch (paused, light slanted lines)')]


def lone_tag(S, row, w_, name):
    """A tag that stands alone under the bar, centred (Level clear; One health for both). It wears the pill the
    shape's pair of tags wears (tag_pair), so one shape wears one dress: on the upright phone the dark pill with no
    rivets (the lead's ruling of Dec 1, 9:31 PM MT, a PROPOSAL of the lead: "if they hold in the row with no smaller
    word. If one does not hold, it keeps what it has"). Alone it gives up no air: the pill's full side."""
    pid = tag_pair(S, row.w)[2]
    if pid != TAG_PART and tag_w(S, _words(w_), tag_side(S, pid=pid)) > row.w + 0.01: pid = TAG_PART      # it does not hold: it keeps what it has
    return tag(S, row, w_, name=name, side=tag_side(S, pid=pid), pid=pid)


def under_row(S, B, b):
    """The row under the bar, as long as the bar. Lord: the phase tag ends at the bar's right end and Guarded, during
    a phase break, starts at its left end (LR109, LR140), on every shape (ruled: P2C-51 (c), see tag_pair); Level clear
    stands alone, centred. Runner: the gate clock. Twins: One health for both."""
    row = B['under']
    if row is None: return []
    if b['kind'] == 'lord':
        if b['clear']: return lone_tag(S, row, K('run.boss.stage_clear'), 'Level clear')
        ph = K('run.boss.phase', phase=b['phase'], phases=b['phases'])
        side, stacked, pid = tag_pair(S, row.w); h = S.section_pill_h
        if not b['guarded']: return tag(S, row, ph, name='phase tag', align='right', side=side, pid=pid)     # the same pill with and without Guarded
        top = row.top(h); low = row.bottom(h) if stacked else top               # stacked: the state over the phase
        return (tag(S, top, K('run.boss.phase_break'), name='Guarded', align='left', side=side, pid=pid)
                + tag(S, low, ph, name='phase tag', align='right', side=side, pid=pid))
    out = []
    if b['escape'] is not None: out += gate_clock(S, B, b)
    if b['kind'] == 'twins': out += lone_tag(S, row, K('run.boss.twin_label'), 'One health for both')
    return out


def boss_bar(S, R, boss):
    """Every element of the boss bar, in the HUD's room R['boss_zone'] (dk.hud.rooms). boss: the dict of
    HUD-STATE.md section 3."""
    b = filled(S, boss); B = block(S, zone_of(S, R), b)
    top = notice(S, B, b) if b['got_away'] else name_plate(S, B, b)
    out = health(S, {'boss_bar': B['bar'], 'boss_band': B['band']}, b) + top + under_row(S, B, b)
    for e in out: e['pin'] = pin(S)     # every piece of the block hangs from one anchor, so they keep their places to each other
    return out


def pin(S):
    """P2C-141 (e), P2C-151 (c): where the boss's block hangs in a real window. The upright phone: from the top left of
    the real safe box (the block stands right of the level plate, under the slots, and the HUD's left column is pinned
    there); the other three shapes: from the top middle. Agreed with the HUD writer (its RULES.md table), Dec 1."""
    return 'top_left' if S.is_upright else 'top'


# ------------------------------------------------------------------ the list's eleven moments, and three of this module's own
LORD, RAMMER, SENTINEL = 'enemy_la1_castellan_vane', 'enemy_la1_giant_battering_rammer', 'enemy_la2_hollow_sentinel'
WINTER = 'enemy_la5_the_winter_sovereign'                        # the lord with the longest name (MEASURED over LORDS, 6:48 PM MT, Dec 1)
FOX, TWINS = 'enemy_la1_fox_plunder_rider', 'enemy_la6_twin_forge_wardens'
NOT_MODELLED = 'Layout fixture: values not modelled'             # LR102, RULINGS-6 R9


def moments():
    lord = lambda **k: {'fixture': 'C', 'boss': dict({'kind': 'lord', 'name': LORD}, **k)}         # sample C, parked 15:00
    dash = lambda clock, **k: {'fixture': 'dash', 'clock': clock, 'boss': k}                       # no checked sample
    run = dict(kind='runner', name=FOX)
    M = [
        ('bar_lord_phase', 'Land Lord, phase 1', lord(hp=0.78, phase=1),
         'One red bar, notches at 2/3 and 1/3, the tag Phase 1 of 3. Sample C at the parked 15:00'),
        ('bar_lord_guarded', 'Lord phase break (2.0 s)', lord(hp=2 / 3, phase=2, guarded=True),
         'The held fill is hatched with light slanted lines; Guarded and Phase 2 of 3 under the bar. Health stands at the 2/3 gate'),
        ('bar_level_clear', 'The last hit on the lord', dict(lord(hp=0.0, phase=3, clear=True), damage_numbers='off'),
         'The empty frame and both notches stay; Level clear stands alone under it'),
        ('bar_giant', 'A Giant is up (Land 1 level 5 or more)', dash('05:00', kind='giant', name=RAMMER, hp=0.64),
         'The plain red bar with the name, no numbers (R15: a level boss has the same layout)'),
        ('bar_dread', 'A Dread boss is up', dash('10:00', kind='dread', name=SENTINEL, hp=0.71),
         'Dread Hollow Sentinel on the heavier riveted bar frame'),
        ('bar_runner_running', 'A Runner is up, its gate clock runs', dash('07:00', hp=0.58, escape=0.62, **run),
         'The gate clock drains under the health bar, the gate tile at its left end'),
        ('bar_runner_paused', 'The Runner cannot be hit', dash('07:00', hp=0.58, escape=0.62, escape_paused=True, **run),
         'The gate clock stands still: a pause tile next to the gate tile, a steel fill with light slanted lines'),
        ('bar_runner_escaping', 'The gate clock ran out', dash('07:00', hp=0.31, escape=0.0, escaping=True, **run),
         'Escaping in gold inside the gate clock\'s strip, between two pairs of chevrons'),
        ('bar_twin', 'The Twin Forge-Wardens are up', dash('10:00', kind='twins', name=TWINS, hp=0.66),
         'One bar split by the divider, One health for both under it'),
        ('bar_runner_got_away', 'The Runner leaves by its gate', dash('07:00', hp=0.31, escape=0.0, got_away=True, **run),
         'Fox Plunder-Rider got away. in the notice plate where the name stood, over the emptied bar (R13, P2-5)'),
        ('bar_got_away_longest', 'The Dread Runner of Land 4 level 7 leaves by its gate', dash('07:00', got_away=True, **dict(DEEPEST, hp=0.31, escape=0.0)),
         'The longest got-away sentence of the game, Dread Gold-Thief on a Sand Strider got away., on the Dread frame: the proof the notice holds it (this module\'s own moment, as the warning keeps one for the longest name)'),
        ('bar_lord_longest_guarded', 'Phase break of the lord with the longest name', dash('15:00', kind='lord', name=WINTER, hp=2 / 3, phase=2, guarded=True),
         'The Winter Sovereign, Guarded, Phase 2 of 3: on the upright phone the name asks more than plate.boss_name gives with its full air, so it stands on one line on a plate as long as the bar with the air that remains (5.9 pt each side); the two tags on one row on the plain pill (this module\'s own moment: the proof of the least air and of deepest())'),
        ('bar_runner_longest_running', 'The Dread Runner of Land 4 level 7 is up, its gate clock runs', dash('07:00', **DEEPEST),
         'Dread Gold-Thief on a Sand Strider, the longest name of the game, on plate.boss_name over the Dread frame, the gate clock under it: on one line with the air that remains on the sideways phone and the computer, on two lines with the full air on the iPad and the upright phone; the deepest block a fight shows on the three wide shapes (this module\'s own moment: the proof of the least air and of deepest())'),
        ('bar_reduce_motion', 'Phase break under Reduce Motion', lord(hp=2 / 3, phase=2, guarded=True, reduce_motion=True),
         'The same words and place as bar_lord_guarded; the hatch is steady, no flash or shake. A still picture cannot differ'),
    ]
    return [dict({'id': i, 'entry': e, 'state': s, 'note': n}, **({'ref': REF[i]} if i in REF else {})) for i, e, s, n in M]


def build(S, m):
    st = dict(m['state'])
    scr = Screen(S, f'{TITLE}, {m["id"]}', ID, ref=m.get('ref'))
    scr.add(chrome.hud(S, st))              # the field at its ring scale, the HUD, and this bar in the HUD's room
    proposals(scr, S, st)
    lay = scr.layout()
    if st.get('fixture') == 'dash': lay['notes'] = [NOT_MODELLED]
    lay['over_field'] = True            # P2C-141 (e): shown over the live field; the HUD's pieces carry the HUD's pins
    return lay


def proposals(scr, S, st):
    b = st['boss']
    if b['kind'] == 'lord' and not b.get('clear'):
        scr.propose('The lord\'s health share is 0.78 in phase 1 (the HUD writer\'s fixture) and exactly 2/3 at the '
                    'phase break. Why: the plan gives the bar no number; Guarded happens at the gate, so the fill ends on the notch.')
    if b['kind'] in ('giant', 'dread', 'twins', 'runner'):
        scr.propose('Health and gate-clock shares on the bars without a checked sample are picked for the picture '
                    '(Giant 0.64, Dread 0.71, Twins 0.66, Runner 0.58 with 0.62 of the gate clock left; 0.31 as it leaves). '
                    'Why: the plan models no value (LR102); the tile says so.')
    # ruled, no longer proposals (P2C-143 (c), item 42): the Dread frame as long as every other boss's bar, the red bar
    # inside it in the frame's well (counted again with kit load 3: see block()); the running gate clock as
    # high as the health bar, the strip the row's whole height when Escaping stands in it; the got-away plate never
    # wider than the bar. P2C-143 (s), item 102: the longest runner's four lines on the upright phone at 150% stand.
    # P2C-51 (b) and (d): the notice in the name plate's place with the emptied bar under it.
    if b.get('escape_paused') and not b.get('escaping'):
        scr.propose('The pause tile beside the gate tile is the HUD\'s Pause box piece, small, with the kit\'s two cream bars at '
                    'half its height. Why: the painting shows a dark square with a gold rim and two bars (UI57-3_m5); the kit '
                    'holds no empty tile of the gate\'s kind, and one sign for one thing reads at once.')
    if b.get('got_away'):
        longest_away(S, zone_of(S, hud_rooms(S, st)))             # stops the build if the longest sentence does not hold
