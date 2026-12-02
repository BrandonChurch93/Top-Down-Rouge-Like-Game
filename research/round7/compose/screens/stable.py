"""The Stable (SCREENS-menus.md lines 27 to 28, 482, 502, 509, 545, 562, 585; RULINGS-6 M63 to M66; rows.md LR-U21).
Built to RULINGS-G2 G2R-13 Part 1, its four lists, G2R-13a, Part 2 (P2-48, P2-3, P2-4, P2-22, P2-52, P2-54;
part2/menus_c.md `stable 1` to `stable 7`) PART2-CORRECTIONS-2 P2C-65, and P2C-85 and P2C-90 (RULINGS-G2.md), which rule over them here in that order,
newest first.
A view that fills the screen: the header with the wallet (rule WL); the stall with the CHOSEN mount in full colour,
a locked one with the padlock at its foot, its name plate, and a turn arrow at each lower corner, level with the
mount's feet (P2C-65 (f); no plinth: the floor is the backdrop's); the horse cloth row; nine picture tiles as five
and four, no name on them, the chosen one gold-rimmed, the ridden one with the tick badge (P2C-65 (a)); the promise
line; the mutation preview in one panel: six rows in the painted order, each with three round gems, and the stage
legend; and one detail place: the foot bar on the upright phone, the detail plate on the other shapes, with EQUIP
(`main`), the Equipped pill or the two lock lines.
The shapes (P2C-65 (b) to (e)):
  upright phone   stall and cloth row pinned; ONE list: tiles, promise line, preview panel; the foot bar
  sideways phone  two columns: the stall over the cloth row; ONE list (the same three) over the detail plate
  iPad            left: stall, cloth row, tiles, promise line; right: the preview (six rows whole in view, the
                  legend after them in the panel's scroll) over the detail plate. With a caps legend at 100%
                  the legend lies under the left column and takes its room from it alone (P2C-90 (a))
  computer        left: stall, cloth row, the tiles with the detail plate at their right, promise line; right: the
                  preview as high as the column, its six rows and the legend in view. The mount's box runs the
                  stall's height, the name plate over its upper left corner (P2C-85 (a), P2C-90 (d)). At 125% and
                  150% the nine tiles stand in one row with the detail plate lying under them (P2C-85 (b))
Nothing is bought here and nothing pops up (LR-K6 (4)).
Count:  nice python3 make.py stable --text-scale all --no-render
Run:    bash /home/user/workspace/dk_decisions/round7/lead/g2/slot.sh python3 make.py stable --text-scale all

Every place that waits on a part, a role, a key or art is marked STAND-IN in a comment or in the element's note.
Two things are this screen's own (LIBRARY-2.md, Group 2; M63, LR440):
  line_row()    a mutation row: the row is the one control (`stable 4`), three gems at its end
  mount_look()  the flame and the lightning on the mount's art
"""
import math

from dk import art, chrome, measure, shapes, tiles as tl, widgets as w
from dk.box import Box, r05
from dk.chrome import Screen
from dk.el import K, LayoutError, N, Words, _measure_style, caps, el, group, nest, part, picture, text

ID = 'UI76'
TITLE = 'Stable'
SHEETS = ['UI76', 'UI80']           # Round 6 sheets this module replaces: the Stable, and the Giant Boar lock tip of UI80
R6 = '/home/user/workspace/r6_drafts/references/drafts/round-6/clean/Rouge lite Game - Round 6 '

# ------------------------------------------------------------------ what the catalogue and the plan give
# STATED GAME-PLAN-catalogue.md: the nine mounts in the order they are won; mount n + 1 is won from the lord of land n
# (the White Hart from land 7, LR111; the Gryphon from land 8).
MOUNTS = ['mount_destrier', 'mount_giant_boar', 'mount_war_wolf', 'mount_aurochs', 'mount_sabre_cat', 'mount_war_bear',
          'mount_wingless_drake', 'mount_ninth', 'mount_gryphon']
LORDS = ['enemy_la1_castellan_vane', 'enemy_la2_the_horned_warden', 'enemy_la3_the_drowned_baron', 'enemy_la4_pharaoh_of_dust',
         'enemy_la5_the_winter_sovereign', 'enemy_la6_the_ashen_monarch', 'enemy_la7_the_gloaming_queen', 'enemy_la8_the_dawn_archon']
# STATED SCREENS-menus.md line 482: six elemental lines of three stages; the names are the catalogue's (M66: they
# stay as their keys have them until Brandon confirms them). The order is the painted one (P2-48, `stable 7`).
ELEMENTS = ['fire', 'storm', 'steel', 'frost', 'holy', 'blight']
STAGES = {'fire': ['ember_hooves', 'blazing_hooves', 'scorched_earth'], 'storm': ['static_charge', 'stormcrest', 'living_lightning'],
          'steel': ['forged_plate', 'war_barding', 'ironclad'], 'blight': ['blight_veins', 'plague_hide', 'blightborn'],
          'frost': ['frost_breath', 'rime_horns', 'winter_crown'], 'holy': ['halo', 'wings_of_light', 'radiant_glory']}
CLOTHS = ['horse_cloth_crimson_sunbursts', 'horse_cloth_midnight_chevrons']

# Save A (SCREENS-menus.md line 456): wallet 1,997, Destrier equipped, no lord mount owned, the Crimson Sunbursts cloth.
# Save B after Castellan Vane (line 468): wallet 6,533, the Giant Boar owned, the Destrier still equipped.
SAVES = {'a': dict(wallet=1997, owned=1, equipped='mount_destrier'),
         'b': dict(wallet=6533, owned=2, equipped='mount_destrier')}

# ------------------------------------------------------------------ this screen's own, each with its source
# Arrangement only: every size of a word is a role, every height a part's or a named value of the library.
FIG_SHARE = 0.55                    # MEASURED on UI76-2_m1 and UI76-4_m1 take 2 (10 pt grid): the mount is about 0.55 to 0.6 of the stall's width
PLATE = 'plate.name.mount'          # P2C-131 (b), P2C-139 (f): the stall's name plate is the landed `plate.name` (kit piece plate.name/mount), which carries
NAME_STYLE = 'item_name'            # the style the role `head` draws the stall's name in (the name's own element says it; stall() stops where it does not)
NAME_STEP = False                   # Project Planner's mail of Dec 2, 4:17 AM MT: the stall's name keeps its size on the iPad in every state (name_step() says the known item)
                                    # its own stud at each end; P2C-41 (i)'s `plate.notice` with one stud falls, and no stud is laid by code
TILE_COLS = 5                       # STATED P2C-65 (a): the nine stand as five and four on every shape
RULE_GOLD = '#b58a2e'               # the diamond rule's gold (w.rule_diamond draws its two lines in it): the two rules of this screen's own
HEAD_OWED = 'STAND-IN: the whole mount picture, until the nine mount heads land (KIT-REDRAW-ORDER.md line 337; P2C-65 (a2))'

# Where the plain Destrier lies inside each stage painting, as shares of the painting (left, top, right, bottom).
# MEASURED Nov 30 by matching art/cache/mount_destrier.webp against each painting at 640 px (OpenCV matchTemplate,
# the best of the scales 0.60 to 1.00). It keeps the mount in one place and at one size when a line is switched.
STAGE_FRAME = {
    'mutation_fire_ember_hooves': (0.188, 0.202, 0.814, 0.852), 'mutation_fire_blazing_hooves': (0.211, 0.198, 0.838, 0.848),
    'mutation_fire_scorched_earth': (0.212, 0.196, 0.839, 0.846), 'mutation_storm_static_charge': (0.134, 0.096, 0.891, 0.881),
    'mutation_storm_stormcrest': (0.128, 0.092, 0.884, 0.877), 'mutation_storm_living_lightning': (0.130, 0.081, 0.886, 0.866),
    'mutation_steel_forged_plate': (0.188, 0.163, 0.814, 0.812), 'mutation_steel_war_barding': (0.189, 0.163, 0.816, 0.812),
    'mutation_steel_ironclad': (0.180, 0.156, 0.823, 0.823), 'mutation_blight_blight_veins': (0.186, 0.200, 0.812, 0.852),
    'mutation_blight_plague_hide': (0.180, 0.198, 0.806, 0.850), 'mutation_blight_blightborn': (0.175, 0.167, 0.819, 0.835),
    'mutation_frost_frost_breath': (0.186, 0.203, 0.812, 0.854), 'mutation_frost_rime_horns': (0.161, 0.152, 0.852, 0.871),
    'mutation_frost_winter_crown': (0.159, 0.150, 0.834, 0.852), 'mutation_holy_halo': (0.186, 0.200, 0.812, 0.852),
    'mutation_holy_wings_of_light': (0.180, 0.196, 0.806, 0.848), 'mutation_holy_radiant_glory': (0.177, 0.186, 0.803, 0.837)}
# PROPOSAL: where each line's effect lies on a mount, as shares of the plain mount picture (left, top, right, bottom;
# under 0 or over 1 is beside the picture). STATED line 482 for the two it names: flame at hooves and trail,
# lightning at mane and tail. Read off the Destrier picture with a tenth grid; the nine mount pictures share its pose.
EFFECT_AT = {'fire': [('hooves', (0.26, 0.74, 0.74, 1.0)), ('trail', (-0.22, 0.80, 0.24, 1.0))],
             'storm': [('mane', (0.52, 0.22, 0.80, 0.44)), ('tail', (-0.04, 0.40, 0.24, 0.66))],
             'steel': [('barding', (0.26, 0.38, 0.78, 0.66))], 'frost': [('head', (0.68, 0.20, 0.98, 0.52))],
             'holy': [('above', (0.30, -0.10, 0.74, 0.12))], 'blight': [('hide', (0.20, 0.42, 0.84, 0.72))]}

TOUCH = ['upright_phone', 'sideways_phone']


def moments():
    a = 'Save A (SCREENS-menus.md line 456): wallet 1,997, Destrier equipped, no lord mount owned. '

    def mo(mid, entry, note, ref=None, only=None, **state):
        d = {'id': mid, 'entry': entry, 'state': state, 'note': note}
        if ref: d['ref'] = ref
        if only: d['shapes'] = only
        return d
    return [
        mo('stall_save_a', 'Main menu, Stable',
           a + 'The Destrier in the stall under its name plate, a turn arrow at each lower corner; nine picture tiles as five and four, '
               'its own gold-rimmed with the tick badge, the White Hart eighth; six lines of three stages, all off; the promise line; '
               'the Equipped pill in the detail place',
           ref=R6 + 'UI76-2_m1 - Clean - 1448x1086.webp'),
        mo('locked_mount', 'Stable, tap the Giant Boar',
           a + 'A locked mount chosen (P2-48): the Giant Boar in the stall in full colour, the padlock at its foot; Beat Castellan Vane, '
               'then Borderland Keep, Level 10, in the detail place; no price, no panel (LR-K6 (4), M65)',
           ref=R6 + 'UI80-3_m4 take 2 - Clean - 852x1847.webp', selected=1),
        mo('mutation_preview', 'Stable, tap the Fire row twice, then the Storm row twice',
           a + 'PROPOSAL fixture (line 482): Fire and Storm together, both at stage 2: the painted flame at hooves and trail, and two marked '
               'boxes where the lightning layers go, at mane and tail (ART OWED). The legend follows the row tapped last',
           lines={'fire': 2, 'storm': 2}, active='storm', show='preview'),
        mo('horse_cloth', 'Main menu, Stable',
           a + 'The horse cloth strip with one cloth owned, Crimson Sunbursts: a fact row, no arrows (M64, P2-4)', show='cloth'),
        mo('horse_cloth_stepper', 'Stable, with a second cloth owned',
           'Not in the list. Layout fixture: values not modelled (rule FX): no checked save owns two cloths. Save A with Midnight '
           'Chevrons added: the cloth strip is a stepper among the cloths owned (M64), at its first value', show='cloth', cloths=2),
        mo('earned_mount', 'Victory over Castellan Vane, Mount won, Continue; then Main menu, Stable, tap the Giant Boar',
           'Save B after Castellan Vane (SCREENS-menus.md line 468): wallet 6,533. The Giant Boar is owned and chosen: EQUIP in the '
           'detail place; the Destrier\'s tile keeps Equipped until EQUIP is pressed (M64)', save='b', selected=1),
        mo('tiles_scrolled', 'Stable, drag the list to its end',
           a + 'P2C-65 (a): the nine tiles stand whole in view at rest, so no tile is scrolled to. The phones\' one list dragged to its '
               'end instead: the preview\'s last rows and the stage legend; the Destrier stays in the stall',
           only=TOUCH, scroll='end'),
        mo('preview_scrolled', 'Stable on the iPad, drag the mutation rows to their end',
           'Not in the list. Layout fixture (P2C-65 (d)): ' + a + 'The iPad\'s six rows stand in view at rest and the stage legend '
           'follows them in the panel\'s scroll: the rows dragged to their end, the legend in view',
           only=['ipad'], scroll='preview'),
        mo('widest_mount', 'Stable on the computer, tap the Wingless Drake',
           'Not in the list. Layout fixture (P2C-90 (d)): ' + a + 'The widest mount in the computer\'s stall, the Wingless Drake: its '
           'box runs the stall\'s height and stops at the right arrow, so a mount wider than that room at full height is fitted '
           'to the width; it stands on the same foot line as the others',
           only=['computer'], selected=6),
        mo('focus_tile_row', 'Controller: Stable, D-pad right twice',
           a + 'Controller focus, first half: the ring on a mount tile, the War Wolf. The choice follows the focus, so the stall and '
               'the detail place show it; LT and RT turn the mount; the legend at the foot', device='pad', selected=2),
        mo('focus_tile_row_b', 'Controller: Stable, D-pad to the Steel row, A',
           'Not in the list as its own id: the second half of focus_tile_row. ' + a + 'The ring on a mutation row, Steel, switched on at '
           'stage 1 with A; A again steps it to 2, 3 and off', device='pad', lines={'steel': 1}, active='steel',
           focus=('row', 'steel'), show='preview'),
    ]


