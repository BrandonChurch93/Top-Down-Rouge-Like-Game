"""World Map, the realm (list id `world_map`; SCREENS-menus.md lines 15, 479, 497, 558, 603, 616; RULINGS-6 Part 3:
M34 to M38, rules WL, BN and FX; RULINGS-7 TX5; RULINGS-G2 G2R-13 Part 1, G2R-13a, Part 2: P2-3, P2-44, P2-46,
`part2/menus_b.md` world_map 1 to 11, `part2/SHARED.md` N9, S4, S9, N3; `part2/PART2-CORRECTIONS-1.md` P2C-9, P2C-16;
`part2/PART2-CORRECTIONS-2.md` P2C-50 and P2C-66, which stand above them: the computer as painted, the focus ring on
the plaque, the phones' thin plaque, what is tapped, the legend with a controller on the iPad, the flags' place;
P2C-78 and P2C-83: the sideways phone's row; P2C-96 (c): the plaque's band and its studs).

Pick a land; see progress, locks and what opens each locked land. The owner asked for this map and chose its look:
Idea A's painted road through eight lands, a lord flag at each, progress plaques, dense grey-blue fog over the
lands not yet reached. The model sheet is UI70 on every shape (P2-46).

What stands where:
- the realm: the painted map, edge to edge, under everything (full bleed). It moves with the lands;
- the lands: plaque, count, lord flag, and the knight at the current land, on the map, in the open room between
  the header and the tip. Four over four on the iPad and the computer (the order is GRID, one list); one column
  that scrolls on the upright phone; one row that pans on the sideways phone (LR-U7);
- the header (SHARED N9): a Back box, the title plate, the wallet as a plate of its own, all over the map;
- the land tip, the map's detail area (M37): a plate across the foot on the upright phone and on the iPad (P2-46),
  a plate at the foot's right end on the computer (P2C-50 (c): the iPad's one row; the key legend keeps the foot's
  left), a side panel on the sideways phone alone. It always holds the picked land: its name, then its count and
  ENTER, or the two lock lines in their place. One height and one width in every state.
- the computer (P2C-50 (a), (b)): the map fills the screen, no panel stands on it; the plaque is the painted one of
  UI70-1: one line, the name in `label`, the padlock at the name's left, the count on its own pill.

Group 2 parts built here (LIBRARY-2.md): the map that scrolls or pans (`realm`), the fog layer (`fog`), the flag
(`flag`), the progress plaque (`plaque`), the land tip (`tip`).
Search this file for STAND-IN: every place that waits on the kit or the painters is marked so. After the kit
switch of Dec 1 what is left is art owed, not kit (KIT-REDRAW-ORDER.md, "Art owed, not kit": the realm painting,
fog, road and lord flags), and one kit line: the tall plaque until `plaque.land` loads as a nine-slice (TALL_PLAQUE).
Count:  python3 make.py world_map --text-scale all --no-render
"""
import copy, json, math, os
from dk import art, chrome, measure, shapes, widgets as w
from dk import el as _el
from dk.box import Box, r05
from dk.chrome import Screen, Els
from dk.el import El, K, N, F, caps, el, text, picture, rect, line, part, icon_w, width_of, style_for, LayoutError, _measure_style

ID = 'world_map'
TITLE = 'World Map'
SHEETS = ['UI70', 'UI81']          # Round 6 UI70-1 to UI70-4 (the model, P2-46), UI81-1 to UI81-4 m2 (fog lifting) and m6 (fully open)

R6 = '/home/user/workspace/r6_drafts/references/drafts/round-6/clean/Rouge lite Game - Round 6 '
_HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# ------------------------------------------------------------------ THE ROW ORDER (P2-46: Brandon's to confirm)
# How the eight lands stand on the wide map (iPad, computer), row by row, each row read left to right; a number is
# a land's place on the route (0 is Borderland Keep, 7 is Highdawn Terrace). This list alone sets the order: the
# cells, the road, the fog and the focus all follow it.
#   As UI70 paints it (built): the second row runs right to left, so the road is one unbroken line.
#   To turn it back to rows read like text (Idea A as the drafter read it):  GRID = [[0, 1, 2, 3], [4, 5, 6, 7]]
GRID = [[0, 1, 2, 3], [7, 6, 5, 4]]

# ------------------------------------------------------------------ the realm, from the plan
LANDS = ['LA1', 'LA2', 'LA3', 'LA4', 'LA5', 'LA6', 'LA7', 'LA8']       # route order (SCREENS-menus.md line 479)
LORDS = ['enemy_la1_castellan_vane', 'enemy_la2_the_horned_warden', 'enemy_la3_the_drowned_baron',
         'enemy_la4_pharaoh_of_dust', 'enemy_la5_the_winter_sovereign', 'enemy_la6_the_ashen_monarch',
         'enemy_la7_the_gloaming_queen', 'enemy_la8_the_dawn_archon']
# The eight working emblems (STATED SCREENS-menus.md line 479; M36: drawn until Brandon answers).
EMBLEMS = ['white tower on blue-brass', 'bone stag antlers on moss-bronze', 'rusted two-fluke anchor on green-bronze',
           'gold-turquoise split crown mask on sand-ochre', 'ice-spire crown on frost blue',
           'spiked iron censer on blackened steel', 'silver-birch split crown on bruised teal',
           'aged-gold double halo and stone wing on marble white-grey']
LEVELS = 10                         # levels in a land (menu.map.land_count: `{n}/10`)

# The saves the list names. counts: levels cleared in each land; open: how many lands are open.
A = dict(wallet=1997, counts=[3, 0, 0, 0, 0, 0, 0, 0], open=1)        # Save A: SCREENS-menus.md line 456
B = dict(wallet=4825, counts=[9, 0, 0, 0, 0, 0, 0, 0], open=1)        # Save B: line 457
B_VANE = dict(wallet=6533, counts=[10, 0, 0, 0, 0, 0, 0, 0], open=2)  # Save B after Castellan Vane: line 468
# After the Dawn Archon (rule FX; the list: "no invented wallet or tally"): the wallet is a dash. Ten of ten in every
# land is not a tally of a save: a lord stands on Level 10, and a level opens only when the level before is won.
END = dict(wallet=None, counts=[LEVELS] * 8, open=8)
WALLETS = [A['wallet'], B['wallet'], B_VANE['wallet'], END['wallet']]  # every wallet the moments show: the header keeps one arrangement
FX_LABEL = 'Layout fixture: values not modelled'                      # STATED rule FX (LEAD-RULINGS.md line 159)
DASH = '\u2013'

# ------------------------------------------------------------------ this screen's own figures
OWN_WORDS_LIVE = 'own_words' in _el.KEYS      # P2C-71: the mark for a box sized to its own words, when the library and the tools take it
LOCK_SHARE = 0.6        # menus_b world_map 3: the padlock is 0.6 of a one-line plaque's height (line_plaque_h), on every plaque
KNIGHT_ASPECT = 792 / 543           # the piece KN1-1 as cut (art id `knight`), wide by high
SEL_RIM = 1.5           # how far the gold halo of the picked plaque stands out round it (as painted, UI70: a gold glow)
PAST_EDGE = 2           # P2C-147 (j): how far past the window's edge the sideways phone's third plaque starts at rest, so nothing of it shows:
                        # seen by me on the composed picture of Dec 1, 3:19 PM MT, a plaque that starts at the edge itself shows a hairline
                        # there (its drop shadow: styles.json `plate_shadow`, a blur of 1.5); 2 is that blur to the whole point
PAST_FOOT = 4           # P2C-186 (b): how far over a window's top a plaque's foot stands when the plaque is out of view there, so nothing of
                        # it shows: its drop shadow falls 1.5 down with a blur of 1.5 (styles.json `plate_shadow`). Seen and measured by me on
                        # the composed iPad at 150% of Dec 1, 7:02 PM MT (`focus_land`): with the foot 2 pt over the top a hairline of the
                        # shadow showed along the window's top, darker than the ground down to 3.5 pt under the plaque's foot; 4 is that reach
                        # to the whole point. The upright phone's column keeps PAST_EDGE at its top: no hairline shows there (measured by me on the
                        # composed upright phone at 100% of Dec 1, 4:10 to 4:30 PM MT, `focus_land`, rows 456 to 458 of the picture)
EVEN_LINES = True       # seen by me on round 3's pictures of the computer at 125% (Dec 2, 2026, opened 1:56 to 2:03 AM MT): three names stood on one line and
                        # five on two, in plaques of one height and of very unlike widths. Where a name of the eight takes two lines on the
                        # computer, each name breaks at its space, as the iPad's do (UI70-2). False: a name that holds its column stays on one line
ROW_OWN_WIDTHS = True   # the sideways phone's plaques as wide as their own names ask (P2C-160 (a), a PROPOSAL of Project Planner; see plaque_plan). False: one width for the eight (P2C-66 (a), which P2C-160 narrows to the upright column and the iPad)

# Art owed, not kit (KIT-REDRAW-ORDER.md, "Art owed, not kit": "the realm painting, fog, road and lord flags
# (world_map)"). Every stand-in of this module is one of the four; its note starts with these words and the name,
# so the stand-ins can be counted by what is owed (P2C-147 (p)).
def owed(what, more=''): return f'STAND-IN, art owed ({what})' + (f': {more}' if more else '')

# Stand-in art drawn by code (K: none of it is in the kit or the art; it all belongs to the painters' layers).
ROAD = 'rgba(214,188,132,.96)'      # STAND-IN (art owed: road): the sand road of the realm painting
POLE = '#4a3524'                    # STAND-IN (art owed: lord flags): a flag's pole
# The fog: dense cool grey-blue after UI12-1 (SCREENS-menus.md line 479), its own layer above the ground and the road,
# delivered white on black (KIT-RULINGS.md line 25).
FOG = '126,134,146'     # its body colour: the Land view's fog, the same fog (agreed with its writer)
FOG_LIGHT = '172,180,192'           # its lighter drifts: the Land view's
FOG_A = 0.74            # STAND-IN (art owed: fog): how dense: the landmark and the road show through as grey shapes, as on UI70

_STYLES = json.load(open(os.path.join(_HERE, 'styles.json')))
GOLD = _STYLES['treatments']['gold_plain']['color']                   # the padlock's gold (world_map 3): the tool's plain gold ink
_PLAQUE = json.load(open(os.path.join(_HERE, 'parts', 'parts.json')))['plaque.land']     # read only: how the kit holds the plaque

# ------------------------------------------------------------------ the plaque's band and its studs (P2C-96 (c))
# The redrawn `plaque.land` (kit order 3.18) is a nine-slice: a gold band, four cut corners, a plain face, no stud
# painted on it. MEASURED by me on the piece (1927 by 681 px): the band 16 px, the corner's cut 36 px on each leg.
# P2C-96 (c): the band is drawn 4 pt on the phones, 5 pt on the iPad's tall plaque, 9.5 px on the computer, the same
# at every Text size, and the layout names it (`slice_pt`, as a choice card does). The corner block is then 2.25
# times the band (36 px for 16): 9 pt, 11.25 pt, 21.4 px, about 0.3 of the one-line plaque's height, as ruled.
PLAQUE_FRAME = _PLAQUE.get('kind') == 'frame'       # False while the tool's table still holds the piece as a plate, scaled whole in its height (its band then follows the height and `slice_pt` is not read)
SLICE_PER_BAND = (_PLAQUE['slice_pt'] / _PLAQUE['band_pt']) if PLAQUE_FRAME and _PLAQUE.get('band_pt') else 36 / 16
# The tall plaque (iPad). As a plate `plaque.land` cannot be tall (its cut ends grow with its height and would take
# the name's room), so until it loads as a nine-slice the row plate stands in: STAND-IN (kit: `plaque.land`, kit
# order 3.18, waits on the compose tool's table). P2C-140 (g) asks this line looked at again: the day the frame
# loads the tall plaque is `plaque.land` with a stud in each corner, and `plate.row` leaves this screen.
TALL_PLAQUE = 'plaque.land' if PLAQUE_FRAME else 'plate.row'
TALL_AIR = 5.5          # pt from the tall plaque's band to its name, over and under. MEASURED by me: the most that keeps the whole map in view on the iPad at 100% with a controller (P2C-66 (f): two rows ask 434 of 435 pt)
STUD_SHARE = 0.85       # accepted as built by P2C-160 (d): a stud is 0.85 of the band across, to the half point (3.5 pt, 4 pt, 8 px). MEASURED by me on `kit-redraw/order_crops/plaque.land.webp`: the stud about 5 px across on a plaque 47 px high with a band of 6 (error one px); P2C-96 (c) gives the studs no size

# The eight flags, cut as stand-ins from the Round 6 computer map (art index id `map_computer`, UI70-1, 1672 x 941):
# centre x, centre y and side of each flag's square, in px of a 1280 px wide view of it. MEASURED by eye.
FLAG_CUT = [(125, 214, 60), (438, 225, 60), (746, 221, 62), (1047, 221, 62), (1049, 519, 66), (737, 520, 68),
            (435, 518, 68), (136, 520, 72)]
FLAG_STAND_IN = True    # STAND-IN (art). False: the library's marked placeholder in each flag's place

if sorted(i for row in GRID for i in row) != list(range(8)): raise LayoutError('GRID must name each of the eight lands once')


def knight_h(S): return S.knight_marker_h      # SHARED S4: 68, 68, 100 pt, 116 px; one piece, one height on both screens
def panel_w(S): return S.map_panel_w           # the sideways phone's side panel, 216 pt (UI70-4; P2C-50 (a): the computer has none)
def name_role(S): return 'name' if is_tall(S) else 'label'     # P2C-50 (b), P2C-66 (a): the painted name on a one-line plaque is the table's `label` cell (20, 20, 32 Bold); the iPad's tall plaque keeps `name` 22
NAME_STYLE = style_for('name')                 # gold, the display face, Bold: a land's name on every shape


LOCK = 'lock'           # P2-3: 16, 16, 20, 30 Bold: the tip's two lock lines


def name_of(i): return K('menu.map.land_name', land_caps=caps(N(LANDS[i])))
def count_of(n): return K('menu.map.land_count', n=n)


def lock_of(i):
    """The lock lines of a locked land (SCREENS-menus.md line 479, M37): the deed `Beat {lord}`, then the place
    `{land} • Level 10`."""
    return [K('menu.map.land_lock', lord=N(LORDS[i - 1])), K('menu.map.lock_place', land=N(LANDS[i - 1]))]


def moments():
    def mo(i, entry, note, save, **st):
        d = dict(save, selected=st.pop('selected', save['open'] - 1), **st)
        return {'id': i, 'entry': entry, 'state': d, 'note': note}
    ms = [
        mo('realm_save_a', 'Main menu, LEVEL SELECT', 'Save A: wallet 1,997, Borderland Keep 3/10 and open, seven lands fogged and locked, '
           'eight lord flags, the knight on the Keep. The Keep is picked: the tip holds its name, 3/10 and ENTER', A),
        mo('locked_land_tooltip', 'World Map, tap Blackwood Weald', 'Save A. A locked land picked: the tip holds its name, then Beat Castellan '
           'Vane and Borderland Keep, Level 10 in ENTER\'s place. Nothing pops up; no plaque hangs from the land', A, selected=1),
        mo('realm_save_b', 'Main menu, LEVEL SELECT', 'Save B: wallet 4,825, Borderland Keep 9/10, the Weald still fogged and locked', B),
        mo('fog_lifting', 'Mount won, CONTINUE (after Castellan Vane)', 'Save B after Castellan Vane: wallet 6,533, Keep 10/10. The fog is '
           'lifting over Blackwood Weald, now open at 0/10 and picked (menus_b world_map 8, 9); the knight still stands on the Keep', B_VANE,
           selected=1, lifting=1, knight=0),
        mo('fully_open', 'Credits, CONTINUE (after the Dawn Archon)', f'All eight lands open, no fog. {FX_LABEL}: the wallet is a dash; '
           'ten of ten in every land follows from the lord being beaten, it is not a save\'s tally', END),
        mo('scrolled', 'World Map, the map moved to its end', 'Save A. The far lands in view: scrolled on the upright phone, panned on the '
           'sideways phone. The header and the tip have not moved, and the tip still holds Borderland Keep and ENTER', A, far=True),
        mo('focus_land', 'World Map, with a controller', 'Save A, a controller used last. The focus ring round Frostpeak Pass\'s plaque: the map has '
           'moved to keep it in view, the tip holds its lock lines, the legend stands at the foot. The focus follows the road from land to '
           'land and stops at its two ends (it does not wrap)', A, selected=4, focus=4, device='pad'),
    ]
    ms[5]['shapes'] = ['upright_phone', 'sideways_phone']
    ms[0]['ref'] = 'art/cache/map_computer_1280.webp'
    ms[1]['ref'] = 'art/cache/map_upright_phone_1280.webp'
    ms[3]['ref'] = R6 + 'UI81-1_m2_c - Clean - 1672x941.webp'
    ms[4]['ref'] = R6 + 'UI81-1_m6_c - Clean - 1672x941.webp'
    return ms


# ------------------------------------------------------------------ sizes of a land's site on the map
def is_tall(S):
    """The tall plaque (UI70-2: the name on two lines, a rule with a diamond, the count inside): the iPad alone
    (P2-46; P2C-50 (b), (g)). The phones and the computer carry the one-line plaque with the count on its own pill
    on the lower rim (UI70-3, UI70-4, UI70-1)."""
    return S.is_touch and not S.is_phone


def line_plaque_h(S):
    """How high a one-line plaque is. Phones (P2C-66 (a)): the thin plaque the paintings draw, as high as one line of
    `label` and half a small pad above and below (32 pt; 37 and 42 at 125% and 150%). iPad and computer: S.row_h
    (the computer's 73 px is the floor, LR312; P2C-50 (b))."""
    return r05(S.line_h('label') + S.pad_s) if S.is_phone else S.row_h


def padlock_h(S): return r05(LOCK_SHARE * line_plaque_h(S))
def padlock_room(S): return icon_w('icon.padlock', padlock_h(S)) + S.pad_s          # the padlock and the air to the word


def band(S):
    """The plaque's gold band as drawn (P2C-96 (c)): 4 pt on the phones, 5 pt on the iPad, 9.5 px on the computer,
    the same at every Text size."""
    return 4 if S.is_phone else 5 if S.is_touch else 9.5


def slice_pt(S): return round(band(S) * SLICE_PER_BAND, 3)       # what the layout names on every `plaque.land`: the corner block that draws the band at band(S)
def stud(S): return r05(STUD_SHARE * band(S))                    # a stud's width: 3.5 pt, 4 pt, 8 px


def plaque_end(S):
    """From a one-line plaque's end to its name or its padlock: the band, the stud standing half its own width
    clear of the band, and half a stud of air (band and two studs: 11 pt on the phones, 25.5 px on the computer;
    the same at every Text size). MEASURED by me on the model sheets: UI70-4 paints the name about 14 pt in on its
    35 pt plaque, UI70-1 about 34 px in on its 55 px plaque. A name and a padlock never lie on a stud."""
    return r05(band(S) + 2 * stud(S))


def tall_sides(S):
    """The tall plaque's insets (across, up and down), from its edge to its name, its padlock and its count.
    On the kit's nine-slice: across, past the corner stud (the corner block, three quarters of a stud and 1 pt of
    air: 15.5 pt); up and down, the band and TALL_AIR (10.5 pt). The padlock, taller than the name's first line,
    is kept 1 pt off the band (plaque()). On the row plate that stands in until then: w.row_in(S), as built."""
    if not PLAQUE_FRAME: return w.row_in(S), w.row_in(S)
    return r05(slice_pt(S) + 0.75 * stud(S) + 1 + 0.249), r05(band(S) + TALL_AIR)