# ------------------------------------------------------------------ words
def owned(save): return MOUNTS[:save['owned']]


def lock_of(mount):
    """The two lines of a locked mount (M65): Beat {lord}, then {land} and Level 10."""
    i = MOUNTS.index(mount)
    return K('menu.map.land_lock', lord=N(LORDS[i - 1])), K('menu.map.lock_place', land=N(f'LA{i}'))


def lock_lines(mount):
    """The pair in the role `lock` (P2-3): the deed in the plate's bright ink, the place in its second ink."""
    a, b = lock_of(mount)
    return w.L(a, 'lock', lines=2), w.L(b, 'lock', tone='dim', lines=2)


def plate_name(mount):
    """The name on the stall's plate: `head` (table 7: a detail's name), gold capitals, on up to two lines."""
    return w.L(K('menu.stable.mount_name', mount=caps(N(mount))), 'head', tone='gold', lines=2)


def stage_words(e, s):
    return K('menu.stable.line_stage', element=K(f'card.element.{e}'), stage=N(f'mutation_{e}_{STAGES[e][s - 1]}'))


def no_stats(lines=2): return w.L(K('menu.stable.no_stats'), 'body', lines=lines)


PROMISE_RULE = 3                    # PROPOSAL of the Stable writer: a rule beside the promise line is three S.pad long or more; a shorter one reads as a stub


def promise_lines(S, ln, width):
    """The promise line's lines in a box that wide, as the tool draws a centred paragraph (the last two words kept
    together where rules.json asks, G2R-13 point 41): their widths, by the library's own measure."""
    t = ln.w.text; out = None
    for st in ln._sts():
        lw = measure.line_widths(t, _measure_style(st or 'body'), S.drawn(ln.role), width, pair_last=True)
        if out is None or len(lw) > len(out) or (len(lw) == len(out) and max(lw) > max(out)): out = lw
    return out


def promise_box(S, b, ln):
    """Where the line takes two lines or more its box is narrowed about the room's middle until the lines are as
    near one length as its words allow (`Mounts change how you look,` over `not how strong you are.`, where the full
    room leaves `you are.` alone on the second line). The line count is the full room's, so no height changes. The box
    stands midway between the narrowest width that keeps that count and the widest that keeps that break, at most
    S.pad_s over the narrowest, so a browser that measures a hair off the library breaks the line the same way.
    PROPOSAL of the Stable writer. -> (box, the widest line's width)."""
    full = promise_lines(S, ln, b.w); n = len(full)
    if n < 2: return b, max(full)
    lo = math.floor(b.w)
    while lo - 1 >= 2 * S.touch and len(promise_lines(S, ln, lo - 1)) <= n and ln.word_fits(S, lo - 1): lo -= 1
    want = promise_lines(S, ln, lo); hi = lo
    while hi + 1 <= b.w and promise_lines(S, ln, hi + 1) == want: hi += 1
    if hi - lo < 2 or ln.n(S, lo) != ln.n(S, b.w): return b, max(full)          # no safe room for the break: the line as it was
    bw = r05(lo + min(S.pad_s, (hi - lo) / 2))
    return Box(r05(b.cx - bw / 2), b.y, bw, b.h), max(want)


def promise(S, b, ln):
    """The promise line in its room, `body`, centred (P2C-65 (g)), between two gold rules with a diamond at each
    rule's near end (DIFF line A18, painted so on the iPad, UI76-2_m1; sheet item 74, P2C-143 (c)). Each rule is laid
    as the rule beside Mount won's name is (P2C-143 (s), item 110): its diamond one S.pad from the words, then the
    line outward to the room's end, on the middle line of the words' block, in the diamond rule's gold, fading at its
    far end as that rule's lines do. No rules where a side holds less than a diamond and a line of PROMISE_RULE
    S.pad."""
    box, ink = promise_box(S, b, ln)
    e = ln.make(S, box, align='center', name='promise line')
    pip = S.pip; air = S.pad_s / 2
    near = ink / 2 + S.pad                                       # from the room's middle to a diamond's near edge
    run = math.floor(b.w / 2 - near - pip - air)
    if run < PROMISE_RULE * S.pad: return e
    y = b.cy - 0.5
    def dia(x, nm): return part(Box(x, b.cy - pip / 2, pip, pip), 'pips', state='diamond filled', name=f'promise line diamond, {nm}')
    return [e,
            w.rect(Box(b.x, y, run, 1), f'linear-gradient(90deg,#0000,{RULE_GOLD} 40%,{RULE_GOLD})', name='promise line rule, left'),
            dia(b.cx - near - pip, 'left'), dia(b.cx + near, 'right'),
            w.rect(Box(b.x1 - run, y, run, 1), f'linear-gradient(90deg,{RULE_GOLD},{RULE_GOLD} 60%,#0000)', name='promise line rule, right')]


# ------------------------------------------------------------------ small helpers of the arrangement
def up(x): return math.ceil(x - 0.001)


def reach(S):
    """What a chosen tile's glow (S.pad_s) and a focus ring need around them inside a window that cuts (w.Scroll(ring=))."""
    return w.ring_reach(S)


def window(S, box, tight=False):
    """A list's window for the room `box`: the box, with reach() added at the left, top and foot where the design
    box has it (the gaps to its neighbours), so the rows keep the box and their glow and ring are not cut. Where the
    box is the design box's own edge the rows move in instead. Whole points: a row cut by the window's edge is cut
    on a whole pixel. tight: a list that really scrolls keeps the box at its top and foot."""
    r = reach(S); l = max(0, min(r, box.x - S.box.x)); b = max(0, min(r, S.box.y1 - box.y1))
    if tight: r = b = 0
    x, y, y1 = box.x - l, math.ceil(box.y - r), math.floor(box.y1 + b)
    return Box(x, y, box.x1 - x, y1 - y)


def whole(box):
    """The box on whole points (whole pixels on the computer), inside itself."""
    x, y = math.ceil(box.x), math.ceil(box.y)
    return Box(x, y, math.floor(box.x1) - x, math.floor(box.y1) - y)


def whole_h(blocks): return [(k, up(h), make) for k, h, make in blocks]


def need(S, blocks):
    """The height the blocks take one under another."""
    return sum(h for _, h, _ in whole_h(blocks)) + S.gap * (len(blocks) - 1)


def laid(S, box, blocks, name):
    """Blocks that all fit in `box`: laid in it as they are, with no window and no room kept for a scroll bar."""
    kids = []; y = box.y
    for key, h, make in whole_h(blocks):
        k = make(Box(box.x, y, box.w, h)); kids += k if isinstance(k, list) else [k]; y += h + S.gap
    return group(box, kids, name)


def flow(S, box, blocks, name, gap=None):
    """Blocks one under another in a list that scrolls. .at: each block's box in the content. gap: the gap
    between two blocks where it is not S.gap (a list at rest, P2C-161 (d))."""
    gap = S.gap if gap is None else gap
    blocks = whole_h(blocks); full = need(S, blocks) + (gap - S.gap) * (len(blocks) - 1) + 2 * reach(S)
    win = window(S, box)
    if full > win.h + 0.01: win = window(S, box, tight=True)             # it scrolls: no row is cut inside the gap to a neighbour
    lst = w.Scroll(S, win, ring=reach(S), name=name); y = 0; at = {}
    for key, h, make in blocks:
        b = Box(0, y, lst.content.w, h); k = make(b); lst.add(*(k if isinstance(k, list) else [k])); at[key] = b; y += h + gap
    lst.at = at; wh(lst)                                     # the window settles as soon as its rows are in: every reading after it is of the settled window
    return lst


# ------------------------------------------------------------------ a list at rest (P2C-147 (j), P2C-161 (d))
# STATED P2C-147 (j): at a list's rest position the thing cut by the window's foot shows a third of its height or
# more, or nothing of it. STATED P2C-161 (d), which completes it: never a bare band under the last whole row. Where
# the cut as it falls shows under a third: (1) the rows are lowered by 6% or less where that makes the cut row show
# a third; (2) else the rows grow, their height first and then their gaps up to twice the gap, until whole rows
# fill the window; (3) a row of words is never lowered below what its words ask. The window's foot moves only by
# what is left after that, a few points.
# STATED P2C-186 (b), which completes them and P2C-183 (b) for every window that scrolls: at rest a head or a line
# of words that is no row shows whole or not at all, at the window's foot and at its top. Where 6 pt or less of it
# are lacking, the window's edge gives them from the gap beside it. Where more is lacking, the gaps between the
# blocks grow as P2C-161 (d) lets them, until nothing of it shows. A row, a tile or a button is a plate and is left
# as it falls under the third. At a window's top the cut never runs through letters.
# P2C-186 (b) also says: a head never stands alone at a list's foot. P2C-186 (e) says: the foot moves of 2 and 3 pt
# stand, and each of them makes the head MUTATION PREVIEW whole at the list's foot, on its panel's top, with no row
# under it. The two pulled apart and the lead was asked. STATED P2C-190 (a) (Dec 1, 5:58 PM MT; PROPOSAL of Project
# Planner): (e) stands. A head inside its own panel's frame is that panel's
# plate, and a plate is left as it falls: it may stand whole at the window's foot with the frame cut under it, and
# the cut frame is the cue that the panel goes on. The sentence of (b) on a head alone speaks of a head on the
# list's bare ground, which has no frame to cut. The Stable has no such head, so HEAD_ALONE_IS_CUT stays False.
# Two more places of rest, each with its own function below. place(): the place the game brings a list to for a
# focused thing (P2C-190 (c)); the list moves by half points, the least that cures, the thing in hand whole with its
# ring. tail(): the list's end, where the drag leaves it (STATED by Project Planner's mails of Dec 1, 7:45, 7:49 and
# 8:36 PM MT, to be laid in P2C-193; PROPOSAL of Project Planner): the content ends with bare ground, under a row's
# height, where the end stop's top would else cut letters. Where it would cut a mark alone no tail is owed: one of a
# third of its window or less stands as built, a larger one is not laid.
# A panel's rail (STATED by his mail of Dec 1, 9:31 PM MT (c)): at a window's edge it shows whole or not at all, never
# cut through its own height; rail_cut() reads it, place() and tail() keep it, and at rest it is said where it fails.
# A row that is chosen or holds the focus (STATED by his mail of Dec 1, 9:41 PM MT; PROPOSAL of Project Planner): where
# a moment opens on it, it is whole in view, and the list stands where the row is whole, by the shortest move;
# chosen_cut() reads it and place() keeps it. A frame's corner block is the frame and no rail (his mail of 9:43 PM MT).
HEAD_ALONE_IS_CUT = False
def wh(lst):
    """The height of the list's window as the window settles it (w.Scroll.settle(), stamp 23 of the library; Project
    Planner's mail of Dec 1, 11:43 PM MT): the library fixes the window's foot by the sliver rule from the rows that
    are in, and an end stop, a tail, a place and a rest are laid from that height, never from the room's own. Asked
    again where the room or the rows changed."""
    key = (lst.b.h, len(lst.kids), lst._tail)
    if getattr(lst, '_wh', None) != key: lst.settle(); lst._wh = key
    return lst.window.h


def lead(lst):
    """What leads the content in the window's own space when the rows are read: nothing. The window is settled
    first (wh()), and the library then has moved the rows in by the ring's room (w.Scroll.settle() does, once), so
    a row's box as it is read stands where the window shows it. shift(): what a box laid in the content
    (lst.at, flow()) lies over such a reading."""
    wh(lst); return 0


def shift(lst):
    wh(lst); return lst.ring if getattr(lst, '_in', False) else 0


REST_FEW = 3                        # "a few points" (P2C-161 (d)): what a window's foot may move up after the rows grew; PROPOSAL of the Stable writer
REST_SHARE = 1 / 3
# A place brought to a row is the library's from stamp 24 (place(), below): STATED by Project Planner's mails of Dec 1,
# 10:02 PM MT and of Dec 2, 2:57 and 5:00 AM MT (PROPOSALS of Project Planner, for P2C-193 and P2C-194).
REST_LOWER = 0.06                   # STATED P2C-161 (d) (1): the rows are lowered by 6% at the most


def _things(e, ox=0, oy=0):
    """The things of a list's element as (x, top, width, height, name, a row?, words?) in the content's own space.
    A row or a tile (role `row`) is one thing, whatever it holds. A group is not a thing: what it holds is. Anything
    else with nothing in it (a line of words, a plate, a picture) is one; words?: it is a line of words or a head."""
    if hasattr(e, 'element'): e = e.element()
    b = e.get('box')
    if not b: return []
    x, y = ox + b[0], oy + b[1]; kids = e.get('children') or []
    if e.get('role') == 'row' or not kids:
        row = e.get('role') == 'row'
        return [(x, y, b[2], b[3], str(e.get('name')), row, not row and _words(e))]
    return [t for k in kids for t in _things(k, x, y)]