def studs(S, pb, i, tall):
    """The plaque's studs, laid by code (P2C-66 (e), P2C-96 (c)): the kit's stud piece (`plate.lesson.stud`), one at
    each end at mid-height on a one-line plaque; one in each corner on the iPad's tall plaque, as UI70-2 paints it.
    None on the row plate that stands in for the tall plaque (it carries its own rivets)."""
    if tall and not PLAQUE_FRAME: return []
    pid = w.kit_piece('plate.lesson')[1]; d = stud(S); b = band(S)
    if not tall:
        at = [(pb.x + b + d / 2, pb.cy - d / 2, 'left'), (pb.x1 - b - 1.5 * d, pb.cy - d / 2, 'right')]
    else:
        c = slice_pt(S) - d / 4                     # just inside the corner's cut, clear of the band's slant
        at = [(pb.x + c, pb.y + c, 'top left'), (pb.x1 - c - d, pb.y + c, 'top right'),
              (pb.x + c, pb.y1 - c - d, 'bottom left'), (pb.x1 - c - d, pb.y1 - c - d, 'bottom right')]
    return [part(Box(r05(x), r05(y), d, d), pid, name=f'plaque stud {LANDS[i]} {where}') for x, y, where in at]


def _name_lines(S, i, width):
    return measure.line_widths(name_of(i).text, _measure_style(NAME_STYLE), S.drawn(name_role(S)), width)


def plaque_plan(S, max_w=None, open_n=1):
    """The sizes of every progress plaque on this shape at this Text size; one height for the eight.
    Phones, one line, one width for the eight (P2C-66 (a)): the thin plaque, the name in `label`: the longest name
    on one line, the padlock's room and the two ends with their studs (plaque_end). Where that is wider than max_w
    the name takes a second line and the plaque grows as high as that needs (G2R-13a: a name stands on up to two
    lines; it is never cut and never smaller).
    Sideways phone (ROW_OWN_WIDTHS; ruled by P2C-160 (a), a PROPOSAL of Project Planner): each plaque as wide as its own name asks, as
    on the computer. Why: with the studs of P2C-96 (c) one width for the eight is 261 pt, and two of them with
    their gap of 14.5 ask 536.5 of the window's 508 (P2C-160 (b)), so the second plaque at rest would be cut through its name's last
    letter again, the fault P2C-78 (b) cured. As wide as their names the first two ask 489 at most, whichever
    lands are open, and both stand whole. MEASURED by me on UI70-4: its first two plaques are not one width.
    On the row a plaque keeps one width in every save (the padlock's room stays when the land opens and the name
    is centred, as on the upright phone's column), so no land moves when one opens: the third plaque stands at
    the window's edge at rest in every save (P2C-147 (j)).
    Computer, one line (P2C-50 (b)): the same form, the name in `label`; each plaque is as wide as its own name asks
    (`pws`), with the padlock's room while the land is locked (open_n: how many lands are open). `pw` is the widest a
    plaque can be, a locked land's, whatever is open: the cells, the flags and the knight are placed by it, so no
    control moves when a land opens. A name that does not hold its column (max_w) takes two lines.
    iPad, tall: the name always on two lines (its box is as wide as the longest single word, so every name breaks as
    UI70-2 paints it), a rule with a diamond, the count. The padlock stands at the left of the name's first line
    (menus_b world_map 3). `low`: where that does not hold in a cell with the whole map in view (max_w: the iPad at
    125% and 150%), the padlock stands at the left of the count on every locked plaque, before the map is made to pan."""
    role = name_role(S); st = _measure_style(NAME_STYLE); ih = padlock_h(S); lw = padlock_room(S)
    word = lambda SS: math.ceil(max(measure.widest(name_of(i).text, st, SS.drawn(role), 1) for i in range(8))) + 2
    if is_tall(S):
        side, vside = tall_sides(S); tw = word(S)
        low = max_w is not None and tw + lw + 2 * side > max_w + 0.01
        crow = max(S.line_h('number'), ih if low else 0)
        pw = r05(tw + (0 if low else lw) + 2 * side + 0.249)
        return dict(tall=True, pw=pw, ph=r05(2 * vside + S.line_h('name', 2) + S.pip + crow + 0.249),
                    pws=None, n=2, ih=ih, lw=lw, side=side, vside=vside, tw=tw, low=low, crow=crow, own=False, flag_dx=-pw / 2 + S.pad)
    one = math.ceil(max(width_of(S, name_of(i), role, style=NAME_STYLE) for i in range(8))) + 2
    base = line_plaque_h(S); vpad = S.pad_s if S.is_phone else 2 * S.pad_s; ph = base
    for _ in range(4):
        end = plaque_end(S); pw = r05(one + lw + 2 * end + 0.249)
        if max_w is not None: pw = min(pw, r05(max_w - 0.249))
        room = pw - lw - 2 * end
        if room < word(S): raise LayoutError(f'a land name\'s longest word needs {word(S):g} pt and the plaque gives {room:g} on {S.name}')
        n = max(len(_name_lines(S, i, room)) for i in range(8))
        need = max(base, r05(S.line_h(role, n) + vpad + 0.249))
        if need <= ph: break
        ph = need
    row = S.is_phone and not S.is_upright
    own = not S.is_touch or (row and ROW_OWN_WIDTHS and max_w is None); pws = [pw] * 8; flag_dx = -pw / 2 + S.pad; flag_dxs = None
    if own:
        # EVEN_LINES: on the computer, where one name of the eight needs its second line, the eight are measured on the
        # width of the longest single word, so each breaks at its space and no plaque holds one line in a height for two
        lroom = word(S) if EVEN_LINES and n > 1 and not row else room
        bare = [r05(math.ceil(max(_name_lines(S, i, lroom))) + 2 + 2 * end + 0.249) for i in range(8)]
        # the row keeps each plaque's width in every save: the first land's, which is never locked, as its name
        # asks, the others with the padlock's room, so no land moves when one opens and the painting under the
        # row can keep each landmark under its plaque (P2C-50 (h)); an open land's name is centred, as on the column
        pws = [b + (lw if i >= (1 if row else open_n) else 0) for i, b in enumerate(bare)]
    if own and row:
        flag_dxs = [-p / 2 + S.pad for p in pws]   # the flag keeps its place by its own plaque's left end
    elif own:
        # P2C-66 (h): each flag flush with the left end of the narrowest plaque there can be (an open land's), and
        # clear of the widest count's pill by S.gap or more
        pill = w.pill(S, Box(0, 0, 10000, S.grown(S.pill_h, 'count')), count_of(LEVELS), align='center').b.w
        flag_dx = min(-min(bare) / 2, -pill / 2 - S.gap - S.seal)
    return dict(tall=False, pw=pw, pws=pws, ph=ph, n=n, ih=ih, lw=lw, end=end, room=room, low=False, own=own, flag_dx=flag_dx, flag_dxs=flag_dxs)


def count_lap(S): return r05(S.pad_s / 2)          # the phones' count plate laps the plaque's lower rim by this (UI70-3: joined to the rim)


def site_plan(S, pq, cell_h=None):
    """A land's site under its plaque: the lord flag on its pole at the plaque's left, the knight's place at the
    flag's right, both standing on the road. The flag is its cloth, S.seal across (the tapped part), on a pole twice
    that (MEASURED on UI70-1: 69 across, 129 high). Where the cell is short (a larger Text size) the pole gives way
    first, down to the cloth; the knight keeps his height and stays clear of the plaque and its count."""
    kh = knight_h(S); kw = r05(kh * KNIGHT_ASPECT); fh = 2 * S.seal
    hang = 0 if pq['tall'] else S.grown(S.pill_h, 'count') - count_lap(S)
    # P2C-66 (b): on the phones the plaque and its count are one tapped box, so the flag, a control of its own,
    # starts under the count's foot; on the computer it stands beside the count's pill, under the plaque
    top = pq['ph'] + (hang if S.is_phone else 0)
    least = top + max(S.gap + S.seal, (0 if S.is_phone else hang) + S.gap / 2 + kh)
    h = top + S.gap + fh
    if cell_h is not None and h > cell_h:
        fh = max(S.seal, cell_h - top - S.gap); h = max(least, top + S.gap + fh)
    return dict(kh=kh, kw=kw, fh=fh, h=max(h, least), top=top, hang=hang)


def plan(S, room, open_n=1):
    """Where the eight lands lie, in the map's own space (0, 0 is the upper left of the window at rest). Returns a
    dict: mode ('column', 'row' or 'grid'), win (the window on the screen: the open room the lands show in), cw and
    ch (the size of the whole map), cells (each land's ground), units (each land's site), pq, sp, pan (a pan bar is
    owed), cell (a cell's width)."""
    if S.is_upright:                               # top to bottom, one land under the other (SCREENS-menus.md line 497; UI70-3)
        win = room
        pq = plaque_plan(S, win.w - 2 * S.scroll_w - 2 * S.pad_s); sp = site_plan(S, pq); bh = sp['h'] + 2 * S.pad
        cells = [Box(0, i * bh, win.w, bh) for i in range(8)]
        units = [Box(c.cx - pq['pw'] / 2, c.y + S.pad, pq['pw'], sp['h']) for c in cells]
        return dict(mode='column', win=win, cw=win.w, ch=8 * bh, cells=cells, units=units, pq=pq, sp=sp, pan=False, cell=win.w, fgap=S.gap, seal=S.seal)
    if S.is_phone:                                 # left to right, one row; the pan bar lies on the map's foot (UI70-4)
        win = room.cut_bottom(S.scroll_w, S.pad_s)[1]
        # P2C-78 (b): the first plaque starts at the window's left edge and the plaques stand S.pad apart, so at
        # 100% two plaques stand whole in the window; the last plaque ends at the map's end. A land's ground runs
        # from the middle of one gap to the middle of the next.
        pq = plaque_plan(S, open_n=open_n); sp = site_plan(S, pq, win.h - S.pad_s); g = S.pad
        if pq['own']:
            # P2C-147 (j): at rest the thing cut by the window's edge shows a third of itself or more, or nothing,
            # and a gap moves by the few points that takes. With the plaques as wide as their names the third one
            # would show 9 pt at rest (MEASURED by me at 100%, a new save: 220, 259, and gaps of 10 in 508). So the
            # gap is what stands the third plaque PAST_EDGE past the window's edge (15.5 pt; the widths are the same
            # in every save), where that is S.pad_s or less over S.pad; else S.pad, as P2C-78 (b) rules it.
            first = plaque_plan(S, open_n=1)['pws']; spare = (win.w + PAST_EDGE - first[0] - first[1]) / 2
            if S.pad < spare <= S.pad + S.pad_s: g = r05(spare)
        cellw = pq['pw'] + g
        if sp['h'] + S.pad_s > win.h + 0.01: raise LayoutError(f'a land needs {sp["h"] + S.pad_s:g} pt and the map is {win.h:g} pt high on {S.name}')
        xs = [sum(pq['pws'][:i]) + i * g for i in range(8)]; cw = xs[7] + pq['pws'][7]      # one width for the eight: i * cellw; as wide as their names (ROW_OWN_WIDTHS): one after the other
        units = [Box(xs[i], S.pad_s, pq['pws'][i], sp['h']) for i in range(8)]
        # One edge between two lands, taken once and used by both: with a gap of 15.5 pt the edge stands on a quarter
        # point, and the two sums (this land's end and half a gap; the next land's start less half a gap) rounded
        # apart, half a point, so a dark line of the backdrop stood between two grounds (seen by me on the composed
        # sideways phone at 100%, Dec 1, 4:39 PM MT: `scrolled`, `focus_land`, `fully_open`).
        edges = [0] + [r05(units[i].x1 + g / 2) for i in range(7)] + [cw]
        cells = [Box.ltrb(edges[i], 0, edges[i + 1], win.h) for i in range(8)]
        return dict(mode='row', win=win, cw=cw, ch=win.h, cells=cells, units=units, pq=pq, sp=sp, pan=True, cell=cellw, reach=max(S.pad_s, w.ring_reach(S), w.glow_reach()))      # P2C-172 (b): a light reaches by its own reach, the ring 7 pt, the gold glow 10
    # the whole realm in view, as GRID lays it. At a larger Text size a cell is as large as its plaque and its site
    # need, and the map then pans or scrolls (M34: the map scrolls or pans; nothing is made smaller)
    rows = len(GRID); cols = max(len(r) for r in GRID); pan = scroll = False
    nat = room.w / cols - S.gap                    # the plaque's room in a cell with the whole map in view
    for _ in range(3):
        win = room.cut_bottom(S.scroll_w, S.pad_s)[1] if pan else room
        avail = win.w - (2 * S.scroll_w if scroll else 0)
        pq = plaque_plan(S, nat, open_n); cellw = max(avail / cols, pq['pw'] + S.gap)
        sp = site_plan(S, pq, win.h / rows); cellh = max(win.h / rows, sp['h'])
        now = (cols * cellw > avail + 0.5, rows * cellh > win.h + 0.5)
        if now == (pan, scroll) or (not now[0] or pan) and (not now[1] or scroll): break
        pan, scroll = pan or now[0], scroll or now[1]
    air = max(0, min(S.pad, cellh - sp['h'])); cells = [None] * 8
    # Where the map pans or scrolls, a plaque stands at the window's very edge at rest and the window cut the picked
    # plaque's gold glow in a straight line (seen by me on the composed iPad at 150%, Dec 1, 3:36 PM MT: the first
    # land's glow cut at the window's left, 4 pt from the plaque; and the last column's plaque under the scroll bar
    # at the pan's end). So the map keeps the glow's own reach (P2C-172 (b): w.glow_reach(), 10 pt) before its first
    # column and over its first row, and after its last column that or the scroll bar's room, whichever is more.
    # The grounds of the first column and the first row run on to the map's edge.
    reach = w.glow_reach(); side = (cellw - pq['pw']) / 2
    lx = max(0, r05(reach - side)) if pan else 0; tx = max(lx, 2 * S.scroll_w if scroll else 0) if pan else 0
    ly = max(0, r05(reach - air)) if scroll else 0
    if ly:
        # P2C-147 (j): at rest the window's foot shows a third of the last row's flag or more, or nothing of it. Where
        # the room over the first row would leave less, that room gives the few points back (the glow's faint outer
        # edge is then cut over the first row: on the iPad at 150%, 7.5 pt of the 10).
        shown = win.h - (ly + (rows - 1) * cellh + air + sp['top'] + S.gap)
        if 0 < shown < S.seal / 3: ly = max(0, ly - math.ceil((S.seal / 3 - shown) * 2) / 2)
    for r, row in enumerate(GRID):
        for c, i in enumerate(row):
            cells[i] = Box.ltrb(0 if c == 0 else lx + c * cellw, 0 if r == 0 else ly + r * cellh, lx + (c + 1) * cellw, ly + (r + 1) * cellh)
    units = [None] * 8
    for r, row in enumerate(GRID):
        for c, i in enumerate(row): units[i] = Box(lx + c * cellw + side, ly + r * cellh + air, pq['pw'], sp['h'])
    ch = max(ly + rows * cellh, win.h); top1 = ly + air
    if scroll and rows > 1:
        # P2C-186 (b): at a window's top the cut falls in a plate's padding or between two rows, never through
        # letters. The game itself moves the map to a land that is focused or holds the knight (offset()). Where the
        # least move that shows such a land of the last row (its plaque whole with its glow, a third of its flag and
        # of the knight, P2C-147 (j)) would cut the first row's plaques below their upper padding (the iPad at 150%
        # with a controller: the legend's row takes 49 pt of the window), the map must be able to move on until the
        # first row's plaques are out of view, so that the cut falls between the two rows: the map's foot runs on
        # by the points that takes (33 pt there), as ground under the last row. Seen by me in the layouts of Dec 1,
        # 5:15 PM MT: `focus_land` on the iPad at 150% showed 19% of the first row's plaques, cut through the count.
        lo = _least_move(dict(win=win, sp=sp, fgap=S.gap, seal=S.seal), Box(0, ly + (rows - 1) * cellh + air, pq['pw'], sp['h']), True)
        # P2C-193 (e), (ac): the map's end, where a drag leaves it, is a place of rest, and the top there cuts no
        # letters: a tail is owed where it would. Counted by me in every state, Dec 2, 3:04 to 3:07 AM MT: on the iPad at 125%
        # (by touch the end stood at 33 pt, with a controller at 77) and at 150% by touch (78.5) the end stop's top
        # cut the first row's names through their letters. No moment draws the iPad's map at its end. So the same
        # tail stands wherever the end stop would fall in the first row's plaques below their upper padding.
        end = ch - win.h
        if lo > top1 + _top_pad(pq) + 0.01 or top1 + _top_pad(pq) + 0.01 < end < top1 + sp['top'] + PAST_FOOT:
            ch = max(ch, r05(top1 + sp['top'] + PAST_FOOT + win.h))
    return dict(mode='grid', win=win, cw=max(lx + cols * cellw + tx, win.w), ch=ch, cells=cells, units=units, pq=pq, sp=sp, pan=pan, cell=cellw,
                fgap=S.gap, seal=S.seal)


def _top_pad(pq): return max(0, pq.get('vside', 0) - 1)       # how far into a tall plaque's upper padding a window's top may cut (P2C-186 (b))


def _least_move(P, u, here):
    """The least move down that shows the land at u in the window: its plaque whole with its gold glow, and a third
    or more of its flag and, where the knight stands there, of the knight (P2C-147 (j), carried to the place the map
    moves to)."""
    sp = P['sp']; need = [u.y + sp['top'] + w.glow_reach(), u.y + sp['top'] + P['fgap'] + P['seal'] / 3]
    if here: need.append(u.y + sp['h'] - sp['kh'] * 2 / 3)
    return max(0, math.ceil((max(need) - P['win'].h) * 2) / 2)


def offset(P, i, far=False, here=False):
    """How far the map is moved (across, down): to its end; or not at all on an axis while land i's site lies
    wholly in the window there; or so far that land i lies in the middle of the window. So a tap on a land in view
    never shifts the map."""
    win = P['win']; u = P['units'][i]; mx = max(0, P['cw'] - win.w); my = max(0, P['ch'] - win.h)
    if far: return r05(mx), r05(my)
    ox = 0 if u.x1 <= win.w + 0.01 else r05(max(0, min(mx, u.cx - win.w / 2)))
    oy = 0 if u.y1 <= win.h + 0.01 else r05(max(0, min(my, u.cy - win.h / 2)))
    if P['mode'] == 'column' and 0 < oy < my: oy = _column_place(P, u, oy, my)
    if P['mode'] == 'grid' and oy > 0:
        # P2C-186 (b): the window's top never cuts a plaque through its letters at the place the map moves to. Where
        # it would, the map moves the least that shows land i (_least_move) if the cut then falls over the first
        # row's plaques or in their upper padding (the iPad at 125%: the map does not move; at 150% by touch with the
        # knight in the second row: 12 pt); else it moves on until those plaques are out of view (plan() gives the
        # map the length for it: the iPad at 150% with a controller).
        # Since the end stop's tail (plan(); P2C-193 (e), (ac)) the map can move further than a land asks: the place
        # is the least move itself, not the land's middle held back by the map's end, which gave the same places before.
        h = P['sp']['top']; oy = r05(_least_move(P, u, here))
        for v in sorted(P['units'], key=lambda b: -b.y):
            if v.y + _top_pad(P['pq']) + 0.01 < oy < v.y + h + PAST_FOOT: oy = r05(min(my, v.y + h + PAST_FOOT))
    return ox, oy