def _words(e):
    """The element carries words: a key, a name id or a free text."""
    return bool(e.get('text') or e.get('text_key') or e.get('name_id'))


def _inner(e, ox=0, oy=0, row=False):
    """What a window's top may not cut (P2C-186 (b): the cut falls in a plate's padding or between two rows, never
    through letters), as (top, height, name, it is words) in the content's own space: every line of words and every head, and
    inside a row or a tile all that stands on its plate (its words, its mark, its pips, its picture). The plate's
    own padding, a panel's frame and the gap between two rows are left; a hair line is nothing."""
    if hasattr(e, 'element'): e = e.element()
    b = e.get('box')
    if not b: return []
    x, y = ox + b[0], oy + b[1]; kids = e.get('children') or []
    out = [(y, b[3], str(e.get('name')), _words(e))] if not kids and b[2] > 2 and b[3] > 2 and (row or _words(e)) else []
    return out + [t for k in kids for t in _inner(k, x, y, row or e.get('role') == 'row')]


def cut_at_rest(S, lst):
    """The things the window's foot cuts at the list's offset against P2C-147 (j) and P2C-186 (b): (what shows, the
    thing's height, its name, its kind), the deepest first. kind 'row': a row or a tile that shows under a third.
    kind 'words': a line of words or a head that is cut at all (P2C-186 (b): whole or not at all). kind 'ground':
    see below. A plate that only lies under other things (a panel's frame, the legend's inset) is their ground and
    not a thing of the list; a hair line is none either."""
    wh(lst)
    ts = [t for k in lst.kids for t in _things(k)]
    def ground(t): return not t[5] and any(u is not t and u[3] > 2 and u[0] >= t[0] - 0.01 and u[1] >= t[1] - 0.01 and u[0] + u[2] <= t[0] + t[2] + 0.01
                                            and u[1] + u[3] <= t[1] + t[3] + 0.01 for u in ts)
    foot = lst.offset + wh(lst) - lead(lst)                   # the window's foot in the content's space (the ring's room leads the content)
    out = [(foot - t[1], t[3], t[4], 'words' if t[6] else 'row') for t in ts
           if t[3] > 2 and t[1] < foot - 0.01 and t[1] + t[3] > foot + 0.01 and (t[6] or (foot - t[1]) / t[3] < REST_SHARE - 1e-6) and not ground(t)]
    if HEAD_ALONE_IS_CUT:
        # P2C-186 (b): a head shows with a third or more of the first row of its group, or it does not show
        for t in ts:
            if t[6] and t[4].startswith('head ') and t[3] > 2 and t[1] < foot - 0.01 and t[1] + t[3] <= foot + 0.01:
                rows = sorted((u for u in ts if u[5] and u[1] >= t[1] + t[3] - 0.01), key=lambda u: u[1])
                if rows and foot < rows[0][1] + rows[0][3] * REST_SHARE - 1e-6:
                    out.append((foot - t[1], rows[0][1] + rows[0][3] * REST_SHARE - t[1], f'{t[4]}, alone at the foot without a third of {rows[0][4]}', 'words'))
    # MEASURED in the picture of Dec 1, 3:55 PM MT (sideways phone, a controller's legend): a ground plate cut above
    # the first thing on it shows as a sliver of frame at the window's foot. The plate's top, down to the foot of
    # the first thing on it, is then the thing cut (PROPOSAL of the Stable writer under P2C-161 (d))
    for t in ts:
        if t[3] > 2 and t[1] < foot - 0.01 and t[1] + t[3] > foot + 0.01 and ground(t):
            on = [u for u in ts if u is not t and u[3] > 2 and u[0] >= t[0] - 0.01 and u[1] >= t[1] - 0.01
                  and u[0] + u[2] <= t[0] + t[2] + 0.01 and u[1] + u[3] <= t[1] + t[3] + 0.01]
            first = min(on, key=lambda u: u[1])
            top = first[1] + first[3] - t[1]
            if foot <= first[1] + 0.01 and (foot - t[1]) / top < REST_SHARE - 1e-6:
                out.append((foot - t[1], top, f'{t[4]}, its top with {first[4]}', 'ground'))
    return sorted(out, reverse=True)


def top_cut(S, lst, letters=False):
    """P2C-186 (b) at a window's top: what the window's top cuts at the list's offset that it may not cut (_inner()),
    as (what is hidden, the thing's height, its name). Where a list stands at its own top this is empty.
    letters=True: the lines of words only."""
    wh(lst)
    top = lst.offset - lead(lst)
    return [(top - t[0], t[1], t[2]) for k in lst.kids for t in _inner(k) if t[0] < top - 0.01 and t[0] + t[1] > top + 0.01 and (t[3] or not letters)]


def _rails(e, ox=0, oy=0):
    """The two rails of every framed panel in a list's element, as (top, height, name) in the content's own space:
    the top rail and the foot rail of a piece on `panel.frame`, each as high as the frame's band (w.band_pt)."""
    if hasattr(e, 'element'): e = e.element()
    b = e.get('box')
    if not b: return []
    x, y = ox + b[0], oy + b[1]; out = []
    if e.get('part') == 'panel.frame':
        bd = w.band_pt('panel.frame')
        if b[3] > 2 * bd: out = [(y, bd, f'{e.get("name")}, its top rail'), (y + b[3] - bd, bd, f'{e.get("name")}, its foot rail')]
    return out + [t for k in e.get('children') or [] for t in _rails(k, x, y)]


def rail_cut(S, lst, foot=True):
    """STATED by Project Planner's mail of Dec 1, 9:31 PM MT (c) (PROPOSAL of Project Planner): a panel's rail at a
    window's edge shows whole or not at all, never cut through its own height. The rail whole with the frame cut
    under it is the cue that the panel goes on (P2C-190 (a)). What the window's top, and with foot=True its foot,
    cuts of a rail at the list's offset, as (what is hidden at the top or what shows at the foot, the rail's
    height, its name)."""
    wh(lst)
    top = lst.offset - lead(lst); end = top + wh(lst)
    rails = [t for k in lst.kids for t in _rails(k)]
    out = [(top - t[0], t[1], t[2]) for t in rails if t[0] < top - 0.01 and t[0] + t[1] > top + 0.01]
    if foot: out += [(end - t[0], t[1], t[2]) for t in rails if t[0] < end - 0.01 and t[0] + t[1] > end + 0.01]
    return out


def _chosen(e, ox=0, oy=0, both=False):
    """The rows and tiles of a list's element that are chosen or hold the focus, as (top, height, name) in the
    content's own space: a row plate in its state `selected`, the chosen mount's tile, and whatever wears the ring.
    both=True: each with its element, as ((top, height, name), element)."""
    if hasattr(e, 'element'): e = e.element()
    b = e.get('box')
    if not b: return []
    x, y = ox + b[0], oy + b[1]; t = (y, b[3], str(e.get('name')))
    out = [(t, e) if both else t] if e.get('role') == 'row' and (e.get('state') == 'selected' or e.get('part') == 'well.art.chosen' or e.get('focus')) else []
    return out + [t for k in e.get('children') or [] for t in _chosen(k, x, y, both)]


def chosen_cut(S, lst):
    """STATED by Project Planner's mail of Dec 1, 9:41 PM MT (PROPOSAL of Project Planner): a row that is chosen or
    holds the focus is whole in view where a moment opens on it. The chosen and focused rows the window cuts at the
    list's offset, at its top or at its foot, as (what is hidden, the row's height, its name). A row that is wholly
    out of view is not cut (the chosen mount's tile, where the moment opens on a mutation row)."""
    wh(lst)
    top = lst.offset - lead(lst); end = top + wh(lst)
    return [(max(top - t[0], t[0] + t[1] - end), t[1], t[2]) for k in lst.kids for t in _chosen(k)
            if t[0] + t[1] > top + 0.01 and t[0] < end - 0.01 and (t[0] < top - 0.01 or t[0] + t[1] > end + 0.01)]


def tail(S, lst, moved, said, what):
    """The list's end, where the player's drag leaves it, is a place of rest, and P2C-186 (b) holds there: the
    window's top never cuts through letters (STATED by Project Planner's mail of Dec 1, 7:45 PM MT, to be laid in
    P2C-193; PROPOSAL of Project Planner). The tail is owed for letters only: the top may fall through a picture or
    an icon alone at the end stop, as at a brought place (his mail of Dec 2, 2:57 AM MT, answer (b), which replaces
    his mail of Dec 1, 7:49 PM MT; PROPOSAL of Project Planner, for P2C-194). Where the top would cut letters at the
    end stop, the list's content ends
    with a tail of bare ground under its last thing: the least, by half points, that sets the top's cut between two
    rows or in a plate's padding. It is less than one row's height and it shows at the end stop only. A list whose
    end cuts neither takes no tail. Laid once for a list, before the list is brought to what the moment shows."""
    if getattr(lst, '_tailed', False): return
    lst._tailed = True; lst.tail(0); h = lst.height(); was = lst.offset
    if h <= wh(lst) + 0.01: return
    end = lambda t: r05(max(0, h + t - wh(lst)))
    lst.offset = end(0); cut = top_cut(S, lst, letters=True) or rail_cut(S, lst, foot=False); t = 0      # a rail cut through its height asks it as a mark does (his mail of 9:31 PM MT (c))
    if cut:
        row = max([u[3] for k in lst.kids for u in _things(k) if u[5]] or [0])
        while t < row + 0.01:
            t += 0.5; lst.offset = end(t)
            if not top_cut(S, lst, letters=True) and not rail_cut(S, lst, foot=False): break
        lst.offset = end(0); mark_alone = not top_cut(S, lst, letters=True)
        if mark_alone and t < row - 0.01 and t > wh(lst) * REST_SHARE + 0.01:      # his mail of 8:36 PM MT: no tail is owed for a mark alone, and one over a third of its window comes out
            said.append(f'the {what} at the end stop: the window\'s top cuts the mark "{cut[0][2]}" ({cut[0][0]:g} of {cut[0][1]:g} pt hidden) and no letters; '
                        f'the tail that would cure it, {t:g} pt, is over a third of the window of {wh(lst):g} pt, so none is laid')
        elif t < row - 0.01:
            lst.tail(t)                                      # the library carries the tail (w.Scroll.tail(), stamp 23): height() and content_h add it
            moved.append(f'the {what} {"end" if what.endswith("s") else "ends"} with a tail of {t:g} pt of bare ground under the last thing, so that at the end stop the '
                         f'window\'s top cuts no letters (P2C-186 (b) at the list\'s end; Project Planner\'s mail of Dec 2, 2:57 AM MT; less than a row of {row:g} pt): without it the top would cut '
                         f'"{cut[0][2]}" ({cut[0][0]:g} of {cut[0][1]:g} pt hidden)')
        else:
            said.append(f'the {what} at the end stop: the window\'s top cuts "{cut[0][2]}" ({cut[0][0]:g} of {cut[0][1]:g} pt hidden), and the tail that '
                        f'would cure it is a row\'s height ({row:g} pt) or more')
    lst.offset = was


def place(S, lst, keep, moved, said, what):
    """A place the game itself brings a list to that is not its top: the place a window takes for a chosen or
    focused row (P2C-190 (c)). It is the library's (w.Scroll.place(), stamp 24): the shortest move at which the row
    in hand is whole with what is drawn about it, the window's top cuts no letters and parts no label, and the foot
    keeps the floor and the label rule, by the least further move that keeps the row in hand whole; the reach gives
    way before another chosen row is cut. This module's own stricter place came out with stamp 24 (Project
    Planner's mails of Dec 2, 2:57 and 5:00 AM MT; PROPOSAL of Project Planner, for P2C-194). MEASURED by count
    without render, Dec 2, 5:05 AM MT: 6 of the 108 layouts moved against this module's own place, by 0.5 to 15.5
    pt; no chosen row and no rail is cut in any. What the library does not hold is said here, not cured: a panel's
    rail cut through its height (his mail of Dec 1, 9:31 PM MT (c)) and a chosen row cut.
    keep: the thing in hand, a Box in the content's space. A place the player's own drag leaves the list in (its
    end) is not such a place and is not moved."""
    most = r05(max(0, lst.height() - wh(lst))); a = lst.offset
    if most <= 0 or a <= 0.01: return
    o = lst.place(keep); nm = keep_name(lst, keep)
    if getattr(lst, '_top_cut', False): said.append(f'the {what}, brought to "{nm}": no place within the row\'s reach has a clean top (the library\'s place(): TOP IN LETTERS)')
    rail, cho = rail_cut(S, lst), chosen_cut(S, lst)
    if rail: said.append(f'the {what}, brought to "{nm}": the window cuts "{rail[0][2]}" through its height ({rail[0][0]:g} of {rail[0][1]:.1f} pt) at the library\'s place')
    if cho: said.append(f'the {what}, brought to "{nm}": the window cuts the chosen "{cho[0][2]}" ({cho[0][0]:g} of {cho[0][1]:g} pt hidden) at the library\'s place (a window of {wh(lst):g} pt)')
    if abs(o - a) > 0.01:
        moved.append(f'the {what} {"stand" if what.endswith("s") else "stands"} {abs(o - a):g} pt {"higher" if o > a else "lower"} than the least move that brings "{nm}" '
                     f'into view: the library\'s place() (the top\'s rule, the foot\'s floor and the label rule; Project Planner\'s mail of Dec 2, 2:57 AM MT)')