def _column_place(P, u, at, my):
    """The place the upright phone's map takes when the game brings it to the land at u: the nearest place to `at`
    (the land in the middle of the window) at which the land in hand is whole in view (its plaque, its count, its
    flag and the knight's place) and neither the window's top nor its foot falls in another land's plaque or count.
    The lead's words of Dec 2, 2:57 and 3:06 AM MT (PROPOSALS of Project Planner for P2C-194): a brought place takes
    the foot's test; a name with the figure under it is one label, and an edge shows none of it or all of it; half
    the capitals at a foot is the floor, not the aim, and a line is shown whole or hidden whole where that costs no
    other part. A plaque with its count is one tapped box here, so the test is on that box, PAST_EDGE clear of the
    edge, and no ink is measured: the top cuts over a plaque or under its count, and so does the foot. This takes
    the place of the sliver hidden at the top (P2C-147 (j), P2C-161 (d): under a third of a plaque and its count),
    which it holds. Seen by me on round 3's `focus_land` at 150%: the foot cut the next land's count through its
    figures' feet (83% of their height in view); and counted in every state, Dec 2: by touch at 100% and 125% the top
    fell between the name and the count of the land above lands 3 to 7. Where no such place is, `at` stands."""
    win = P['win']; h = P['sp']['top']; e = PAST_EDGE
    def clean(o):
        return not any(v.y - e + 0.01 < edge < v.y + h + e - 0.01 for v in P['units'] for edge in (o, o + win.h))
    lo = max(0, u.y1 - win.h); hi = min(my, u.y - e)
    good = [c / 2 for c in range(math.ceil(lo * 2 - 1e-6), math.floor(hi * 2 + 1e-6) + 1) if clean(c / 2)]
    return min(good, key=lambda o: (abs(o - at), o)) if good else at


def site_boxes(S, P, i):
    """The boxes of land i's site in the map's space: plaque, flag cloth, the pole's foot, the knight, and the point
    the road runs through (under the knight's feet)."""
    u = P['units'][i]; pq, sp = P['pq'], P['sp']; pw = pq['pws'][i] if pq['own'] else pq['pw']
    pb = Box(r05(u.cx - pw / 2), u.y, pw, pq['ph']); foot = u.y + sp['h']      # the plaque centred over its land (P2C-50 (b))
    dx = pq['flag_dxs'][i] if pq.get('flag_dxs') else pq['flag_dx']
    fb = Box(r05(u.cx + dx), u.y + sp['top'] + S.gap, S.seal, S.seal)   # the flag by the land's place: on the grid it does not move when a land opens
    kb = Box(fb.x1 + S.gap, foot - sp['kh'], sp['kw'], sp['kh'])
    return dict(plaque=pb, flag=fb, pole_foot=min(foot, fb.y + sp['fh']), knight=kb, road=(kb.cx, foot - S.pad_s))


# ------------------------------------------------------------------ the realm painting (stand-ins), under everything
def grounds(S, P):
    """Each land's ground on the backdrop, in the backdrop's space: its cell, carried out to the screen's edges
    where the cell lies on the map's edge, so the painting fills the screen under the header and the tip (UI70).
    Returns (boxes, the backdrop's whole width, its whole height, the shift from the map's space)."""
    win = P['win']; scn = S.screen; dx, dy = win.x - scn.x, win.y - scn.y
    bw = dx + P['cw'] + (scn.x1 - win.x1); bh = dy + P['ch'] + (scn.y1 - win.y1)
    out = []; ex = max(c.x1 for c in P['cells']); ey = max(c.y1 for c in P['cells'])
    for c in P['cells']:      # the last column and the last row reach the edge also where the cells end short of it (the room kept for a scroll bar)
        x0 = 0 if c.x < 0.5 else c.x + dx; x1 = bw if c.x1 > ex - 0.5 else c.x1 + dx
        y0 = 0 if c.y < 0.5 else c.y + dy; y1 = bh if c.y1 > ey - 0.5 else c.y1 + dy
        out.append(Box.ltrb(r05(x0), r05(y0), r05(x1), r05(y1)))
    return out, bw, bh, (dx, dy)


def ground(S, g, i):
    """The painted ground of one land. STAND-IN (art owed: the realm painting): the land's own Round 3 painting,
    cropped to its ground. Order: one clean realm painting for each shape (no plaque, flag, marker or fog painted
    in), the size of the whole map."""
    return picture(g, art.path(LANDS[i], S=S, box=g), bleed=True, name=f'realm ground {LANDS[i]} (STAND-IN: the land\'s painting)',
                   note=owed('the realm painting', 'the land\'s own painting stands here; painter order: the clean realm painting, Idea A, top-down, with the road'))


def _spline(pts, n):
    """Points along one smooth line through pts (Catmull-Rom), n pieces between each two."""
    q = [pts[0]] + list(pts) + [pts[-1]]; out = [pts[0]]
    for j in range(1, len(q) - 2):
        p0, p1, p2, p3 = q[j - 1], q[j], q[j + 1], q[j + 2]
        for k in range(1, n + 1):
            t = k / n
            out.append(tuple(0.5 * (2 * p1[a] + (p2[a] - p0[a]) * t + (2 * p0[a] - 5 * p1[a] + 4 * p2[a] - p3[a]) * t * t
                                    + (3 * p1[a] - 3 * p2[a] + p3[a] - p0[a]) * t ** 3) for a in (0, 1)))
    return out


def way(S, P):
    """The points the road runs through, in route order, in the map's space: under the knight's place of each land,
    and between two lands a bend through open ground, so the road winds as Idea A's does. One unbroken road
    whatever GRID says: where the next land is not a neighbour it crosses the open ground between the rows."""
    A = [site_boxes(S, P, i)['road'] for i in range(8)]; pts = [A[0]]; bend = 2 * S.pad
    for j in range(7):
        (x0, y0), (x1, y1) = A[j], A[j + 1]; s = 1 if j % 2 == 0 else -1
        if P['mode'] == 'column': pts.append(((x0 + x1) / 2 + s * bend, (y0 + y1) / 2))      # down the middle, under the next plaque (UI70-3)
        elif abs(y1 - y0) < 1: pts.append(((x0 + x1) / 2, y0 + s * bend / 2))                # along a row: a low wave (UI70-4)
        elif abs(x1 - x0) < P['cell'] / 2:                                                   # the turn: out to the near side, down to the row below
            out = P['cell'] * 0.35 * (1 if x0 > P['cw'] / 2 else -1)
            pts.append((x0 + out, (y0 + y1) / 2))
        else: pts.append(((x0 + x1) / 2, (y0 + y1) / 2))                                     # GRID turned back: across the ground between the rows
        pts.append(A[j + 1])
    return pts


def road(S, P, d):
    """The painted road that joins the lands in route order. STAND-IN (art owed: road) drawn by code, S.pad wide
    (MEASURED on UI70: about 14 pt, sand-coloured); it belongs to the realm painting. The note stands on the first
    piece alone: the road is one thing owed."""
    pts = [(x + d[0], y + d[1]) for x, y in _spline(way(S, P), 6)]
    return [line(x1, y1, x2, y2, ROAD, S.pad, cap='round', name=f'road piece {j + 1} (STAND-IN by code)', bleed=True,
                 note=owed('road', 'drawn by code in pieces; it belongs to the realm painting') if j == 0 else None)
            for j, ((x1, y1), (x2, y2)) in enumerate(zip(pts, pts[1:]))]


def _banks(i):
    """Light drifts inside one land's fog, so it reads as cloud; each lies wholly inside the land's ground, so the
    layer has no seam. The same for a land every time."""
    out = []
    for j, (rx, ry, a) in enumerate(((30, 9, .42), (24, 7, .36), (34, 11, .3), (20, 6, .34))):
        r = lambda n: ((i * 73 + j * 151 + n * 37 + 11) * 2654435761 % 997) / 997
        x = round(rx + r(1) * (100 - 2 * rx)); y = round(ry + (j + r(2)) / 4 * (100 - 2 * ry))
        out.append(f'radial-gradient(ellipse {rx}% {ry}% at {x}% {y}%,rgba({FOG_LIGHT},{a}) 0%,rgba({FOG_LIGHT},{a * .4:.2f}) 60%,rgba({FOG_LIGHT},0) 100%)')
    return out


def _side(a, b):
    """Where ground b lies against ground a: the box of the shared edge's run and the way from a into b, or None."""
    y0, y1 = max(a.y, b.y), min(a.y1, b.y1); x0, x1 = max(a.x, b.x), min(a.x1, b.x1)
    if y1 - y0 > 1 and abs(b.x - a.x1) < 1: return 90, (a.x1, y0, y1)
    if y1 - y0 > 1 and abs(b.x1 - a.x) < 1: return 270, (a.x, y0, y1)
    if x1 - x0 > 1 and abs(b.y - a.y1) < 1: return 180, (a.y1, x0, x1)
    if x1 - x0 > 1 and abs(b.y1 - a.y) < 1: return 0, (a.y, x0, x1)
    return None


def fog(S, G, st):
    """The fog over the locked lands: its own layer above the ground and the road, under the flags and the plaques,
    which stay crisp (SCREENS-menus.md line 479). STAND-IN (art owed: fog) drawn by code; the order is one fog layer, white on
    black (KIT-RULINGS.md line 25). It is dense; the landmark and the road show through as grey shapes. Where it meets
    an open land it thins over a short run. st['lifting']: the fog half gone over that land, thinning from the side
    the road comes in (the handoff after a lord falls; UI81 `_m2_c`). G: the lands' grounds on the backdrop."""
    lift = st.get('lifting'); e = r05(S.seal * 0.75); out = []
    note = owed('fog', 'drawn by code after UI12-1 and UI70; painter order: fog layer, white on black')
    for i in range(st['open'], 8):
        out.append(el(G[i], f'fog layer (white on black) over {LANDS[i]}', fill=','.join(_banks(i) + [f'rgba({FOG},{FOG_A})']), bleed=True, note=note))
    lift_way = None
    if lift is not None:
        sd = _side(G[lift - 1], G[lift]) if lift > 0 else None; lift_way = sd[0] if sd else 180
        ramp = f'linear-gradient({lift_way}deg,rgba({FOG},0) 0%,rgba({FOG},.12) 30%,rgba({FOG},.5) 68%,rgba({FOG},{FOG_A}) 100%)'
        out.append(el(G[lift], f'fog layer (white on black) lifting over {LANDS[lift]}', fill=ramp, bleed=True,
                      note=owed('fog', 'the fog half lifted, drawn by code (UI81 m2: the cloud curls back, rays fall on the land); painter order: fog layer')))
    for o in range(st['open']):                    # the soft run where fog meets an open land
        for f in range(st['open'], 8):
            sd = _side(G[o], G[f])
            if sd is None: continue
            deg, (at, lo, hi) = sd
            if o == lift and deg == (lift_way + 180) % 360: continue
            a = G[o]
            box = {90: Box(at - e, lo, e, hi - lo), 270: Box(at, lo, e, hi - lo), 180: Box(lo, at - e, hi - lo, e), 0: Box(lo, at, hi - lo, e)}[deg]
            ramp = f'linear-gradient({deg}deg,rgba({FOG},0) 0%,rgba({FOG},.3) 55%,rgba({FOG},{FOG_A}) 100%)'
            out.append(el(box, f'fog layer (white on black): soft edge from {LANDS[f]} into {LANDS[o]}', fill=ramp, bleed=True, note=note))
    return out


# ------------------------------------------------------------------ the lands on the map: plaque, count, flag, knight
def padlock(S, box, i):
    """The padlock of a locked land, inside the plaque (menus_b world_map 3; UI70). The kit's redrawn `icon.padlock`
    is painted steel with gold studs, not the gold padlock UI70 paints (the gold asked here is the ink of a drawn
    glyph; a painted piece keeps its own colours). The land stays in full colour (G2R-13 point 30): the tool's
    `locked` state, which greys, is not used."""
    return el(box, f'padlock {LANDS[i]}', icon='icon.padlock', icon_h=box.h, icon_color=GOLD)


def flag(S, box, i, pole_foot):
    """A land's lord flag: the cloth is the tapped control, S.seal across (LR-U16); it stands on its pole at the
    landmark (UI70). Tapping it picks the land, as the plaque does; it takes no focus ring (P2C-50 (d): one land, one
    marked part, the plaque). The emblem is the lord's (M36), never the player's sunburst (C: UI81 paints the
    sunburst on all eight)."""
    what = f'lord flag {LANDS[i]} ({EMBLEMS[i]})'
    pole = rect(Box(box.x, box.y, r05(S.pad_s / 2), pole_foot - box.y), POLE, name=f'flag pole {LANDS[i]} (STAND-IN by code)',
                note=owed('lord flags', 'the pole, drawn by code'))
    if FLAG_STAND_IN:
        k = 1672 / 1280; cx, cy, s = FLAG_CUT[i]
        kid = picture(box, art.path('map_computer', max_px=2560), crop=[round((cx - s / 2) * k), round((cy - s / 2) * k), round(s * k), round(s * k)],
                      radius=r05(S.seal / 4), name=f'{what}: STAND-IN cut from Round 6 UI70-1')
    else:
        kid = w.placeholder(S, box, f'flag {LANDS[i]}')
    return [pole, el(box, f'flag {LANDS[i]}', role='seal', children=[kid],
                     note=owed('lord flags', f'cut from Round 6 UI70-1; painter order: {what}, a cut-out with a clear ground on its pole, the cloth {S.seal:g} across or more'))]


def plaque(S, pb, i, locked, picked, here, n, pq, focus=False, ring_under=False):
    """A land's progress plaque: a tapped row. Its name gold (`label` on a one-line plaque, `name` on the tall
    one), open or locked alike (point 30); a locked land
    carries the gold padlock. Picked: the kit's gold glow of the `selected` state and a gold halo laid under the
    plaque (UI70 paints the glow; on a pale or golden ground the state's glow alone is lost).
    here: the land the knight stands on: its count is gold (P2-44, world_map 10).
    focus: with keys or a controller the focus ring lies round the plaque, the part that glows (P2C-50 (d)).
    One line (phones, computer): `plaque.land`, the padlock and the name centred as a pair, the count on a small
    plate lapping the lower rim. On the phones the plaque is the thin painted one (P2C-66 (a)) and the tapped box
    is the plaque and its count together (P2C-66 (b)). The kit's redrawn pieces (kit order 3.18): the gold-rimmed
    plaque with cut corners, its band named here (`slice_pt`: P2C-96 (c)), its studs laid by code (studs()); the
    count plate is the redrawn `pill.dark`, gold-rimmed with cut ends and a stud at each end, as the library picks it.
    Tall (iPad): the name on two lines, a rule with a diamond, the count in `number`, a stud in each corner; the
    same piece, or the row plate while TALL_PLAQUE says so."""
    pid = TALL_PLAQUE if pq['tall'] else 'plaque.land'; ih, lw = pq['ih'], pq['lw']; out = []; kids = []
    sl = slice_pt(S) if pid == 'plaque.land' else None          # P2C-96 (c): the layout names the band
    lock_box = lambda x, cy: Box(r05(x), r05(cy - ih / 2), lw - S.pad_s, ih)
    tone = 'gold' if here else None
    if picked: out.append(part(pb.outset(S.pt(SEL_RIM)), pid, effect='glow_gold', slice_pt=sl, name=f'picked halo of plaque {LANDS[i]}'))
    if focus and ring_under:
        # P2C-83: where a plaque may stand at the window's very edge (the sideways phone's row), the land's focus
        # ring is drawn on a bare box of the plaque's size in the halo's layer, under the lands and cut a little
        # outside the window, so it is whole at the row's two ends. It is not pressed; the plaque is.
        out.append(el(pb, f'focus ring of plaque {LANDS[i]}', focus=True)); focus = False
    if not pq['tall']:
        lead = pq['end'] + (lw if locked else 0 if pq['own'] else lw / 2)
        nb = Box(pb.x + lead, pb.y, pb.w - lead - pq['end'] if pq['own'] else pq['room'], pb.h)
        # P2C-71: a box a ruling sizes to its own words carries the mark, so the lint does not read it with another
        # land's name (set once the library's keys hold it)
        why = 'P2C-50 (b)' if not S.is_touch else 'P2C-160 (a), on a row (ROW_OWN_WIDTHS)'
        own = dict(own_words=True, note=f'{why}: this plaque is as wide as its own land\'s name; P2C-71: marked as sized to its own words') \
            if pq['own'] and OWN_WORDS_LIVE else {}
        kids.append(text(S, nb, name_of(i), name_role(S), style=NAME_STYLE, lines=pq['n'], name=f'name {LANDS[i]}', **own))
        if locked: kids.append(padlock(S, lock_box(nb.cx - max(_name_lines(S, i, nb.w)) / 2 - lw, pb.cy), i))
    else:
        side = pq['side']; beside = locked and not pq['low']
        nb = Box(pb.cx - pq['tw'] / 2 + (lw / 2 if beside else 0), pb.y + pq['vside'], pq['tw'], S.line_h('name', 2))
        kids.append(text(S, nb, name_of(i), 'name', lines=2, name=f'name {LANDS[i]}'))
        if beside:
            ls = _name_lines(S, i, nb.w); lh = S.line_h('name')
            lb = lock_box(nb.cx - ls[0] / 2 - lw, nb.cy - (len(ls) - 1) * lh / 2)
            if sl: lb = Box(lb.x, max(lb.y, pb.y + band(S) + 1), lb.w, lb.h)       # never on the band
            kids.append(padlock(S, lb, i))
        kids.append(w.rule_diamond(S, Box(pb.x + side, nb.y1, pb.w - 2 * side, S.pip), name=f'plaque rule {LANDS[i]}'))
        cb = Box(pb.x + side, nb.y1 + S.pip, pb.w - 2 * side, pq['crow'])
        if locked and pq['low']:
            cw = w.L(count_of(n), 'number').width(S); x0 = pb.cx - (lw + cw) / 2
            kids.append(padlock(S, lock_box(x0, cb.cy), i)); cb = Box(r05(x0 + lw), cb.y, cw, cb.h)
        kids.append(text(S, cb, count_of(n), 'number', tone=tone, name=f'count {LANDS[i]}'))
    kids += studs(S, pb, i, pq['tall'])
    pill = None if pq['tall'] else w.pill(S, Box(pb.x, pb.y1 - count_lap(S), pb.w, S.grown(S.pill_h, 'count')), count_of(n), tone=tone,
                                          align='center', valign='top', name=f'count {LANDS[i]}')
    if S.is_phone:
        # P2C-66 (b): the thin plaque is under the touch floor, so what is tapped is the plaque and its count
        # together: one box, the plaque's width, from the plaque's top to the pill's foot. The glow and the focus
        # ring stay round the plaque alone (P2C-50 (d)).
        plate = el(pb, f'plaque plate {LANDS[i]}', part=pid, slice_pt=sl, state='selected' if picked else None, focus=focus or None, children=kids)
        out.append(el(Box(pb.x, pb.y, pb.w, pill.b.y1 - pb.y), f'plaque {LANDS[i]}', role='row', children=[plate, pill]))
        return out
    # P2C-147 (p): a stand-in's note names the part it waits for
    kit = dict(note='STAND-IN, kit 3.18 (plaque.land): plate.row stands here until plaque.land loads as a nine-slice; '
                    'then the tall plaque is plaque.land with a stud in each corner (P2C-96 (c))') if pid != 'plaque.land' else {}
    out.append(el(pb, f'plaque {LANDS[i]}', role='row', part=pid, slice_pt=sl, state='selected' if picked else None, focus=focus or None, children=kids, **kit))
    if pill is not None: out.append(pill)
    return out