def keep_name(lst, keep):
    """The name of the row or tile that stands in the kept box."""
    d = shift(lst)
    for k in lst.kids:
        for t in _things(k):
            if t[5] and abs(t[1] - d - keep.y) < 0.6 and abs(t[3] - keep.h) < 0.6: return t[4]
    return 'the thing in hand'


def row_box(lst, name):
    """The box of the row of that name in the content's own space (as flow() lays it, before the ring's room), or None."""
    d = shift(lst)
    for k in lst.kids:
        for t in _things(k):
            if t[5] and t[4] == name: return Box(t[0] - d, t[1] - d, t[2], t[3])
    return None


def settle(S, lst, rest, moved, what):
    """P2C-147 (j) on a list whose gaps are not its own to move: the window's foot is moved up, by whole points,
    until no thing it cuts at rest shows under a third (it then shows nothing of that thing). rest(): brings the
    list to its rest position. moved takes the sentence."""
    if lst.height() <= wh(lst) + 0.01: return
    took = 0
    for _ in range(6):
        rest(); cut = cut_at_rest(S, lst)
        if not cut: break
        t = math.ceil(cut[0][0] - 0.01); took += t
        lst.b = Box(lst.b.x, lst.b.y, lst.b.w, lst.b.h - t)
        last = cut[0]
    wh(lst)
    if took: moved.append(f'the window of the {what} ends {took:g} pt higher than its room, so that at rest nothing shows of '
                          f'"{last[2]}", of which {last[0]:g} of {last[1]:g} pt would show')


def gaps_at_rest(S, make, rest, moved, what, spare=0):
    """P2C-161 (d) on a list of unlike things (the phones' one list: the tiles, the promise line, the preview
    panel). Its rows are as high as their words ask and may not be lowered ((3)), and what stands over the cut
    thing at rest is no row that could grow (the tiles keep their size, P2C-65 (h); a line of words; a head). So
    it is the gaps between the list's blocks that grow, all by one amount in half points, to twice the gap at the
    most, until the thing cut at the window's foot shows nothing; the window's foot moves by what is left
    (settle()). make(gap) -> the list laid with that gap between its blocks.
    P2C-186 (b) gives the order for a line of words or a head: where `spare` pt or less of it are lacking, the
    window's foot gives them from the gap under it (line_whole()), first of all and at each gap that is tried;
    where more is lacking, the gaps grow until nothing of it shows."""
    lst = make(S.gap)
    if lst.height() <= wh(lst) + 0.01: return lst
    rest(lst); cut = cut_at_rest(S, lst)
    if not cut: return lst
    if line_whole(S, lst, lambda: rest(lst), moved, what, spare): return lst
    for i in range(1, int(2 * S.gap) + 1):
        tr = make(S.gap + i / 2); rest(tr); note = []
        if not cut_at_rest(S, tr):
            moved.append(f'the gaps between the blocks of the {what} are {S.gap + i / 2:g} pt, not {S.gap:g}, so that at rest nothing shows of '
                         f'"{cut[0][2]}", of which {cut[0][0]:g} of {cut[0][1]:g} pt would show; its rows stand at the height their words ask')
            return tr
        if line_whole(S, tr, lambda: rest(tr), note, what, spare):
            moved.append(f'the gaps between the blocks of the {what} are {S.gap + i / 2:g} pt, not {S.gap:g} (at {S.gap:g}, {cut[0][0]:g} of {cut[0][1]:g} pt '
                         f'of "{cut[0][2]}" would show), and {note[0]}')
            return tr
    lst = make(2 * S.gap)
    moved.append(f'the gaps between the blocks of the {what} are {2 * S.gap:g} pt, twice the gap, and the window\'s foot takes what is left')
    settle(S, lst, lambda: rest(lst), moved, what)
    return lst


def line_whole(S, lst, rest, moved, what, spare):
    """P2C-183 (b), under P2C-147 (j): a thing that is no row (a line of words, a head) and that the window's foot
    cuts at rest by `spare` pt or less reads as a clip, not as a cue (seen on the sideways phone at 150% with a
    controller's legend: the promise line showed 52 of its 58 pt and the feet of its letters were cut). The
    window's foot then takes those points, whole ones, from the gap under it, and the thing stands whole. A row
    or a tile is left as it falls: what it holds stands inside its plate's inset, and its cut plate is the cue
    that the list goes on (P2C-161 (d)). spare:
    what that gap may give (the caller leaves 2 pt of it). Nothing is taken where the lower foot would cut
    another thing against P2C-147 (j) or P2C-186 (b). rest(): brings the list to its rest position. Answers True
    where the foot moved and nothing is cut against the two rulings after it."""
    if spare <= 0 or lst.height() <= wh(lst) + 0.01: return False
    rest(); foot = lst.offset + wh(lst) - lead(lst)
    ts = [t for k in lst.kids for t in _things(k)]
    cut = [t for t in ts if t[6] and t[3] > 2 and t[1] < foot - 0.01 and foot + 0.01 < t[1] + t[3] <= foot + spare + 0.01]
    if not cut: return False
    t = max(cut, key=lambda u: u[1] + u[3]); took = math.ceil(t[1] + t[3] - foot - 0.01)
    if took > spare + 0.01: return False
    was = lst.b; lst.b = Box(was.x, was.y, was.w, was.h + took); rest()
    if cut_at_rest(S, lst): lst.b = was; rest(); return False
    moved.append(f'the window of the {what} ends {took:g} pt lower than its room, in the gap under it, so that at rest "{t[4]}" stands whole, '
                 f'of which {foot - t[1]:g} of {t[3]:g} pt would show, cut near its foot (P2C-183 (b))')
    return True