def site(S, P, i, st, focus):
    """One land's controls and readouts, in the map's own space: plaque, count, flag, and the knight if he is here
    (M35: drawn, and never the only sign of the current land: its count is gold). SHARED S4: he stands at the right
    of the current land's flag, on the road; he may cover the way, never a control."""
    b = site_boxes(S, P, i); locked = i >= st['open']; here = i == st.get('knight', st['open'] - 1)
    out = plaque(S, b['plaque'], i, locked, i == st['selected'], here, st['counts'][i], P['pq'], focus=focus, ring_under=bool(P.get('reach')))
    out += flag(S, b['flag'], i, b['pole_foot'])
    if here:
        kb = b['knight']
        out.append(picture(kb, art.path('knight', S=S, box=Box(0, 0, kb.w, kb.h)), fit='contain',
                           name='knight marker (KN1-1): you are here'))
    return out


def realm(S, room, st):
    """The map: the painting under everything, the lands on it, and what shows that it goes on (the tool's scroll
    bar where it scrolls; a pan bar on the map's foot where it pans: the tool draws no sideways bar).
    Returns (the backdrop, the lands, the pan bar or nothing, the plan)."""
    P = plan(S, room, st['open']); win = P['win']
    ox, oy = offset(P, st['selected'], st.get('far', False), st['selected'] == st.get('knight', st['open'] - 1))
    G, bw, bh, d = grounds(S, P)
    back = El(name='realm (the painted map, edge to edge)', clip=True, bleed=True, scrollbar=False, box=S.screen.list(),
              children=[ground(S, g, i) for i, g in enumerate(G)] + road(S, P, d) + fog(S, G, st))
    kids = []
    for i in range(8): kids += site(S, P, i, st, bool(S.shows_focus and st.get('focus', st['selected']) == i))
    glow = None; r = P.get('reach')
    if r:
        # P2C-78 (b): a plaque may stand at the window's very edge, where the window would cut the picked plaque's
        # halo. The halo is decoration: it lies in a layer of its own under the lands, cut `reach` further out.
        # P2C-83: the land's focus ring lies in the same layer (the ring reaches w.ring_reach, 7 pt).
        # P2C-172 (b), (d): the layer is wider than the window by the gold glow's reach (w.glow_reach(), 10 pt), is cut
        # at its two sides only (`clip: x`, a row that scrolls sideways), so the glow is whole over and under the
        # plaque, and keeps `bleed`: the room of a light, no part in it. Seen by me on the composed picture of
        # 3:19 PM MT: cut on all four sides, the glow ended in a straight line at the window's top, 8 pt over the plaque.
        halo = [k for k in kids if str(k.get('name', '')).startswith(('picked halo', 'focus ring of plaque'))]; kids = [k for k in kids if k not in halo]
        for k in halo: k['box'][0] += r
        glow = El(name='picked plaque\'s halo and the focus ring (under the lands; cut a little outside the map\'s window)', clip='x', bleed=True,
                  box=[win.x - r, win.y, win.w + 2 * r, win.h], children=halo,
                  note='A light, not ground (P2C-161 (a); P2C-83 stands): the halo and the focus ring of a plaque at the row\'s end '
                       'reach their own reach at the most outside the design box (P2C-172 (b): the ring 7 pt, the gold glow 10). This layout is a page, one block: the layer goes '
                       'with its block (P2C-170 (b) (2)). Its mark `bleed` is the layer\'s only; the halo and the ring carry none.')
    # the row's window is cut at its two sides only, so the picked plaque's own glow (the kit's `selected` state) is
    # whole over the plaque too; the column's and the grid's window are cut on all four sides
    lands = El(name='realm lands (the controls on the map)', clip='x' if P['mode'] == 'row' else True, box=win.list(), children=kids); lands.b = win
    bars = []
    if P['ch'] > win.h + 0.5:
        lands['content_h'] = r05(P['ch']); back['content_h'] = r05(bh)
        if oy: lands['scroll'] = oy; back['scroll'] = oy
    if P['cw'] > win.w + 0.5:
        lands['content_w'] = r05(P['cw']); back['content_w'] = r05(bw)
        if glow is not None: glow['content_w'] = r05(P['cw'] + 2 * r)
        if ox:
            lands['scroll_x'] = ox; back['scroll_x'] = ox
            if glow is not None: glow['scroll_x'] = ox
    if P['pan']:
        track = Box(win.x, win.y1 + S.pad_s, win.w, S.scroll_w); tw = r05(win.w * win.w / P['cw']); most = max(1, P['cw'] - win.w)
        bars = [w.part(track, 'scroll.track', name='pan bar track'),
                w.part(Box(track.x + (track.w - tw) * ox / most, track.y, tw, track.h), 'scroll.thumb', name='pan bar thumb')]
    return back, ([glow] if glow is not None else []) + [lands], bars, P


# ------------------------------------------------------------------ the land tip
def name_line(i): return w.L(name_of(i), 'head', tone='gold', lines=2)


def lock_lines(S, i):
    """The two lock lines (P2-3): the deed in the plate's bright ink, the place in its second ink, both in `lock`."""
    deed, place = lock_of(i)
    return [w.L(deed, LOCK, lines=2), w.L(place, LOCK, tone='dim', lines=2, brk='dot')]      # P2C-50 (f): off one line the place ends its first line at the dot, and the dot is not drawn


def _tip_sizes(S, kind, width):
    """What the tip's parts need at this width, the same whichever land is picked (menus_b world_map 4: one height in
    every state, its fullest, so ENTER and the lock lines never move)."""
    iw = width - 2 * S.panel_in; ch = S.line_h('number'); lg = r05(S.pad_s / 2)
    lock_h = lambda wd: max(sum(l.h(S, wd) for l in lock_lines(S, j)) for j in range(1, 8)) + lg
    name_h = lambda wd: max(name_line(j).h(S, wd) for j in range(8))
    if kind == 'row':
        aw = S.main_max_w; cw = w.L(count_of(LEVELS), 'number').width(S); nw = iw - aw - cw - 2 * S.pad
        return dict(aw=aw, cw=cw, nw=nw, h=2 * S.panel_in + max(S.main_h, name_h(nw), lock_h(aw + cw + S.pad)), lg=lg)
    rule = (S.pip + S.pad_s) if kind == 'side' else 0
    nh = name_h(iw); act = max(ch + S.pad_s + S.main_h, lock_h(iw))
    return dict(nh=nh, rule=rule, act=act, h=2 * S.panel_in + nh + rule + S.pad_s + act, lg=lg)


def tip_h(S, kind, width): return r05(_tip_sizes(S, kind, width)['h'] + 0.249)


def tip_row_w(S, most):
    """The computer's foot plate (P2C-50 (c)): as wide as its fullest state asks, the same whichever land is picked:
    the longest name on one line in `head`, the count, ENTER, and the air between them; never wider than `most`."""
    nw = math.ceil(max(name_line(j).width(S) for j in range(8))) + 2
    return min(most, r05(2 * S.panel_in + nw + S.main_max_w + w.L(count_of(LEVELS), 'number').width(S) + 2 * S.pad + 0.249))


def tip(S, b, st, kind):
    """The land tip, the map's detail area (M37). It holds the picked land: its name in `head`, gold; then its count
    and ENTER (`main`; RULINGS-7 TX5), or, for a locked land, the two lock lines in their place (LR-K6 (2)). One part,
    a dark-iron panel; nothing pops up and no plaque hangs from a land.
    kind: 'stack' (upright phone: across the map's foot, UI70-3), 'side' (sideways phone, UI70-4: a panel at the
    right; a rule with a diamond under the name; the lock lines under the rule), 'row' (iPad, P2-46: one plate
    across the map's foot; computer, P2C-50 (c): the same plate at the foot's right end: the name at the left, then
    the count and ENTER, or the lock lines, at the right). b: its box."""
    i = st['selected']; locked = i >= st['open']; here = i == st.get('knight', st['open'] - 1)
    T = _tip_sizes(S, kind, b.w); p = w.panel(S, b, name='land tip'); inner = p.inner; out = Els([p])
    count = lambda box: text(S, box, count_of(st['counts'][i]), 'number', tone='gold' if here else None, name='tip count')

    def locks(box, top=False):                      # top: the lines stand under the rule, as painted (UI70-4), not in the middle of a tall panel
        ls = lock_lines(S, i); hs = [l.h(S, box.w) for l in ls]; made = []
        y = box.y if top else box.cy - (sum(hs) + T['lg']) / 2
        for l, h, nm in zip(ls, hs, ('tip lock deed', 'tip lock place')):
            made.append(l.make(S, Box(box.x, r05(y), box.w, h), align='center', name=nm)); y += h + T['lg']
        return made

    if kind == 'row':
        act = inner.right(T['aw']); cb = Box(act.x - S.pad - T['cw'], inner.y, T['cw'], inner.h)
        out.append(name_line(i).make(S, Box(inner.x, inner.y, T['nw'], inner.h), align='left', name='tip land name'))
        if locked: out += locks(Box(cb.x, inner.y, inner.x1 - cb.x, inner.h))
        else: out += [count(cb)] + list(chrome.dock(S, act.centre(h=S.main_h), [(K('menu.map.enter'), 'main')]))
    else:
        top, rest = inner.cut_top(T['nh'])
        out.append(name_line(i).make(S, top, align='center', name='tip land name'))
        if T['rule']:
            r, rest = rest.cut_top(T['rule'])
            out.append(w.rule_diamond(S, r, name='tip rule'))
        block = Box(rest.x, rest.y + S.pad_s, rest.w, rest.h - S.pad_s)
        if locked: out += locks(block, top=kind == 'side')
        else:
            d = chrome.dock(S, block, [(K('menu.map.enter'), 'main')]); cb = d.rest; ch = S.line_h('number')
            if cb.h > ch: cb = cb.bottom(ch)        # the count stands on ENTER, not in the middle of a tall panel (seen on the sideways sheets, Dec 1)
            out += [count(cb)] + list(d)
    out.b = b
    return out


# ------------------------------------------------------------------ header and legend
def header(S, st):
    """SHARED N9: the title plate in point 23's form (point 24's short form on the sideways phone), a Back box at its
    left (S9), the wallet as a small plate of its own at the right (rule WL, M38), all over the map. A wallet no
    sample holds is a dash (rule FX).
    The three plates are this module's (the library builder, Dec 1, 2:32 AM MT: lifted into the library only if a
    second screen takes the form): chrome.header has no form of separate plates, so the plate with its seal, word and rule is
    chrome.header given the plate's own room (`within`), and the Back box and the wallet are laid beside it here.
    The plate is S.title_plate_w wide, or what Back and the widest wallet of the moments leave; it is centred on the
    page where that clears both, else between them. .body is the room under the header."""
    amt = lambda v: v if v is not None else F(DASH, 'gold in the wallet: not modelled (rule FX)')
    pg = S.page
    ww = max(w.wallet(S, Box(0, 0, 10000, S.header_h), amt(v)).b.w for v in WALLETS)
    air = r05(S.pad_s / 2)                          # between the plates (MEASURED on UI70-3: about 4 pt from the Back plate to the title plate)
    lo = pg.x + S.iconbox + air; hi = pg.x1 - ww - air
    pw = min(S.title_plate_w, hi - lo); x = pg.cx - pw / 2
    if x < lo or x + pw > hi: x = (lo + hi - pw) / 2
    S1 = S
    if S.banner: S1 = copy.copy(S); S1.banner = None        # rule BN: the banner is laid across the page here, not across the plate
    h = chrome.header(S1, K('menu.map.title'), back=False, within=Box(r05(x), pg.y, r05(pw), pg.h)); row = h.row
    out = Els(list(h))
    out.append(w.back(S, Box(pg.x, row.cy - S.iconbox / 2, S.iconbox, S.iconbox)))
    out.append(w.wallet(S, Box(pg.x, row.y, pg.w, row.h), amt(st['wallet'])))
    body = Box(pg.x, h.body.y, pg.w, pg.y1 - h.body.y)
    if S.banner:
        bn = chrome.banner(S, within=body); out += bn; body = bn.rest
    out.body = body
    return out


def legend_w(S):
    """How wide the caps legend is at its fullest (ENTER and BACK) with its dark ground; 0 where no legend shows
    (touch used last). The iPad's foot plate starts by it (P2C-66 (f)), so the plate's edge never moves with the
    picked land."""
    leg = legend(S, Box(0, 0, 10000, 1000), None)
    return 0 if leg.b is None else max(e.b.x1 for e in leg if getattr(e, 'b', None) is not None)


def legend(S, within, st):
    """The caps legend of M25, at the foot of `within`, when keys or a controller were used last (SHARED N3).
    st None: the fullest legend, to be measured only."""
    enter = st is None or st['selected'] < st['open']             # a locked land opens nothing: its cap is not shown
    items = ([({'keys': 'Enter', 'pad': ('A', 'cap.round')}, K('menu.map.enter'))] if enter else []) + \
            [({'keys': 'Esc', 'pad': ('B', 'cap.round')}, K('menu.common.back'))]
    # The legend lies over the painting, so it stands on a dark plate of the kit, as wide as its caps and words:
    # MEASURED at the first render, its words on the fog were 4.09 to 1 where 4.5 is asked. The plate is the dark
    # pill's take with no studs (w.pill_plate(plain=True)): on the riveted take a stud would lie under the first
    # cap and the last word (its studs keep 0.4 of its height at each end; the legend's pad is S.pad).
    px, py = S.pad, r05(S.pad_s / 2)
    leg = chrome.legend(S, items, Box(within.x + px, within.y, within.w - 2 * px, within.h - py))
    out = Els(); out.rest = within; out.b = None
    rows = [e for e in leg if getattr(e, 'b', None) is not None]
    if not rows: return out
    for e in rows:
        out.append(el(Box(e.b.x - px, e.b.y - py, e.b.w + 2 * px, e.b.h + 2 * py), f'ground of the {e.get("name", "key legend")}',
                      part=w.pill_plate(S, e.b.h + 2 * py, plain=True)))
    out.extend(leg)
    top = min(e.b.y for e in rows) - py
    out.b = Box(within.x, top, within.w, within.y1 - top); out.rest = Box(within.x, within.y, within.w, max(0, top - S.gap - within.y))
    return out


# ------------------------------------------------------------------ the screen
def build(S, m):
    st = m['state']
    if st.get('device') and S.is_touch: S = S.using(device=st['device'])
    scr = Screen(S, f'{TITLE}, {m["id"]}', ID, ref=m.get('ref'))
    scr.add(w.backdrop(S))

    # 1. The header's three plates say where the view starts; the tip says how much it needs; the lands take the rest.
    hd = header(S, st); body = hd.body; own_row = S.is_phone     # own_row: the key legend lies in a row of its own over the tip
    if S.is_upright:                                # the tip across the map's foot (UI70-3)
        kind = 'stack'; tb = body.bottom(tip_h(S, kind, body.w)); room = Box(body.x, body.y, body.w, tb.y - S.gap - body.y)
    elif S.is_phone:                                # the sideways phone: a side panel, the map's full height (UI70-4)
        kind = 'side'; tb = body.right(panel_w(S)); need = tip_h(S, kind, tb.w)
        if need > tb.h + 0.01: raise LayoutError(f'the land tip needs {need:g} pt and its panel is {tb.h:g} pt high on {S.name}')
        room = Box(body.x, body.y, body.w - tb.w - S.pad, body.h)
    elif S.is_touch:                                # iPad: one plate across the map's foot (P2-46; M37 amended)
        # P2C-66 (f): with a controller the legend takes no row of its own: it stands on the plate's line at the
        # left, as on the computer, and the plate runs from the legend's right edge to the right margin
        # Where the plate beside the legend cannot hold a name's longest word (a larger Text size), the legend keeps
        # its own row over the plate, as on the phones: a name is never cut and never smaller.
        kind = 'row'; lw = legend_w(S); tw = body.w - (lw + S.pad if lw else 0)
        if lw and not all(name_line(j).word_fits(S, _tip_sizes(S, kind, tw)['nw']) for j in range(8)): own_row = True; tw = body.w
        tb = body.bottom(tip_h(S, kind, tw)).right(tw); room = Box(body.x, body.y, body.w, tb.y - S.gap - body.y)
    else:                                           # computer (P2C-50 (a), (c)): no panel on the map; the iPad's plate at the foot's right end
        kind = 'row'; tw = tip_row_w(S, body.w); tb = body.bottom(tip_h(S, kind, tw)).right(tw)
        room = Box(body.x, body.y, body.w, tb.y - S.gap - body.y)
    if own_row: leg = legend(S, room, st); room = leg.rest                          # the phones: the legend's own row over the tip (P2C-66 (f))
    elif tb.x - S.pad - body.x > 0: leg = legend(S, Box(body.x, tb.y, tb.x - S.pad - body.x, tb.h), st)      # the key legend keeps the foot's left (P2C-50 (c), P2C-66 (f))
    else: leg = Els()

    # 2. The painting first (it lies under everything), then the lands, then the plates that lie over the map.
    back, lands, bars, P = realm(S, room, st)
    scr.add(back); scr.add(lands); scr.add(hd); scr.add(bars); scr.add(tip(S, tb, st, kind)); scr.add(leg)

    # 3. What Part 2 leaves open, said once for the lead to rule.
    scr.propose('At a larger Text size the plaque grows with its name and its count; the flag\'s pole gives way first (down to the '
                'cloth), then the map scrolls or pans (a pan bar on its foot), as it does on the phones. Why: a name is never cut '
                'or made smaller, and M34 already makes the map a thing that scrolls or pans.')
    scr.propose('The knight stands at the right of the current land\'s flag, his feet on the road; the flag\'s pole is decoration. '
                'Why: SHARED S4 (at the right of the current site, never over a control) and UI70.')
    scr.propose('A tap on a land in view does not move the map; the map moves only to bring a focused or newly opened land into view. '
                'Why: a map that slides under the finger makes the next tap miss.')
    if P['mode'] == 'row' and P['pq']['own']:
        scr.propose('P2C-160 (a), a PROPOSAL of Project Planner: on the sideways phone each plaque is as wide as its own name asks, as on the computer, not one width for the '
                    'eight. Why: with the studs of P2C-96 (c) one width is 261 pt and two plaques with their gap of 14.5 ask 536.5 of the '
                    'window\'s 508, so the second plaque at rest would be cut through its name again (the fault P2C-78 (b) cured); '
                    'as wide as their names the first two stand whole. A plaque keeps its width when its land opens (the '
                    'padlock\'s room stays and the name is centred, as on the upright phone), so no land moves. '
                    'To turn it back: ROW_OWN_WIDTHS = False.')
    if P['pq'].get('low'):
        scr.propose('Where the padlock beside the name\'s first line does not hold in a cell (the iPad at 125% and 150%), it stands '
                    'at the left of the count. Why: the size and the gold are as ruled, and the map is not made to pan for a padlock.')
    if own_row and not S.is_phone:
        scr.propose('On the iPad with a controller at a larger Text size, where the foot plate beside the key legend cannot hold a '
                    'land name\'s longest word, the legend keeps a row of its own over the plate (as on the phones) and the plate '
                    'keeps the full width. Why: P2C-66 (f) is ruled for 100%; a name is never cut and never smaller (G2R-13a).')
    if st['wallet'] is None:
        scr.propose(f'After the Dawn Archon every count reads 10/10 and the wallet is a dash. {FX_LABEL}. Why: ten of ten follows from '
                    'the rules once the last lord has fallen; the wallet is a fact no sample holds.')
    lay = scr.layout()
    if st['wallet'] is None: lay['notes'] = [FX_LABEL + ' (rule FX): the wallet is a dash; the counts follow from the last lord being beaten.']
    return lay