def rows_at_rest(S, room, mk, rh, floor, name, moved):
    """P2C-161 (d) on a list of rows in a panel, under the panel's head (the iPad). mk(rh) -> the blocks with rows
    that high; rh: the rows' height as the count gives it; floor: the least their words ask. Where the row cut by
    the window's foot at rest shows under a third: (1) the rows are lowered, in whole points, by REST_LOWER at the
    most and never under floor, to the first height at which the cut row shows a third; (2) else the rows grow
    until the whole rows in view fill the window (their height in whole points; the gaps are not needed: the
    height has no cap); the window's foot moves up by what is left, under a point a row."""
    def lay(h, box=room): return flow(S, box, mk(h), name)
    lst = lay(rh)
    if lst.height() <= wh(lst) + 0.01 or not cut_at_rest(S, lst): return lst, rh
    was = cut_at_rest(S, lst)[0]
    if was[3] != 'row':
        # P2C-186 (b): the thing cut is a line of words after the rows (the computer's stage legend at 125% and 150%).
        # More than 6 pt of it are lacking and the window has no gap under it, so the rows grow, their height in
        # whole points ((d) (2)), to the first height at which no line of words is cut; the window's foot moves up by
        # what is left, REST_FEW pt at the most.
        for h in range(math.ceil(rh - 0.01) + 1, math.ceil(2 * rh + S.gap)):
            tr = lay(h); cut = cut_at_rest(S, tr); left = 0
            if cut:
                left = math.ceil(cut[0][0] - 0.01)
                if left > REST_FEW: continue
                tr = lay(h, Box(room.x, room.y, room.w, room.h - left))
                if cut_at_rest(S, tr): continue
            moved.append(f'the {name} are {h:g} pt high, not {rh:g}, so that at rest nothing shows of "{was[2]}", a line of words of which '
                         f'{was[0]:g} of {was[1]:g} pt would show (P2C-186 (b)); lowering them is not open (their words ask {floor:g} pt)'
                         + (f'; the window\'s foot stands {left:g} pt higher' if left else ''))
            return tr, h
        settle(S, lst, lambda: setattr(lst, 'offset', 0), moved, name)
        return lst, rh
    h = math.ceil(rh - 0.01) - 1
    while h >= max(floor, rh * (1 - REST_LOWER)) - 0.01:
        tr = lay(h)
        if not cut_at_rest(S, tr):
            moved.append(f'the {name} are {h:g} pt high, not {rh:g} ({(rh - h) / rh * 100:.1f}% lower), so that the row cut by the window\'s foot at rest '
                         f'shows a third of its height or more (P2C-161 (d) (1))')
            return tr, h
        h -= 1
    # Project Planner's mail of Dec 2, 12:52 AM MT (PROPOSAL of Project Planner): rows that fill the window count in the
    # room given, not in the window as it settled for the rows before they grew: the sliver that raised its foot is of
    # a row the grown rows no longer show. The list laid with them is asked again (wh(), cut_at_rest()).
    seen = lst.b.h - lst.ring                                # the content's height in view at rest, in the room given
    n = max(1, int((seen + S.gap + 0.01) // (rh + S.gap)))  # the whole rows in view as the cut falls
    h = math.floor((seen - (n - 1) * S.gap) / n + 0.01); left = r05(seen - n * h - (n - 1) * S.gap)
    lst = lay(h, Box(room.x, room.y, room.w, room.h - left))
    moved.append(f'the {name} are {h:g} pt high, not {rh:g}, so that {n} whole rows fill the window at rest and nothing shows of the next, of which '
                 f'{was[0]:g} of {was[1]:g} pt would show; lowering them is not open (their words ask {floor:g} pt)'
                 + (f'; the window\'s foot stands {left:g} pt higher' if left else '') + ' (P2C-161 (d) (2), (3))')
    if cut_at_rest(S, lst): settle(S, lst, lambda: setattr(lst, 'offset', 0), moved, name)
    return lst, h


def list_w(S, box): return w.Scroll(S, window(S, box), ring=reach(S)).content.w          # the width of the rows of the list in `box`


def panel_over(S):
    """What a plain panel takes round its inner room: (at both sides together, at top and foot together)."""
    p = w.panel(S, Box(0, 0, 40 * S.pad, 40 * S.pad), name='trial')
    return 40 * S.pad - p.inner.w, 40 * S.pad - p.inner.h


# ------------------------------------------------------------------ the detail place (P2-48, P2-3, P2-22, N7; P2C-65 (e))
def _locks(): return [lock_lines(mt) for mt in MOUNTS[1:]]


def lock_plan(S, ww):
    """How the two lock lines stand on the detail plate of the sideways phone and the iPad, in a room ww wide, the
    same for every locked mount: (height, form, padlock's height). The upright phone's foot bar is the library's
    (w.foot_bar: the two lines, centred, P2-48). The detail plate carries the padlock too: beside the lines, as
    high as the two of them, where each line holds on one line there (painted on UI76-2_m1 and UI76-4_m1 take 2);
    in a plate too narrow for that, the library's lock line (chrome.lock_line: the padlock at the head of the deed,
    the place under it from where the words start)."""
    pairs = _locks()
    ph = up(2 * S.line_h('lock')); pw = w.icon_w('padlock', ph); rw = ww - pw - S.pad
    if rw > 0 and all(x.word_fits(S, rw) and x.need(S, rw) <= 1 for p in pairs for x in p):
        return max(ph, max(a.h(S, rw) + b.h(S, rw) for a, b in pairs)), 'beside', ph
    return max(chrome.lock_line_h(S, ww, list(lock_of(mt)), dock=False) for mt in MOUNTS[1:]), 'line', 0


def over_h(S, ww):
    """The computer's plate at the tiles' right (P2C-65 (e)): the least height of the padlock over the two lock
    lines in a room ww wide: a padlock one line high, S.pad_s, and the two lines (each on one line where the plate
    is as wide as it asks; on the lines they need in a narrower one)."""
    if not all(x.word_fits(S, ww) for p in _locks() for x in p):
        raise LayoutError(f'a word of a lock line does not hold in the detail plate\'s {ww:g} pt')
    return up(S.line_h('lock')) + S.pad_s + max(a.h(S, ww) + b.h(S, ww) for a, b in _locks())


def side_plate_w(S):
    """The width the detail plate at the tiles' right asks (P2C-65 (e)): the longest of the sixteen lock lines on
    one line, or EQUIP where that is more, and the row plate's two side pads."""
    return up(max(max(x.width(S) for p in _locks() for x in p), w.equip_w(S, K('menu.stable.equip')))) + 2 * w.row_side(S)


def side_plate_least(S):
    """The least width of the detail plate at the tiles' right: EQUIP whole, and every word of a lock line whole."""
    ww = up(w.equip_w(S, K('menu.stable.equip')))
    while not all(x.word_fits(S, ww) for p in _locks() for x in p): ww += S.pad_s / 2
    return ww + 2 * w.row_side(S)


def detail_h(S, width, bar, over=False):
    """One height for the detail place whatever mount is chosen, so nothing by it moves. bar=True, the upright
    phone's foot bar: EQUIP (`main`) with the row plate's inset over and under it, so the button stands inside
    the bar's rim (P2C-183 (g)); or the lock lines with that inset, where they ask more (the library's
    w.foot_bar_h, P2C-11). Else the detail plate: the taller of EQUIP and the lock block, with that inset
    (over=True: the computer's block, the padlock over the lines)."""
    if bar: return max(w.foot_bar_h(S, width, [list(p) for p in _locks()]), up(S.main_h + 2 * w.row_in(S)))
    ww = width - 2 * w.row_side(S); lh = over_h(S, ww) if over else lock_plan(S, ww)[0]
    return up(max(S.main_h, lh) + 2 * w.row_in(S))


def detail(S, box, mount, save, bar, over=False):
    """The one detail place: the two lock lines of a locked mount (with the padlock on a detail plate), the gold
    Equipped pill of the mount that is ridden, or EQUIP (`main`, w.equip_w wide: P2C-29) for an owned one. It
    carries no name: the stall's plate names the mount. In every shape and at every Text size the button and the
    pill stand inside the rim of the bar or plate that holds them (P2C-183 (g)).
    bar=True: the library's foot bar (the upright phone). EQUIP spans the bar's inner width, as BUY spans its
    panel in the Store and RIDE OUT its dock in the Loadout on that shape; the lock lines and the pill are
    centred. The library's w.foot_bar(action=) lays its button w.equip_w wide at the bar's trailing edge, over
    the rim (P2C-29), so the button is laid here, in the bar's `.inner`, as the pill is. PROPOSAL of the Stable
    writer: a form of w.foot_bar that spans belongs to the library, and this module takes it when it is there.
    Else the detail plate of the other shapes: EQUIP (w.equip_w wide) and the pill centred in it, also on the
    computer's lying plate at a larger Text size (P2C-183 (g) changes P2C-85 (b)'s trailing end).
    over=True (the computer, P2C-65 (e)): the padlock over the two lines, centred, as UI76-1_m1 paints it; the
    padlock is as high as the two lines where the plate has the height, and no lower than one of them."""
    def pill_of(inner):
        # LEAD-ADDITIONS.md point 16 (T3): `Equipped` wears the dark pill's plain state, the octagon with no end rivets.
        # It landed (kit piece pill.dark/plain and its take plain_h160); the library picks the take by drawn height.
        p = w.pill(S, inner.centre(h=min(box.h, S.main_h)), K('menu.stable.equipped'), tone='gold', align='center', name='Equipped pill')
        p['part'] = w.pill_plate(S, p['box'][3], plain=True)
        return p
    if bar:
        if mount not in owned(save): return w.foot_bar(S, box, lines=list(lock_lines(mount)))
        out = w.foot_bar(S, box, lines=[])                  # the bar bare: P2-48 asks the Equipped pill here, not a line
        if mount == save['equipped']: return list(out) + [pill_of(out.inner)]
        if box.h < S.main_h + 2 * w.row_in(S) - 0.01: raise LayoutError(f'the foot bar is {box.h:g} pt high and EQUIP inside its rim needs {S.main_h + 2 * w.row_in(S):g}')
        return list(out) + [w.button(S, out.inner.centre(h=S.main_h), K('menu.stable.equip'), 'main')]      # P2C-183 (g)
    out = [part(box, 'plate.row', name='detail plate')]
    inner = box.inset(w.row_side(S), 0)
    if mount not in owned(save):
        a, b = lock_lines(mount)
        if over:
            ah, bh = a.h(S, inner.w), b.h(S, inner.w); lh = S.line_h('lock')
            ph = min(up(2 * lh), math.floor(box.h - 2 * w.row_in(S) - ah - bh - S.pad_s))
            if ph < up(lh) - 0.01: raise LayoutError(f'the detail plate is {box.h:g} pt high and the padlock over the lock lines needs {detail_h(S, box.w, False, True):g}')
            pw = w.icon_w('padlock', ph); y = r05(box.cy - (ph + S.pad_s + ah + bh) / 2)
            out.append(el(Box(r05(box.cx - pw / 2), y, pw, ph), 'padlock on the detail plate', icon='icon.padlock', icon_h=ph))
            out.append(a.make(S, Box(inner.x, y + ph + S.pad_s, inner.w, ah), align='center', name='lock line 1'))
            out.append(b.make(S, Box(inner.x, y + ph + S.pad_s + ah, inner.w, bh), align='center', name='lock line 2'))
            return out
        h, form, ph = lock_plan(S, inner.w)
        if form == 'beside':
            pw = w.icon_w('padlock', ph); rw = inner.w - pw - S.pad
            tw = min(rw, max(a.width(S), b.width(S))); x = inner.x + (inner.w - pw - S.pad - tw) / 2
            out.append(el(Box(x, box.cy - ph / 2, pw, ph), 'padlock on the detail plate', icon='icon.padlock', icon_h=ph))
            tb = Box(x + pw + S.pad, box.cy - (a.h(S, rw) + b.h(S, rw)) / 2, tw, a.h(S, rw) + b.h(S, rw))
            out.append(a.make(S, tb.top(a.h(S, rw)), align='left', name='lock line 1'))
            out.append(b.make(S, tb.bottom(b.h(S, rw)), align='left', name='lock line 2'))
        else:
            out.append(chrome.lock_line(S, Box(inner.x, box.cy - h / 2, inner.w, h), list(lock_of(mount)), dock=False))
    elif mount == save['equipped']:
        out.append(pill_of(inner))
    else:
        bw = min(inner.w, w.equip_w(S, K('menu.stable.equip')))
        out.append(w.button(S, Box(box.cx - bw / 2, box.cy - S.main_h / 2, bw, S.main_h), K('menu.stable.equip'), 'main'))
    return out


# ------------------------------------------------------------------ the stall (P2-48)
def _caps_w(S, t, size=None):
    if size: return measure.width(t, NAME_STYLE, size)      # the name a step down its ladder (name_step())
    return w.width_of(S, Words('free', t, what='measure of a mount name in capitals'), 'head')


def _plate_names(): return [caps(N(mt)) for mt in MOUNTS]


def plate_plan(S, room, size=None):
    """The name plate's size in a room that wide, one size for all nine mounts so the mount under it never moves:
    as wide as the widest name asks on one line; where the room is less, the room, and the name on two lines.
    The names are measured in their capitals (a line of w.L measures the key's fills as the catalogue writes them).
    Returns (the plate's size as a Box at 0, 0; its end pad; the lines)."""
    widest = max(_caps_w(S, n, size) for n in _plate_names()); air = S.pad_s / 2; lh = r05(size * 1.2 + 0.249) if size else S.line_h('head')
    pad = w.plate_pad(S, PLATE, lh + 2 * air, S.pad_s)
    if up(widest) + 2 * pad <= room: return Box(0, 0, up(widest) + 2 * pad, up(lh + 2 * air)), pad, 1
    if room < plate_least(S): raise LayoutError(f'the stall name plate needs {plate_least(S):g} pt and its room is {room:g} pt wide')
    return Box(0, 0, room, up(2 * lh + 2 * air)), pad, 2


def plate_least(S):
    """The least width of the name plate: every word of every name holds on a line of its own (no name has more
    than two words: MEASURED on the catalogue's nine)."""
    if any(len(n.split()) > 2 for n in _plate_names()): raise LayoutError('a mount name of three words: the name plate takes two lines')
    lh = S.line_h('head')
    return up(max(_caps_w(S, x) for n in _plate_names() for x in n.split())) + 2 * w.plate_pad(S, PLATE, 2 * lh + S.pad_s, S.pad_s)


def stall_rooms(S, box, size=None):
    """(the picture window inside the frame, the name plate's box, the plate's end pad, the mount's room under it).
    The mount's room stands S.pad_s in from the window at its sides and foot, as the plate does at the top, so the
    turn arrows at its lower corners (P2C-65 (f)) keep that from the frame."""
    fi = w.frame_in(S, 'panel.frame'); win = box.inset(fi, fi); side = S.pad_s
    pb, pad, n = plate_plan(S, win.w - 2 * side, size)
    if n > 1:
        # The kit's plate (`plate.name.mount`, P2C-131 (b)) keeps more at its two ends than the plate that stood in
        # for it. Where the widest name no longer holds on one line with the plate S.pad_s in from the window (the
        # iPad at 150%, MEASURED: 8 pt short), the plate stands half of S.pad_s in before the name takes a second
        # line: a second line takes its height from the mount.
        half = plate_plan(S, win.w - S.pad_s, size)
        if half[2] == 1: (pb, pad, n), side = half, S.pad_s / 2
    pb = pb.move(win.x + side, win.y + S.pad_s)
    top = pb.y1 + S.pad_s / 2
    return win, pb, (pad, n), Box(win.x + S.pad_s, top, win.w - 2 * S.pad_s, win.y1 - S.pad_s - top)


def _least_mount(S, box, size):
    """(the least ground a mount of the nine covers in the stacked stall, the plate's ground), with the name at `size`."""
    win, pb, pad, room = stall_rooms(S, box, size)
    if not stall_holds(S, room): return 0, pb.w * pb.h
    return min(a.w * a.h for a in (stand(S, room, mt).art for mt in MOUNTS)), pb.w * pb.h


def name_step(S, box, said=None):
    """The size the stall's name takes one step down the display face's ladder (shapes.DISPLAY_STEPS), or None: the
    name as built. Project Planner's mail of Dec 2, 3:06 AM MT (PROPOSAL of Project Planner, for P2C-194): on the
    iPad, where the stacked stall leaves the mount smaller than his plate, the name takes the next step down, one
    step; where the mount is then still smaller than his plate the stall stands as built and is a known item. His
    mail of 4:17 AM MT turns the step off everywhere (NAME_STEP is False): it held in one state at 125% only, and a
    name of 35 pt in one state and 40 pt in the others is a change the player sees; every such stall is the known item (its
    cure in words: the stall keeps the height at which the mount is no smaller than the plate, taken from the tiles
    under it, which then scroll). Smaller is read by the ground covered, width by height (PROPOSAL of the Stable
    writer), on the least of the nine mounts, so that one stall names all nine at one size."""
    if S.name != 'ipad': return None
    m0, p0 = _least_mount(S, box, None)
    if m0 >= p0 - 0.01: return None
    size = S.steps('head', shapes.DISPLAY_STEPS)[1]; m1, p1 = _least_mount(S, box, size)
    if NAME_STEP and m1 >= p1 - 0.01: return size
    if said is not None:
        said.append(f'KNOWN ITEM: in a stall {box.w:g} by {box.h:g} pt the mount is smaller than his name plate (the least of the nine covers {m0:.0f} sq pt, the plate '
                    f'{p0:.0f}; with the name one step down, at {size:g} pt, {m1:.0f} against {p1:.0f}). The stall stands as built and the name keeps its size in every state '
                    f'(Project Planner\'s mail of Dec 2, 4:17 AM MT). The cure in words: the stall keeps the height at which the mount is no smaller than the plate, taken from '
                    f'the tiles under it, which then scroll')
    return None


def laps(S):
    """P2C-85 (a): on the computer the mount's box runs the stall's whole height and the name plate lies over its
    upper left corner. On the iPad and the phones the box stays under the plate (the arrows leave no room there)."""
    return S.name == 'computer'


def whole_room(S, win):
    """The stall's whole room for w.turning(plate=): the window less S.pad_s at each side, the plate inside it."""
    return win.inset(S.pad_s, S.pad_s)


def stall_holds(S, room):
    """Whether the mount's room holds the two turn arrows and a mount of the least size between them."""
    return room.h >= max(S.art_min, w.turn_box(S)) - 0.01 and w.turning_fits(S, room, False)


def stand(S, room, mount, win=None, plate=None):
    """The mount in the stall with no plinth (P2C-65 (f)): the library's w.turning(plinth=False): the boxed turn
    arrows at the room's two lower corners (on every shape; their keys are in the legend, M25), the mount between
    them, its lowest painted point level with the arrows' foot, drawn whole and never above its own pixels
    (RULINGS-5 L14). The stall's floor is the backdrop's (K).
    win, plate (the computer, P2C-85 (a)): the stall's window and the name plate's box. The mount's box then runs
    the stall's whole height, its left edge at the plate's right end less a quarter of its width (the library's
    w.turning(plate=)); the plate is drawn after it. Where the library stops (the box beside the plate's end under
    the least picture) the mount stands under the plate as on the other shapes, and .lap says which."""
    if plate is not None and laps(S):
        try:
            t = w.turning(S, whole_room(S, win), mount, caps=False, plinth=False, plate=plate, name=f'mount art {mount}')
            t.lap = True; return t
        except LayoutError:
            pass
    t = w.turning(S, room, mount, caps=False, plinth=False, name=f'mount art {mount}'); t.lap = False
    return t


def _fig_w(S, width, h):
    """The width the mount is drawn at in a stall of that size (0 where the stall does not hold it)."""
    try: win, pb, pad, room = stall_rooms(S, Box(0, 0, width, h))
    except ValueError: return 0, 0
    if not stall_holds(S, room): return 0, win.w
    return stand(S, room, MOUNTS[0]).art.w, win.w


def stall_h(S, width):
    """The stall's height where the page gives it none (pinned over a list): frame, name plate, and the least room
    in which the mount stands FIG_SHARE of the window wide, or as wide as its own pixels let it be drawn."""
    most, ww = _fig_w(S, width, 2 * width); aim = min(most, FIG_SHARE * ww); h = stall_min_h(S, width)
    while h < 2 * width and _fig_w(S, width, h)[0] < aim - 0.01: h += S.pad_s / 2
    return h


def stall_min_h(S, width):
    """The least height of a stall that wide (P2C-65 (h): the stall gives height down to this): frame, name plate,
    and under it the turn arrows' height, or the least picture where that is more."""
    h = 4 * S.pad
    while h <= 4 * width:
        try:
            if stall_holds(S, stall_rooms(S, Box(0, 0, width, h))[3]): return h
        except ValueError:
            pass
        h += S.pad_s / 2
    raise LayoutError(f'a stall {width:g} pt wide does not hold its name plate and the turn arrows with a mount between them')


def _warns(e):
    out = [e.warn] if getattr(e, 'warn', None) else []
    for k in (e.get('children') or []) if isinstance(e, dict) else []: out += _warns(k)
    return out


def stall_least_w(S):
    """The least width of the stall's column: the name plate holds every word, the turn arrows hold a mount of the
    least size between them, and the cloth row under the stall holds its words in both its forms: the fact row,
    and the stepper with the widest cloth name between its arrows (one width for every save)."""
    fi = w.frame_in(S, 'panel.frame'); wd = up(plate_least(S) + 2 * S.pad_s + 2 * fi)
    while True:
        try:
            ok = w.turning_fits(S, Box(0, 0, wd - 2 * fi - 2 * S.pad_s, 100 * S.pad), False)
            for st in ({'cloths': 1}, {'cloths': len(CLOTHS), 'cloth': 0}):
                blk = cloth_block(S, wd, st, None); made = blk[2](Box(0, 0, wd, blk[1]))
                ok = ok and not any(_warns(k) for k in (made if isinstance(made, list) else [made]))
            if ok: return wd
        except LayoutError:
            pass
        wd += 1


def pinned(S, col, st, focus, keep):
    """The stall and the cloth row pinned at the top of a column (`stable 3`, P2-48), and the room under them.
    keep: the least height the room under them keeps (the nine tiles whole in a list's view: P2C-65 (a)). The stall
    takes stall_h() where the column has it; where it has not, the stall gives height down to its least (P2C-65
    (h)); past that the cloth row gives up its pin and leads the list, and build() says what no longer holds.
    Returns (the stall's box, the cloth's box or None, the room under them, the cloth block)."""
    cloth = cloth_block(S, col.w, st, focus); want = stall_h(S, col.w); least = stall_min_h(S, col.w)
    free = col.h - cloth[1] - 2 * S.gap - keep
    if free >= least:
        stall_box, rest = col.cut_top(up(min(want, free)), S.gap)
        cloth_box, rest = rest.cut_top(cloth[1], S.gap)
        return stall_box, cloth_box, rest, cloth
    stall_box, rest = col.cut_top(up(max(least, min(want, col.h - S.gap - keep))), S.gap)
    return stall_box, None, rest, cloth


def mount_look(S, mb, feet, clip, plain, mount, lines, locked):
    """The mount in the stall with the lines that are switched on. mb: the box stand() gives the plain picture, feet:
    the level its feet stand on; plain: that picture's element. The mount keeps that size and place, so it does not move when a line is
    switched. The first line that is on is drawn from its stage painting where one exists (the Destrier's eighteen),
    laid so that its Destrier lies on the plain one (STAGE_FRAME); its flame or light may run past the mount, and is
    cut at the stall's frame. Every other line that is on has no layer yet: a marked box at each of its places
    (EFFECT_AT) is the order to the painters (STAND-IN: one layer with a clear background for each stage, in the
    plain picture's framing, so that lines stack on any mount).
    A locked mount is drawn in full colour with the padlock at its foot (P2-48, point 30), at the tile's share."""
    on = [(e, lines[e]) for e in ELEMENTS if lines.get(e)]; kids = []
    if on and mount == 'mount_destrier':
        pid = f'mutation_{on[0][0]}_{STAGES[on[0][0]][on[0][1] - 1]}'; f = STAGE_FRAME[pid]
        pw = mb.w / (f[2] - f[0]); ph = mb.h / (f[3] - f[1])
        pb = Box(r05(mb.x - f[0] * pw), r05(mb.y - f[1] * ph), r05(pw), r05(ph))
        kids.append(picture(pb, art.path(pid, S=S, box=pb), name=f'mount art {pid}', fit='contain'))
        on = on[1:]
    else:
        kids.append(plain)
    for e, s in on:
        for place, (x0, y0, x1, y1) in EFFECT_AT[e]:
            b = Box(r05(mb.x + x0 * mb.w), r05(mb.y + y0 * mb.h), r05((x1 - x0) * mb.w), r05((y1 - y0) * mb.h))
            mark = w.placeholder(S, b, f'{e} layer, stage {s}, {place}', words=False)
            mark['note'] = 'STAND-IN: the stage layer is owed (eighteen layers with a clear background, K)'
            kids.append(mark)
    if locked:
        side = r05(tl.lock_h(S, mb))
        kids.append(el(Box(r05(mb.cx - side / 2), feet - side, side, side), 'padlock at the locked mount\'s foot', icon='icon.padlock', icon_h=side))
    return el(clip, 'stall art', clip=True, children=kids)


def stall(S, box, mount, lines, locked, said=None):
    """The stall: the frame, the backdrop, the chosen mount on the stall's floor with a turn arrow in its box at each
    lower corner, level with its feet (P2C-65 (f); plan line 509; their keys are in the legend, M25), and the name
    plate at the upper left, which names the chosen mount on every shape (P2C-65 (a)). No plinth, no pill, no lock
    panel and no button stand on it (P2-48 as P2C-65 (f) amends it). The mount's picture lies in the stall's own
    window with its effects, so a flame is cut at the frame."""
    frame = w.panel(S, box, name='stall')
    size = name_step(S, box, said)
    win, pb, pad, room = stall_rooms(S, box, size)
    t = stand(S, room, mount, win, pb); arrows, mb, feet, plain = t.arrows, t.art, t.feet, t[0]
    if said is not None and laps(S) and not t.lap:
        said.append('the mount\'s box does not run the stall\'s height (P2C-85 (a)): beside the name plate\'s end it would be under the least picture, so it stands under the plate')
    if said is not None and pb.x - win.x < S.pad_s - 0.01:
        said.append(f'the stall\'s name plate does not stand S.pad_s ({S.pad_s:g} pt) in from the stall\'s window: it stands {pb.x - win.x:g} pt in, so that the '
                    f'widest name holds on one line on the kit\'s plate; on two lines the plate would take {S.line_h("head"):g} pt of the mount\'s height')
    back = w.placeholder(S, win, 'stall backdrop', words=False)
    back['note'] = 'STAND-IN: the stall\'s painted backdrop is owed (K); it paints the floor the mount turns on (P2C-65 (f))'
    plate = part(pb, PLATE, name='stall name plate')
    words = text(S, pb.inset(pad[0], 0), plate_name(mount).w, 'head', tone='gold', lines=pad[1], name='stall name')
    if size:
        if words.get('style') != NAME_STYLE: raise LayoutError(f'the stall name is drawn in `{words.get("style")}` and was measured in `{NAME_STYLE}`')
        words['size'] = size; words['note'] = 'the name one step down the display face\'s ladder (Project Planner\'s mail of Dec 2, 3:06 AM MT): as built the mount was smaller than his plate'
        if said is not None: said.append(f'the stall\'s name stands one step down its ladder, at {size:g} pt: as built the mount was smaller than his name plate (Project Planner\'s mail of Dec 2, 3:06 AM MT)')
    return [frame, back, mount_look(S, mb, feet, win, plain, mount, lines, locked)] + list(arrows) + [plate, words]


# ------------------------------------------------------------------ the horse cloth row (M64, P2-4)
def cloth_block(S, width, st, focus):
    """The horse cloth strip: a fact row while one cloth is owned (a label and its value, nothing to press); a
    stepper among the cloths owned once there are two."""
    n = st.get('cloths', 1); at = st.get('cloth', 0); label = K('menu.stable.cloth'); own = [N(c) for c in CLOTHS[:n]]
    if n > 1:
        h = w.setting_row_h(S, label, width, 'stepper', values=own)
        return ('cloth', up(h), lambda b: w.stepper_row(S, b, label, own[at], values=own, at_start=(at == 0), at_end=(at == n - 1),
                                                        focus=(focus == ('cloth', 0))))
    h = w.fact_row_h(S, width, label, own[0], form='plate', gold=False)
    return ('cloth', up(h), lambda b: w.fact_row(S, b, label, own[0], form='plate', gold=False, name='horse cloth'))


# ------------------------------------------------------------------ the nine mount tiles (P2C-65 (a), (a2))
def tile_plan(S, width, cols=TILE_COLS):
    """The nine as five and four, the Loadout's picture tile (P2C-45): the picture to the rim and no word on the
    tile, so a tile does not grow with the Text size. The stall's plate names the chosen mount. cols=9: the nine in
    one row (the computer at a larger Text size, P2C-85 (b))."""
    return w.tile_grid(S, width, len(MOUNTS), cols=cols)


def tiles_floor_w(S):
    """The least width of the grid: where a tile is as high as a tapped thing's floor (S.row_min), as the Loadout's."""
    wd = TILE_COLS * S.row_min
    while tile_plan(S, wd).cell_h < S.row_min - 0.01: wd += S.pad_s / 2
    return wd


def lay_tiles(S, plan, box, save, sel, focus):
    """The tiles in `box` (plan.height high): the gold rim on the chosen mount, the padlock at the foot of a locked
    one's picture (P2C-8), the tick badge on the ridden one (P2C-28). The picture is the whole mount until the nine
    heads land (HEAD_OWED)."""
    out = []
    for i, (c, mt) in enumerate(zip(plan.cells(box), MOUNTS)):
        t = plan.tile(c, art.path(mt), selected=(i == sel), focus=(focus == ('tile', i)),
                      locked=None if mt in owned(save) else 'known', label=f'tile {N(mt).text}')
        if i == 0 and not t.get('note'): t['note'] = HEAD_OWED
        out.append(t)
        if mt == save['equipped']: out.append(w.tick_badge(S, c))       # the library's (STAND-IN, K: the kit has no tick badge)
    return out


# ------------------------------------------------------------------ the mutation preview (M63, `stable 4`, `stable 5`, `stable 7`)
def gems_w(S): return w.pips_w(S, 3, large=True)          # point 31: three gems at 14, 14, 21, 30, pitch 19, 19, 28, 40


def _plate(S, e, n, split):
    """What row_plate takes for an element's row at stage n. Words in `value` (`stable 5`). split=False: one line,
    `Fire: Blazing Hooves` (menu.stable.line_stage). split=True: the element's word over the stage's name."""
    stage = N(f'mutation_{e}_{STAGES[e][n - 1]}')
    if split: p = dict(name=w.L(K(f'card.element.{e}'), 'value'), effect=w.L(stage, 'value', lines=2))
    else: p = dict(name=w.L(stage_words(e, n), 'value'), effect=None)
    return dict(p, icon=f'element.{e}', right_w=gems_w(S))


def _eighteen(S, split): return [_plate(S, e, n, split) for e in ELEMENTS for n in (1, 2, 3)]


def _one_line(S, width):
    """True where every one of the eighteen `element: stage` lines holds on one line in a row this wide."""
    p = _plate(S, ELEMENTS[0], 1, False)
    trial = w.row_plate(S, Box(0, 0, width, 4 * S.row_h), p['name'], icon=p['icon'], right_w=p['right_w'], label='trial')
    room = next(k['box'][2] for k in trial['children'] if str(k.get('name', '')).endswith(' name'))
    return all(w.width_of(S, stage_words(e, n), 'value') <= room for e in ELEMENTS for n in (1, 2, 3))


def line_rows(S, width, lines, rh=None):
    """The six rows and their one height. One line where every line holds on one (the iPad, the computer); else the
    element's word over the stage's name (`stable 5`: painted so on the sideways phone). The height is the highest
    of the eighteen stages' rows, so no row changes its height when a line is stepped; rh= gives another (the
    iPad's rows in view, P2C-65 (d))."""
    try: one = _one_line(S, width)
    except LayoutError: one = False
    rows = [dict(e=e, s=lines.get(e, 0), plate=_plate(S, e, lines.get(e, 0) or 1, not one)) for e in ELEMENTS]
    return rows, rh or up(w.row_plate_h(S, width, _eighteen(S, not one))), one


def rows_least(S, one, hi):
    """The least width of the six rows, no more than hi. one=True: where every `element: stage` line holds on one
    line. one=False: where the element's word and each of the eighteen stage names hold on one line each."""
    wd = 12 * S.pad; split = _eighteen(S, True)
    low = up(w.row_plate_h(S, 200 * S.pad, split))
    while wd < hi:
        try:
            if one and _one_line(S, wd): return wd
            if not one and up(w.row_plate_h(S, wd, split)) <= low: return wd
        except LayoutError:
            pass
        wd += S.pad_s / 2
    return hi


def line_row(S, box, r, focus=False, low=False):
    """One line's row (this screen's own, on the kit's row plate): the element's icon, the words, three round gems at
    its end. The row is the one control (`stable 4`): a tap steps off, 1, 2, 3, off; with keys, left and right step
    the row in focus. A line that is on wears the chosen state and its gems are lit to its stage."""
    p = r['plate']
    row = w.row_plate(S, box, p['name'], icon=p['icon'], effect=p['effect'], right_w=p['right_w'], state='selected' if r['s'] else None,
                      focus=focus, label=f'line {r["e"]}', low=low)
    gems = w.pips(S, row.right, r['s'], 3, kind='dot', large=True, align='right', name=f'{r["e"]} stages')
    nest(row, gems)
    # DIFF line T5 (sheet item 74, P2C-143 (c)): a thin gold rule stands between the medallion and the words, as
    # every Round 6 painting of the Stable has it: at the middle of the gap between the icon's slot and the words,
    # as high as the icon is drawn (MEASURED on UI76-2_m1: about 30 px in a row of 44, the medallion 36)
    ic = next(k for k in row['children'] if str(k.get('name', '')).endswith(' icon'))
    rh_ = ic['icon_h']; x = r05(box.x + ic['box'][0] + ic['box'][2] + (row.inner.x - (box.x + ic['box'][0] + ic['box'][2])) / 2)
    nest(row, w.rect(Box(x - 0.5, box.cy - rh_ / 2, 1, rh_), RULE_GOLD, name=f'{r["e"]} rule between medallion and words'))
    return row


def legend_lines(active):
    """The three-line stage legend (read only, LR-U21): stage 1 in the words of the line tapped last, then 2 and 3."""
    return [w.L(K(f'menu.stable.trigger_{k}'), 'small', lines=3) for k in (f'1_{active}', '2', '3')]


def preview_blocks(S, width, st, focus, rh=None):
    """The rows and the legend as blocks: (key, height, make(box)). rh: the rows' height where it is not their own
    (the iPad's low rows, P2C-65 (d): the library's row plate with low=True)."""
    rows, own, _ = line_rows(S, width, st.get('lines') or {}); low = rh is not None and rh < own - 0.01; rh = rh or own
    out = [(('row', r['e']), rh, lambda b, r=r: line_row(S, b, r, focus=(focus == ('row', r['e'])), low=low)) for r in rows]
    ls = legend_lines(st.get('active', ELEMENTS[0])); side = w.row_side(S); air = w.row_in(S); lw = width - 2 * side

    def legend(b):
        kids = []; y = b.y + air
        for i, ln in enumerate(ls):
            h = ln.h(S, lw)
            kids.append(ln.make(S, Box(b.x + side, y, lw, h), align='left', valign='top', name=f'stage legend {i + 1}'))
            y += h
        return [w.lined_well(S, b, name='stage legend inset')] + kids       # P2-55's well: dark, a thin rim (its colours the library's PROPOSAL, K)
    out.append(('legend', sum(x.h(S, lw) for x in ls) + 2 * air, legend))
    return out


def preview_h(S, width, st):
    """The preview panel's whole height at that width: frame, head, six rows, legend."""
    ow, oh = panel_over(S)
    return oh + w.strip_h(S) + S.gap + need(S, preview_blocks(S, width - ow, st, None))


def row_floor(S, width):
    """The least height of a mutation row in view on the iPad (P2C-65 (d): as high as the count gives, never under
    52): the library's low row plate, S.row_min or what the row's words need where that is more."""
    return up(w.row_plate_h(S, width, _eighteen(S, not line_rows(S, width, {})[2]), low=True))


def rows_fit(S, room, st, focus):
    """The rows' height in a preview pinned on the page whose rows and legend do not all hold (the iPad, P2C-65
    (d)): the six rows whole in the window at rest, as high as the count gives and never under row_floor(); the
    legend after them in the panel's scroll. Returns (mk(rh) -> the blocks at that row height, the rows' height,
    the least their words ask, True where the six stand whole in view at rest)."""
    fw = list_w(S, room); own = line_rows(S, fw, {})[1]
    give = math.floor((room.h - reach(S) - (len(ELEMENTS) - 1) * S.gap) / len(ELEMENTS))
    floor = row_floor(S, fw); rh = min(own, max(give, floor))
    return (lambda h: preview_blocks(S, fw, st, focus, rh=h)), rh, floor, give >= rh


def preview(S, box, st, focus, fit=False, said=None, moved=None):
    """The mutation preview: one panel with its head between rules, the six rows and the legend's inset.
    fit=False: in a list (the phones): the panel whole, as high as preview_h() gives.
    fit=True: pinned on the page (the iPad, the computer). Where the rows and the legend hold in the panel (the
    computer, P2C-65 (e)): the rows under the head, the legend at the panel's foot, as UI76-1_m1 paints them.
    Where they do not (the iPad, (d)): the six rows whole in view, the legend after them in the panel's scroll;
    said: a list that takes the sentence where the six do not stand whole."""
    pan = w.panel(S, box, name='mutation preview panel'); inner = pan.inner
    hb, room = inner.cut_top(w.strip_h(S), S.gap)
    out = [pan, w.section_head(S, hb, K('menu.stable.preview'), form='rules')]
    blocks = preview_blocks(S, room.w, st, focus)
    if not fit: return out + [laid(S, Box(room.x, room.y, room.w, need(S, blocks)), blocks, 'mutation rows')]
    if need(S, blocks) <= room.h + 0.01:
        rows, leg = blocks[:-1], whole_h(blocks[-1:])[0]
        return out + [laid(S, room.top(need(S, rows)), rows, 'mutation rows')] + leg[2](room.bottom(leg[1]))
    room = whole(room); mk, rh0, floor, held = rows_fit(S, room, st, focus)
    lst, rh = rows_at_rest(S, room, mk, rh0, floor, 'mutation rows', [] if moved is None else moved); at = lst.at
    if not held and said is not None:
        n = len(ELEMENTS)
        said.append(f'the six mutation rows ask {n * rh + (n - 1) * S.gap + reach(S):g} pt at {rh:g} pt a row and their window is {room.h:g} pt high: '
                    f'they do not all stand whole in view at rest')
    tail(S, lst, [] if moved is None else moved, [] if said is None else said, 'mutation rows')
    if st.get('scroll') == 'preview': lst.offset = r05(max(0, lst.height() - wh(lst)))
    elif focus and focus[0] == 'row' and focus in at:
        lst.reveal(at[focus], room=S.gap); place(S, lst, at[focus], [] if moved is None else moved, [] if said is None else said, 'mutation rows')
    elif held: lst.offset = 0
    elif st.get('active') and ('row', st['active']) in at:
        k = ('row', st['active']); lst.reveal(at[k], room=S.gap); place(S, lst, at[k], [] if moved is None else moved, [] if said is None else said, 'mutation rows')
    return out + [lst]


def list_over(S):
    """What a list that scrolls keeps beside its rows in a box that has a neighbour at its left: the bar's room and
    the reach of a ring or a glow at the bar's side (the reach at the left lies in the gap: window())."""
    b = Box(S.box.x + 4 * S.pad, S.box.y + 4 * S.pad, 20 * S.pad, 20 * S.pad)
    return b.w - list_w(S, b)


# ------------------------------------------------------------------ the key legend (M25)
def key_legend(S, within):
    """The caps legend at the foot of the view, at the left, when keys or a controller were used last: the plinth's
    turns and Back (STATED SCREENS-menus.md line 509; GAME-PLAN-settings.md line 239). .rest is the room above."""
    return chrome.legend(S, [({'keys': '[', 'pad': ('LT', 'cap.trigger')}, K('menu.remap.turn_plinth_left')),
                             ({'keys': ']', 'pad': ('RT', 'cap.trigger')}, K('menu.remap.turn_plinth_right')),
                             ({'keys': 'Esc', 'pad': ('B', 'cap.round')}, K('menu.common.back'))], within)


# ------------------------------------------------------------------ the columns, and what a larger Text size keeps (P2C-65 (h))
def split_sideways(S, body):
    """(c) The sideways phone's two columns: the right one as wide as rows whose every stage name holds on one line
    ask, and no wider than the stall's column leaves. Returns (left, right)."""
    c_most = up(rows_least(S, False, body.w / 2) + panel_over(S)[0] + list_over(S))
    r_w = min(c_most, body.w - S.pad - stall_least_w(S))
    return [whole(x) for x in body.across([None, r_w], S.pad)]


def split_wide(S, body, st, right1=None):
    """(d), (e) The iPad's and the computer's two columns: the right one as wide as the preview's one-line rows ask.
    right1: the right column's width at Text size 100%. At a larger Text size where the rows no longer hold on one
    line in half the page (they then stand on two), the columns stay as they are at 100%: the left column, and
    the tiles in it, do not change (P2C-65 (h)). Returns (left, right)."""
    ow = panel_over(S)[0]; over = list_over(S)
    c_w = up(rows_least(S, True, body.w / 2 - ow) + ow)
    if right1 and not line_rows(S, c_w - ow, {})[2] and rows_least(S, False, right1 - ow - over) < right1 - ow - over - 0.01:
        c_w = right1
    else:
        room_h = body.h if S.name == 'computer' else body.h - detail_h(S, c_w, False) - S.gap
        if preview_h(S, c_w, st) > room_h + 0.01: c_w += over           # its rows scroll: the bar's room
    return [whole(x) for x in body.across([None, c_w], S.pad)]


def wide_rooms(S, within, st, right1=None):
    """(the caps legend, the left column, the right column) on the iPad and the computer, in the room under the
    header. P2C-90 (a): on the iPad, where the caps legend holds on one row in the left column, it lies under that
    column and takes its room from it alone; the right column keeps the height it has without a legend (its six
    rows whole in view, the detail plate's foot on the legend's foot). Where the legend is wider than the left
    column (a larger Text size, P2C-90 (b)) and on the computer ((c)) it takes the full row at the view's foot."""
    keys = key_legend(S, within)
    if S.name == 'ipad' and keys.b is not None:
        left, right = split_wide(S, within, st, right1)
        own = key_legend(S, left)
        if len(own) == 1: return own, own.rest, right
    left, right = split_wide(S, keys.rest, st, right1)
    return keys, left, right


def at_100(S, st, save):
    """What this shape lays at Text size 100%, read by a larger Text size so that the tiles do not change (P2C-65
    (h); they carry no word). Returns (the tile grid's width, the preview column's width on the iPad and the
    computer, else None)."""
    S1 = shapes.get(S.name)
    if S1.device != S.device: S1 = S1.using(device=S.device)
    under = chrome.header(S1, K('menu.stable.title'), coins=save['wallet']).body
    body = key_legend(S1, under).rest
    if S1.is_upright: return list_w(S1, body), None
    if S1.is_phone: return list_w(S1, split_sideways(S1, body)[1]), None
    left, right = wide_rooms(S1, under, st)[1:]
    if S1.name != 'computer': return left.w, right.w
    return left.w - S1.gap - min(side_plate_w(S1), left.w - S1.gap - tiles_floor_w(S1)), right.w


# ------------------------------------------------------------------ the screen
def build(S, m):
    st = m['state']
    if st.get('device') and st['device'] != S.device: S = S.using(device=st['device'])
    save = SAVES[st.get('save', 'a')]; sel = st.get('selected', MOUNTS.index(save['equipped'])); mount = MOUNTS[sel]
    lines = st.get('lines') or {}; locked = mount not in owned(save)
    focus = (st.get('focus') or ('tile', sel)) if S.shows_focus else None       # the choice follows the focus on the tiles
    scr = Screen(S, f'{TITLE}, {m["id"]}', ID, ref=m.get('ref'))
    scr.add(w.backdrop(S))
    head = scr.add(chrome.header(S, K('menu.stable.title'), coins=save['wallet']))
    # rule WL: the wallet, though nothing is bought here. P2C-161 (f): on the upright phone the seal stands inside the design box
    # (no lap=True, as the Store's), where P2-44, `store 2` had it lap 12 pt above the box
    ns = no_stats()

    said = []                                               # what does not hold at this Text size (P2C-65 (h)): build() says it
    moved = []                                              # what a list at rest moved by a few points (P2C-147 (j))

    tw1, right1 = (None, None) if S.text_scale == 1 else at_100(S, st, save)
    if S.is_phone:
        keys = key_legend(S, head.body); body = keys.rest
    else:
        keys, left, right = wide_rooms(S, head.body, st, right1); body = None     # P2C-90 (a): the iPad's legend under its left column
    scr.add(keys)

    def grid_w(width):
        """The tile grid's width in a room that wide: the room's; at a larger Text size no more than at 100%."""
        return width if tw1 is None else min(width, tw1)

    def tiles_block(width):
        """The nine tiles in a room that wide; a grid narrower than its room stands at the room's centre."""
        gw = grid_w(width); plan = tile_plan(S, gw); dx = r05((width - gw) / 2)
        if tw1 is not None and gw < tw1 - 0.5:
            said.append(f'the tiles do not keep their size: the grid is {gw:g} wide (a tile {plan.cell_h:g} high) where it is {tw1:g} at 100%: '
                        f'its column gives the width to the preview\'s rows')
        return ('tiles', plan.height, lambda b: lay_tiles(S, plan, Box(b.x + dx, b.y, gw, b.h), save, sel, focus))

    def ns_block(fw):
        ln = no_stats(max(2, ns.need(S, fw)))               # in a narrow column the line takes the lines it needs
        return ('no_stats', ln.h(S, fw), lambda b: promise(S, b, ln))

    def tiles_keep(col):
        """What a list in that column keeps so the nine tiles stand whole in its view at rest (P2C-65 (a))."""
        return up(tile_plan(S, grid_w(list_w(S, col))).height) + 2 * reach(S)

    def rest(lst, fw):
        """The list at its rest position: its top; where the cloth row leads the list, the tiles in view."""
        t = lst.at['tiles']; lst.offset = 0
        if t.y: lst.reveal(Box(0, t.y, fw, min(t.h, wh(lst) - 2 * S.gap)), room=S.gap)

    def aim(lst, fw):
        """The list brought to what the moment shows: its end, the preview's row in hand, or the tiles at rest."""
        rest(lst, fw); tail(S, lst, moved, said, 'one list' if S.is_upright else 'list under the stall')
        if st.get('scroll') == 'end':
            lst.offset = r05(max(0, lst.height() - wh(lst))); return
        if st.get('show') == 'preview' and 'preview' in lst.at:
            ow, oh = panel_over(S); rh = line_rows(S, fw - ow, lines)[1]; k = ELEMENTS.index(st.get('active', ELEMENTS[0]))
            top = lst.at['preview'].y; foot = top + oh / 2 + w.strip_h(S) + S.gap + (k + 1) * (rh + S.gap)
            lst.reveal(Box(0, max(top, foot - wh(lst) + 2 * S.gap), fw, min(foot - top, wh(lst) - 2 * S.gap)), room=S.gap)
            keep = row_box(lst, f'row line {st.get("active", ELEMENTS[0])}')
            if keep: place(S, lst, keep, moved, said, 'one list')

    def at_rest(lst, what):
        """Says it where the nine tiles do not stand whole in the list's view at rest."""
        t = lst.at['tiles']
        if t.y1 + reach(S) > wh(lst) + 0.01:
            said.append(f'the nine tiles ({t.h:g} pt, from {t.y:g} pt in the {what}) do not stand whole in its view of {wh(lst):g} pt at rest')

    def one_list(room, cloth, name):
        """ONE list that scrolls as a whole (P2C-65 (b), (c)): the cloth row where it gave up its pin, the tiles,
        the promise line, the preview panel whole."""
        fw = list_w(S, room)
        blocks = ([cloth_block(S, fw, st, focus)] if cloth else []) + [tiles_block(fw), ns_block(fw)]
        blocks.append(('preview', preview_h(S, fw, st), lambda b: preview(S, b, st, focus)))
        lst = gaps_at_rest(S, lambda g: flow(S, room, blocks, name, gap=g), lambda l: rest(l, fw), moved, 'one list',
                           spare=S.gap - 2)                  # P2C-183 (b), P2C-186 (b): the room under the list is one gap, and 2 pt of it stay
        rest(lst, fw)
        for t in top_cut(S, lst): said.append(f'at rest the top of the {name} cuts "{t[2]}" ({t[0]:g} of {t[1]:g} pt hidden): P2C-186 (b) does not hold')
        for t in rail_cut(S, lst): said.append(f'at rest the window of the {name} cuts "{t[2]}" through its height ({t[0]:g} of {t[1]:.1f} pt): a rail shows whole or not at all, and that does not hold')
        at_rest(lst, name); aim(lst, fw)
        return lst

    if S.is_upright:
        # (b) Pinned (`stable 3`): header, stall with its name plate, cloth row; at the foot the foot bar. Between
        # them ONE list that scrolls: the tiles five and four, the promise line, the preview panel whole.
        bh = detail_h(S, body.w, True)
        foot, room = body.cut_bottom(bh + (S.dock_pad if body.y1 >= S.page.y1 - 0.01 else 0), S.gap)
        stall_box, cloth_box, room, cloth = pinned(S, room, st, focus, tiles_keep(room))
        scr.add(stall(S, stall_box, mount, lines, locked, said))
        if cloth_box: scr.add(cloth[2](cloth_box))
        else: said.append('the cloth row gave up its pin and leads the list: the stall at its least height, the cloth row and the nine tiles do not hold together')
        scr.add(one_list(room, cloth_box is None, 'mounts and mutation preview'))
        scr.add(detail(S, foot.top(bh), mount, save, True))
    elif S.is_phone:
        # (c) Sideways: two columns at every Text size. Left: the stall over the cloth row. Right: ONE list (tiles,
        # promise line, preview panel with its rows on two lines) over the detail plate. The right column is as wide
        # as rows whose every stage name holds on one line ask, and no wider than the stall's column leaves.
        left, right = split_sideways(S, body)
        cloth = cloth_block(S, left.w, st, focus)
        cloth_box, stall_box = left.cut_bottom(cloth[1], S.gap)
        if stall_box.h < stall_min_h(S, left.w) - 0.01:
            said.append(f'the stall needs {stall_min_h(S, left.w):g} pt and has {stall_box.h:g} over the cloth row')
        plate_box, room = right.cut_bottom(detail_h(S, right.w, False), S.gap)
        scr.add(stall(S, stall_box, mount, lines, locked, said), cloth[2](cloth_box))
        scr.add(one_list(room, False, 'mounts and mutation preview'))
        scr.add(detail(S, plate_box, mount, save, False))
    else:
        # (d) iPad and (e) computer. Left column: the stall, the cloth row, the tiles (on the computer with the detail
        # plate at their right), the promise line. Right column: the preview, as wide as its one-line rows ask; on the
        # iPad over the detail plate, on the computer as high as the column.
        beside = S.name == 'computer'
        if beside: prev_box = right
        else:
            plate_box, prev_box = right.cut_bottom(detail_h(S, right.w, False), S.gap)
            scr.add(detail(S, plate_box, mount, save, False))
        scr.add(preview(S, prev_box, st, focus, fit=True, said=said, moved=moved))

        def mid_block(width, most=None):
            """The tiles in that width; on the computer with the detail plate at their right, as high as the tiles
            or more (P2C-65 (e)). At 100% the plate is as wide as the longest lock line asks on one line. At a
            larger Text size the tiles keep their size ((h)) and the plate takes what they leave: its lock lines
            stand on the lines they need. most: in a list, the height the plate may not pass (it stands whole in
            the list's view); there, and where the plate would fall under its least width, the tiles give width
            down to their floor. Returns (the block, what does not hold)."""
            if not beside: return tiles_block(width), []
            notes = []
            avail = width - S.gap; full = side_plate_w(S); cap = min(full, avail - tiles_floor_w(S))

            def too(pw):
                try: return most is not None and detail_h(S, pw, False, over=True) > most + 0.01
                except LayoutError: return True

            if tw1 is None: p_w = cap
            else:
                p_w = min(cap, max(side_plate_least(S), avail - tw1))
                while too(p_w) and p_w < cap - 0.01: p_w = min(cap, p_w + S.pad_s / 2)
            gw = grid_w(avail - p_w); plan = tile_plan(S, gw)
            h = max(up(plan.height), detail_h(S, p_w, False, over=True))
            if p_w < full - 0.01:
                notes.append(f'the detail plate at the tiles\' right is {p_w:g} wide (the longest lock line asks {full:g} on one line): '
                            f'its lock lines take the lines they need, and it is {h:g} high beside tiles of {plan.height:g}')
            elif h > up(plan.height) + 0.01:
                notes.append(f'the detail plate at the tiles\' right is {h:g} high for the padlock over its lock lines; the tiles are {plan.height:g} high')
            if tw1 is not None and gw < tw1 - 0.5:
                notes.append(f'the tiles do not keep their size: the grid is {gw:g} wide (a tile {plan.cell_h:g} high) where it is {tw1:g} at 100%; '
                             f'the detail plate at its right needs {p_w:g} to stand whole in the list\'s view')
            drop = math.floor((h - up(plan.height)) / 2)             # a plate higher than the tiles: the tiles at its mid height
            return ('tiles', h, lambda b: lay_tiles(S, plan, Box(b.x, b.y + drop, gw, plan.height), save, sel, focus)
                    + detail(S, b.right(p_w), mount, save, False, over=True)), notes

        # P2C-85 (b) The computer at a larger Text size, where the plate at the tiles' right no longer holds a lock
        # line on one line beside tiles of their 100% size: the foot of the left column takes the iPad's painted form
        # (UI76-2_m1). The nine tiles in one row at the column's width; under them the detail plate at the column's
        # width (the padlock at the lines' left, each lock line on one line; or EQUIP, centred (P2C-183 (g)); or the
        # Equipped pill); then the promise line. The stall takes the height that is left.
        lying = beside and tw1 is not None and left.w - S.gap - tw1 < side_plate_w(S) - 0.01

        def lying_blocks(width):
            plan = tile_plan(S, width, cols=len(MOUNTS))
            if lock_plan(S, width - 2 * w.row_side(S))[1] != 'beside':
                said.append(f'the lock lines do not each hold on one line beside the padlock on a detail plate {width:g} wide')
            return [('tiles', plan.height, lambda b: lay_tiles(S, plan, b, save, sel, focus)),
                    ('detail', detail_h(S, width, False), lambda b: detail(S, b, mount, save, False))]

        if lying: mid, notes = None, []
        else: mid, notes = mid_block(left.w)
        under = [cloth_block(S, left.w, st, focus)] + (lying_blocks(left.w) if lying else [mid]) + [ns_block(left.w)]
        if left.h - need(S, under) - S.gap >= stall_min_h(S, left.w) - 0.01:
            stall_box, rest = left.cut_top(left.h - need(S, under) - S.gap, S.gap)       # the stall takes what the rest frees
            scr.add(stall(S, stall_box, mount, lines, locked, said), laid(S, rest, under, 'under the stall')); said += notes
        else:
            # (h) A larger Text size: the stall gives height to its least, pinned with the cloth row; then the tiles
            # (with the computer's detail plate) and the promise line stand in a list under them. The list keeps the
            # tiles and the plate whole in its view: the plate is counted in the highest view the column can give.
            fw = list_w(S, left)
            view = left.h - stall_min_h(S, left.w) - under[0][1] - 2 * S.gap
            if lying: mids = lying_blocks(fw)
            else:
                mid, notes = mid_block(fw, most=view - 2 * reach(S)); said += notes; mids = [mid]
            stall_box, cloth_box, room, cloth = pinned(S, left, st, focus, up(need(S, mids)) + 2 * reach(S))
            lst = flow(S, room, ([cloth_block(S, fw, st, focus)] if cloth_box is None else []) + mids + [ns_block(fw)], 'mounts')
            settle(S, lst, lambda: rest(lst, fw), moved, 'list under the stall'); at_rest(lst, 'list under the stall'); aim(lst, fw)
            scr.add(stall(S, stall_box, mount, lines, locked, said))
            if cloth_box: scr.add(cloth[2](cloth_box))
            else: said.append('the cloth row gave up its pin and leads the list under the stall')
            scr.add(lst)
            said.append('the stall gives height and the promise line scrolls under the tiles')

    if not S.is_phone and S.name == 'computer' and S.text_scale > 1 and lying:
        scr.propose('P2C-85 (b): at this Text size the nine tiles stand in one row at the left column\'s width and the detail plate lies '
                    'under them at that width, as UI76-2_m1 paints the iPad: the plate at the tiles\' right would break each lock line.')
    where = 'at this Text size (P2C-65 (h))' if S.text_scale > 1 else 'at 100% (P2C-65)'
    for x in dict.fromkeys(said): scr.propose('Does not hold ' + where + ': ' + x + '.')
    for x in dict.fromkeys(moved): scr.propose('P2C-147 (j), P2C-161 (d): ' + x + '.')
    if laps(S):
        scr.propose('P2C-85 (a): the mount\'s box runs the stall\'s whole height, its left edge at the name plate\'s right end less a quarter '
                    'of the box\'s width, so the plate lies over the box\'s upper left corner (the library\'s w.turning(plate=)).')
    scr.propose('P2C-65 (f): the mount stands on the stall\'s floor with no plinth, between the library\'s turn arrows at the stall\'s two '
                'lower corners, its feet level with the arrows\' foot. The arrows and the name plate stand a short pad (S.pad_s) in '
                'from the stall\'s frame. The floor is the backdrop\'s (K).')
    scr.propose('P2C-161 (b), P2C-170 (b) (2): the stall\'s backdrop and the stage layers are the library\'s placeholders, which it marks '
                '`bleed` (art that fills its room to the edge); each lies inside the stall, inside the design box, and goes with the '
                'page\'s one block.')
    scr.propose('P2C-65 (a2): each tile shows the whole mount picture until the nine mount heads land (KIT-REDRAW-ORDER.md line 337).')
    scr.propose('A mutation row is the one control (`stable 4`): a tap steps off, 1, 2, 3, off. A row that is off shows its stage 1 '
                'name; a row that is on shows its stage\'s name, the chosen frame and its gems lit. The legend\'s first line follows the '
                'row tapped last and reads the Fire line on entry.')
    scr.propose('The mount keeps one size and place in the stall whatever is switched on: a stage painting is laid so that its Destrier '
                'lies on the plain one, and its flame or light is cut at the stall\'s frame. Layers owed to the painters: one with a clear '
                'background for each of the eighteen stages, in the plain mount picture\'s framing, so that lines stack and fit all nine mounts.')
    scr.propose('The name plate and the detail place keep one size for all nine mounts (the widest name, the tallest lock lines). '
                'Why: nothing moves when another mount is tapped.')
    scr.propose('With keys or a controller the choice follows the focus along the mount tiles: the stall and the detail place show the '
                'tile in focus. Why: one press less, and line 545 keeps the focus on the mount whose lock lines are shown.')
    return scr.layout()
