"""Pause (Screen 12 of SCREENS-run.md): the run stops; the player reads the build or the stats and picks
RESUME, SETTINGS, RESTART or LEAVE. It lies over the run's HUD.
Rulings: RULINGS-6 R29 (Hits taken is a dash), R30 (Build and Stats scroll only where the rows miss), R31 (no
notice after a return), M25 (caps when a keyboard or a controller was used last), LEAD-RULINGS LR150 (the focus
opens on the active tab, not on RESUME). RULINGS-G2 G2R-13 Part 1 with its corrections and G2R-13a (the one head
part, table 7's roles, table 13's buttons) and Part 2: `pause 1` to `pause 5` of part2/prompts.md, SHARED S7 and
N5, P2-4 (a Stats row is the fact row), P2-24 (RESTART beside LEAVE), P2-60 (the partner line's blanks).
P2C-59 over P2C-52 (a): the Build row is three lines, a weapon's figure at the right end of the marks' line in
the room of seven digits, `Damage dealt` once over the list; the tile as high as the three lines. P2C-52: (b) under Pause the HUD draws no piece the frame or the seal would cut; (c) the computer's Stats whole.
Count:  python3 make.py pause --text-scale all --no-render
Run:    bash <slot.sh> python3 make.py pause --text-scale all
"""
import math

from dk import art, chrome, tiles, widgets as w
from dk.box import Box, r05
from dk.chrome import Screen
from dk.el import K, N, F, num, el, group
from dk import shapes, strings, hud
from dk.shapes import LIST_PITCH, PAUSE_LEFT

ID = 'UI61'
TITLE = 'Pause'
SHEETS = ['UI61', 'UI66', 'UI26', 'UI31']     # Round 6 UI61 (Build, Stats), UI66 (focus); Round 5 UI26 m1, UI31 m3

DASH = '\u2014'                                # a value no trace gives yet (R29, LR102)
NOT_MODELLED = 'Layout fixture: values not modelled'      # LR102: the label stands on the tile, not on the screen

# Recipe partners: GAME-PLAN-systems.md section 4 (the weapons table, column Relic; the relics table, column Evolves).
RELIC_OF = {'greatsword': 'relic_whetstone', 'knight_lance': 'relic_gilded_spurs', 'spiked_flail': 'relic_whetstone',
            'longbow': 'relic_fletching', 'storm_falcons': 'relic_quiver', 'saints_ray': 'relic_scholars_crown'}
EVOLVES = {'relic_whetstone': ['greatsword', 'spiked_flail'], 'relic_gilded_spurs': ['knight_lance'],
           'relic_fletching': ['longbow', 'rune_stones'], 'relic_quiver': ['cinder_hatchets', 'storm_falcons'],
           'relic_scholars_crown': ['saints_ray'], 'relic_gamblers_bones': ['blight_curse']}

# The Stats tab's rows, in the plan's order (SCREENS-run.md Screen 12, Stats tab). No icons (`pause 5`, P2-4).
STAT_ROWS = ['run.pause.stat_health', 'run.pause.stat_armour', 'run.pause.stat_speed', 'run.pause.stat_might',
             'run.pause.stat_area', 'run.pause.stat_attack_rate', 'run.pause.stat_crit', 'run.pause.stat_chest_luck',
             'run.pause.stat_pickup', 'run.pause.stat_reroll_left', 'run.pause.stat_banish_left',
             'run.pause.stat_hold_left', 'run.pause.stat_redraw_left', 'run.pause.stat_revive_left']

# The panel's width on the iPad and the computer is the library's named value S.pause_w (SHARED S7, `pause 4`).
# Its height on both is what its list asks (the fourteen Stats rows whole), never past the page (P2C-30, which
# takes the place of S7's 820 px on the computer).
# The left column's share of the room inside the panel is the library's shapes.PAUSE_LEFT (two fifths, S7).
TAB_KEYS = ['run.pause.tab_build', 'run.pause.tab_stats']


def _value(v):
    return K('run.pause.stat_value', stat_value=v)


def moments():
    # Sample A (seed 20015, Land 1 level 1) at 07:42: gold 624, kills 2,504 (SCREENS-run.md Screen 12; BALANCE.md
    # section 10). The build is the Round 6 proof's: Greatsword 3, Knight's Lance 5, Gilded Spurs 2, Whetstone 1.
    a = {'tab': 0, 'clock': '07:42', 'gold': 624, 'kills': 2504, 'focus': 'tab', 'hud': {'paused': True},
         'weapons': [('greatsword', 3), ('knight_lance', 5)],
         'relics': [('relic_gilded_spurs', 2), ('relic_whetstone', 1)]}
    # The Stats proof's values, in row order (SCREENS-run.md Screen 12, Round 6 proof: illustrative, LR102).
    a['stats'] = [K('run.hud.health', hp=79, max_hp=100), _value('0 HP'), _value('4.20 L/s'), _value('1.08\u00d7'),
                  _value('1.00\u00d7'), _value('1.00\u00d7'), _value('5%'), _value('0 percentage points'),
                  _value('1.50 L'), _value(1), _value(1), _value(1), _value(0), _value(0)]
    # The fullest build a run can hold, 6 + 6, to prove the list under the thumb. The ranks are not from a trace.
    full = dict(a, scroll=2.5,
                weapons=[('greatsword', 3), ('knight_lance', 5), ('spiked_flail', 2), ('longbow', 4),
                         ('storm_falcons', 1), ('saints_ray', 2)],
                relics=[('relic_gilded_spurs', 2), ('relic_whetstone', 1), ('relic_fletching', 3), ('relic_quiver', 1),
                        ('relic_scholars_crown', 2), ('relic_gamblers_bones', 1)])
    # P2C-166 (e): one existing moment's save holds one evolved weapon, so the form of (b) and (c) is seen composed.
    # Sunderlance is Knight's Lance evolved with Gilded Spurs (GAME-PLAN-exact-rules.md J4); its rank is None, as in
    # the HUD's save (dk/HUD-STATE.md). The HUD's save holds the same weapons; the Pause hides the slot rows (build()).
    evolved = [('greatsword', 3), ('evolved_sunderlance', None)]
    final = dict(weapons=evolved, hud={'paused': True, 'weapons': evolved, 'ready': []})
    hits = f'Hits taken and Damage dealt show a dash: no trace gives them yet (R29). {NOT_MODELLED}.'
    return [
        {'id': 'pause_build', 'entry': 'Pause box, Escape, P or Menu during a run', 'state': a,
         'note': f'Build tab selected: two weapons and two relics held, sample A at 07:42. {hits}'},
        {'id': 'pause_stats', 'entry': 'Pause, the STATS tab', 'state': dict(a, tab=1),
         'note': f'Stats tab selected: the fourteen rows from one snapshot; the header and the four actions stay '
                 f'where they were. The Stats values are illustrative (Screen 12, Round 6 proof). {hits}'},
        {'id': 'pause_focus_tab', 'entry': 'Pause opened with a controller', 'state': dict(a, device='pad'),
         'note': f'A controller was used last: the focus outline opens on the active BUILD tab, not on RESUME '
                 f'(LR150); LB and RB stand by the tabs. {hits}'},
        {'id': 'pause_upright_scrolled', 'entry': 'Pause, the build list dragged up', 'state': full,
         'shapes': ['upright_phone'],
         'note': f'Upright phone, six weapons and six relics, the list scrolled: title, numbers and tabs stay, the '
                 f'four actions stay at the foot. The ranks of this build are illustrative. {hits}'},
        {'id': 'pause_key_caps', 'entry': 'Pause opened with a keyboard', 'state': dict(a, device='keys', **final),
         'note': f'A keyboard was used last (M25): Q and E by the tabs, the legend at the panel\'s foot. The second '
                 f'weapon is a final form, Sunderlance in the place of Knight\'s Lance (P2C-166 (a), P2C-179 (e)): its name, '
                 f'then `Evolved` where `Rank N` stands, no marks, no third line; its picture in the gold-rim slot '
                 f'(P2C-179 (a)). Illustrative: no sample holds a final form (LR102). {hits}'},
        # The lead's word of Dec 1, 9:12 PM MT, point 4 (a PROPOSAL of Project Planner): at Text size 150% on the phones
        # the first row takes the window whole, so the final form's row is in no picture of `pause_key_caps`; this
        # moment (a PROPOSAL of mine) is that one scrolled by one row. It states its own Text size and its two shapes.
        {'id': 'pause_final_scrolled', 'entry': 'Pause opened with a keyboard, the build list dragged up by one row',
         'state': dict(a, device='keys', scroll=1, **final), 'shapes': ['upright_phone', 'sideways_phone'], 'text_scale': 1.5,
         'note': f'Text size 150% on the two phones, where the first row takes the list\'s window whole: the list '
                 f'scrolled by one row, so the final form\'s row is seen: Sunderlance, `Evolved` where `Rank N` stands, '
                 f'no marks, no third line, its picture in the gold-rim slot (P2C-166 (a), P2C-179 (a), (e)). '
                 f'Illustrative: no sample holds a final form (LR102). {hits}'},
    ]


# ------------------------------------------------------------------ parts only Pause uses
def _is_weapon(item): return item in strings.names.of('weapon')


def _final_word(item):
    # P2C-179 (e), (f): a final form's row reads `Evolved` or `Fused` where `Rank N` stands on a ranked row. An evolved
    # form's id opens `evolved_` (the catalogue's ids); every other final form is a fusion.
    return K('run.pause.item_evolved') if item.startswith('evolved_') else K('run.pause.item_fused')


def _partner(item, rank=0):
    # P2-60: a relic evolves a base weapon; the two keys take {base_weapon}, {base_weapon_a}, {base_weapon_b}.
    if item in RELIC_OF: return K('run.card.partner_evolve', relic=N(RELIC_OF[item]))
    ws = EVOLVES[item]
    if len(ws) == 1: return K('run.card.partner_evolves_one', base_weapon=N(ws[0]))
    return K('run.card.partner_evolves_two', base_weapon_a=N(ws[0]), base_weapon_b=N(ws[1]))


_STUD_FOOT = 13.6           # pt: how far the corner stud of `panel.frame` reaches down from the frame's top. SEEN by me on the kit's piece (Dec 1, 7:44 PM MT): the stud ends about 58 px down on a corner block of 124 px laid at 29 pt (`slice_pt`)
_GAP = {}                   # iPad and computer: the gap between the HUD's foot and the panel's top at Text size 100% (P2C-188 (c) (2))
_STEP = {}                  # the sideways phone: the step the actions' words are drawn at at Text size 100%, by moment
FIGURE = num(9999999)       # the figure's bound, seven digits (P2C-59; STATED BALANCE.md line 849): the room a figure is laid for


def _row_lines(S, tight=False):
    """The lines of a Build row: name, rank, partner, label, the figure as drawn (a dash: not modelled), the figure
    at its bound; the marks' width; one line of each role. tight: the damage's label and figure at the list's pitch
    (_build_plan)."""
    nm = lambda item: w.L(N(item), 'name', lines=2)
    rk = lambda rank: w.L(K('run.pause.item_rank', rank=rank), 'small')
    dl = w.L(K('run.pause.stat_damage'), 'fine', tone='dim', lines=2, pitch=LIST_PITCH if tight else None)
    dv = w.L(F(DASH, 'damage dealt: not modelled'), 'value', tone='gold', pitch=LIST_PITCH if tight else None)
    d7 = w.L(F(FIGURE, 'the widest figure a weapon can show (P2C-59)'), 'value', tone='gold')
    one = lambda x: S.line_h(x.role, 1, x.pitch or 1.2)
    return nm, rk, dl, dv, d7, w.pips_w(S, 5, row=True), one


def _tile_w(pic):
    """The width of the Build row's picture tile: `well.art` at its own shape (564 by 540), as high as the three
    lines (P2C-52 (a); P2C-143 (c), item 54: the tile is `well.art`, not the `slot`)."""
    return tiles.tile_w(pic)


def _row_base(S, width):
    """(tile, words, end) of a Build row in a list that wide inside. tile: as high as the three lines (P2C-52 (a)).
    words: the room beside the tile and its hairline. end: True where the marks, `Rank N` and a figure of seven
    digits stand on one line (P2C-59): the three-line form; else the cure, the damage on a line of its own."""
    nm, rk, dl, dv, d7, pw, one = _row_lines(S)
    rank_l = max(S.pip_row, one(rk(5)), one(dv))
    pic = r05(one(nm('greatsword')) + rank_l + one(rk(5)))  # name, marks, partner: the partner is `small` like `Rank N`
    base = width - 2 * w.row_side(S) - (_tile_w(pic) + 2 * S.pad_s)
    return pic, base, pw + S.pad_s + rk(5).width(S) + S.pad + d7.width(S) <= base


def _two_lines(S, width):
    """How many of the catalogue's weapon names (base, evolved and fused: P2C-59) take two lines in a row of a
    list that wide inside."""
    base = _row_base(S, width)[1]
    return sum(w.L(N(i), 'name', lines=2).need(S, base) > 1 for i in strings.names.of('weapon'))


def _build_plan(S, width, item, rank, form_w=None, tight=False):
    """One row of the Build tab (`pause 3` as P2C-59 amends it): what it holds and the height it needs at this
    width. The picture in a tile as high as the three lines; a hairline; then three lines, as painted: the name
    in `name` across the whole width; the row's marks (five places) and `Rank N` in `small`, and at that line's
    right end a weapon's damage so far in `value`, gold, set right, in the room of seven digits; the recipe
    partner in `small` across the whole width. The label `Damage dealt` is not in the row: it stands once, over
    the list, as the head of the figures' column (build()). A relic's row has no figure. A name or a partner that
    does not hold on one line takes two and that row alone grows (the text rule); the tile stays, centred.
    The cure (.under; by the measure every shape at Text size 125% and 150%): where the marks, `Rank N` and a
    figure of seven digits do not stand on one line, each weapon's damage goes on a line of its own under the
    partner, the label at the left and the figure at the row's right end, set right; where the label does not
    stand beside the figure on one line it takes two (the text rule), and where a word of it does not stand
    there it takes the line above the figure. Where `Rank N` does not stand beside the marks it goes under them.
    A final form (rank None: P2C-166 (a)) shows its name, then `Evolved` or `Fused` where `Rank N` stands, from the
    row's left text edge, no marks and no third line (P2C-179 (e)); its figure stands where a ranked weapon's
    does. Its picture stands in the kit's gold-rim slot, `slot.hud.final`, by the library's hook (P2C-179 (a), (g),
    P2C-190 (h); the twenty-second stamp, kit load 3): a square as high as the tile, centred in the tile's place.
    The form is one on a shape and Text size (section C); form_w: the list's inner width it is decided at (the
    width with the scroll bar's room kept, so that it does not turn with the bar).
    tight (the lead's word of Dec 1, 9:12 PM MT, point 4; a PROPOSAL of Project Planner): in a list whose window is
    lower than one of its rows, the rows give the air between their parts and no word or cap is set smaller: in
    the cure the marks' line is as high as the marks and `Rank N` ask (the figure is not on it), and the damage's
    label and its figure stand at the list's pitch (LIST_PITCH, 1.1 times the size: G2R-13 point 10)."""
    final = rank is None                                    # P2C-166 (a), (c): no ranks, so no marks and no `Rank N`
    weapon = _is_weapon(item)
    nmf, rkf, dl, dv, d7, pw, one = _row_lines(S, tight)
    nm, rk = nmf(item), rkf(5 if final else rank)           # a final form's line is measured as a ranked row's: the form is one
    # P2C-179 (e): a final form has no third line; its second line is the word `Evolved` or `Fused`
    pt = None if final else w.L(_partner(item, rank), 'small', tone='dim', lines=3)
    fw = w.L(_final_word(item), 'small') if final else None
    edge = w.row_in(S)                                      # the row plate's band and its inner line stay clear
    pic, base, _ = _row_base(S, width)
    under = not _row_base(S, width if form_w is None else form_w)[2]
    vw = d7.width(S)
    def holds(x, r): return x.word_fits(S, r) and x.need(S, r) <= x.cap(S)
    if base < pw or not (holds(nm, base) and (pt is None or holds(pt, base))) or (not under and pw + S.pad_s + rk.width(S) + S.pad + vw > base):
        raise w.LayoutError(f'Pause build row: {width:g} pt is too narrow for "{nm.w.text}"')
    rank_side = pw + S.pad_s + rk.width(S) <= base
    rank_h = max(S.pip_row, one(rk), 0 if (tight and under) else one(dv)) if rank_side else S.pip_row + S.pad_s / 2 + one(rk)
    # A final form: the marks' line stays where the figure stands at its right end (the figures keep one column);
    # in the cure, where the figure has a line of its own, the row has no marks' line (the tile keeps its height).
    if final: rank_h = one(fw) if under else max(S.pip_row, one(fw), one(dv))
    name_h = nm.h(S, base)
    l_room = base - vw - S.pad_s                            # the label's room beside the figure, under the partner
    beside = holds(dl, l_room)
    dmg_h = 0
    if under and weapon:
        if vw > base: raise w.LayoutError(f'Pause build row: {width:g} pt is too narrow for the figure {FIGURE}')
        dmg_h = max(dl.h(S, l_room), one(dv)) if beside else dl.h(S, base) + one(dv)
    words_h = name_h + rank_h + (pt.h(S, base) if pt else 0) + dmg_h
    return dict(nm=nm, pt=pt, rk=rk, fw=fw, dl=dl, dv=dv, pw=pw, vw=vw, l_room=l_room, beside=beside, base=base, dmg_h=dmg_h,
                under=under, pic=pic, rank_side=rank_side, rank_h=rank_h, name_h=name_h, words_h=words_h, rank=rank,
                item=item, weapon=weapon, final=final, two=nm.need(S, base) > 1, h=r05(2 * edge + max(pic, words_h) + 0.249))


def _build_row(S, box, p):
    """Read only (`pause 3`, P2C-59): the picture, a hairline, the name over the rank over the recipe partner; a
    weapon's damage so far at the right end of the marks' line, or (the cure) on a line of its own at the foot."""
    title = p['nm'].w.text
    inner = box.inset(w.row_side(S), w.row_in(S))
    a, inner = inner.cut_left(_tile_w(p['pic']), 2 * S.pad_s)
    if p['final']:                                          # P2C-179 (a), P2C-190 (h): the gold-rim slot of a final form
        pic = w.slot(S, a.centre(p['pic'], p['pic']), art.path(p['item']), hud=True, final=True, name=f'slot {title}')
    else: pic = w.tile(S, a.centre(_tile_w(p['pic']), p['pic']), art.path(p['item']), tapped=False, label=title)
    kids = [pic,
            w.rule(S, Box(a.x1 + S.pad_s - 1, inner.y, 2, inner.h), across=False, name=f'{title} hairline')]
    block = inner.centre(h=p['words_h']); y = block.y
    kids.append(p['nm'].make(S, Box(block.x, y, block.w, p['name_h']), name=f'{title} name')); y += p['name_h']
    r = Box(block.x, y, block.w, p['rank_h']); y += p['rank_h']
    if p['final']:                                          # P2C-179 (e): the word from the row's left text edge, no marks
        kids.append(p['fw'].make(S, Box(r.x, r.y, min(p['fw'].width(S), r.w), r.h), name=f'{title} final form'))
    elif p['rank_side']:
        kids.append(w.pips(S, r.left(p['pw']), p['rank'], 5, row=True, name=f'{title} rank marks'))
        kids.append(p['rk'].make(S, Box(r.x + p['pw'] + S.pad_s, r.y, p['rk'].width(S), r.h), name=f'{title} rank'))
    else:
        kids.append(w.pips(S, r.top(S.pip_row).left(p['pw']), p['rank'], 5, row=True, name=f'{title} rank marks'))
        kids.append(p['rk'].make(S, r.bottom(r.h - S.pip_row - S.pad_s / 2), name=f'{title} rank'))
    if p['weapon'] and not p['under']:                      # the figure on the marks' line, set right
        kids.append(p['dv'].make(S, Box(r.x1 - p['vw'], r.y, p['vw'], r.h), align='right', name=f'{title} damage dealt'))
    if p['pt']:
        ph = p['pt'].h(S, block.w)
        kids.append(p['pt'].make(S, Box(block.x, y, block.w, ph), valign='top', name=f'{title} partner')); y += ph
    if p['under'] and p['weapon']:                          # the cure: the label at the left, the figure at the row's right end
        d = Box(block.x, y, block.w, p['dmg_h'])
        if p['beside']:
            kids.append(p['dl'].make(S, d.left(p['l_room']), name=f'{title} damage dealt label'))
            kids.append(p['dv'].make(S, d.right(p['vw']), align='right', name=f'{title} damage dealt'))
        else:
            lh = p['dl'].h(S, d.w)
            kids.append(p['dl'].make(S, d.top(lh), name=f'{title} damage dealt label'))
            kids.append(p['dv'].make(S, Box(d.x1 - p['vw'], d.y + lh, p['vw'], d.h - lh), align='right', name=f'{title} damage dealt'))
    return el(box, f'row {title}', role='read', part='plate.row', children=kids)


def _rest_slack(box, spans):
    """P2C-161 (d), which completes P2C-147 (j): at the list's rest position the row cut by the window's foot shows
    a third of its height or more, or nothing of it, and there is never a bare band under the last whole row.
    spans: (top, height) of each row at rest, from the window's top. -> None where the list does not scroll or its
    cut row shows a third or more (it stays, the cue that the list goes on: M55); else (n, slack): the rows whole
    in the window and the height under the last of them, which the rows take (build())."""
    if not spans or spans[-1][0] + spans[-1][1] <= box.h + w.TOL: return None
    n = sum(1 for t, h in spans if t + h <= box.h + w.TOL)
    if not n: return None
    if n < len(spans) and box.h - spans[n][0] >= spans[n][1] / 3 - w.TOL: return None
    slack = box.h - (spans[n - 1][0] + spans[n - 1][1])
    return (n, slack) if slack > w.TOL else None


def _foot(rows_box, base, third):
    """The order of the two rules at a list's foot (the lead's PROPOSAL for P2C-193, ruled Dec 1, 10:57 PM MT;
    dk/README.md, stamp 23): the sliver first, then the third. (1) The window fixes its foot (lst.settle(): the
    library's rule, nothing of it is done here). (2) P2C-161 (d) is kept in the room that remains (_rest_slack on
    the settled window; third() grows the rows). (3) The window is asked once more; where its foot rises again
    the count runs once more in the lower room, two turns at most. (4) Where both still do not hold the sliver
    rule governs and the list's note says so.
    The label rule (stamp 24, B; the lead's word of Dec 2, 5:07 AM MT, a PROPOSAL of Project Planner: `where a
    label's rise leaves the same whole rows in view, the rows share the whole room and nothing is given up, so the
    window keeps its room and its foot cuts between two rows; the window that stands carries LABEL ROSE from the
    trial (lst.label_rise) beside your own note. A sliver's rise under one line stays as it is`): where the trial
    window's foot rose by the label rule, P2C-161 (d) then acts, and the same whole rows are in view in the room as
    in the settled window, the rows grow in the whole room; where that window's foot would rise again, the order
    above stands.
    base(room) -> (the list as its words ask, its rows' spans); third(room, cut) -> the list with the rows grown.
    -> (the list, the words for its note or None)."""
    lst, spans = base(rows_box); room = lst.settle(); rose = lst.rise
    lab = tuple(getattr(lst, 'label_rise', (0, 0)))
    for turn in (1, 2):
        cut = _rest_slack(room, spans)
        if not cut:
            return lst, None
        if turn == 1 and lab[0]:
            n = sum(1 for t, h in spans if t + h <= rows_box.h + w.TOL)
            if n == cut[0]:
                l2 = third(rows_box, (n, rows_box.h - (spans[n - 1][0] + spans[n - 1][1]))); l2.settle()
                if not l2.rise:
                    return l2, (f'{w.LABEL_ROSE} {lab[0]:g} BY {lab[1]}: read at the trial window in the whole room ({rows_box.h:g}), where the foot would part one label '
                                f'between its lines and stand {rose:g} higher; the same {n} whole rows are in view either way, so they share the whole room (P2C-161 (d): '
                                f'the whole rows grow), nothing is given up and the foot stands at {l2.b.h:g}, between two rows (the lead, Dec 2, 5:07 AM MT)')
        lst = third(room, cut); low = lst.settle()
        if not lst.rise:
            return lst, (f'the sliver rule first (w.Scroll): in its room of {rows_box.h:g} the window\'s foot would stand {rose:g} higher; then P2C-161 (d) '
                         f'in the room that remains ({room.h:g}): the whole rows grow and the foot stands at {lst.b.h:g}') if rose else None
        rose += lst.rise
        if turn == 2: break
        lst, spans = base(low); room = lst.settle(); rose += lst.rise
    return lst, ('NOT BOTH (P2C-193 (ab) (4)): P2C-161 (d) does not hold here: after two turns the window\'s foot still rises by the sliver rule (w.Scroll), which governs '
                 '(the lead, Dec 1, 10:57 PM MT); the row cut at the foot may show less than a third')


def _half_down(x): return math.floor(x * 2 + 1e-6) / 2


def _list_holds(S, width, end):
    """True where the list's column stands that wide: the two tabs with a tab key at each end (M25), and a Build
    row of every thing a run can hold, every weapon name of the catalogue, with the scroll bar's room kept.
    end=True: in the three-line form, the figure at the right end of the marks' line (P2C-59); else at all (the
    cure, the damage on a line of its own)."""
    try:
        caps = max(_cap_w(S, *c[k]) for c in (_caps(S, 'pad'), _caps(S, 'keys')) for k in ('prev', 'next'))
        w.tabs_h(S, TAB_KEYS, width - 2 * (caps + S.pad_s))
        inside = width - 2 * S.scroll_w
        plans = [_build_plan(S, inside, item, 5) for item in list(RELIC_OF) + list(EVOLVES)]
        base = plans[0]['base']
        if not all(x.word_fits(S, base) and x.need(S, base) <= x.cap(S)
                   for x in (w.L(N(i), 'name', lines=2) for i in strings.names.of('weapon'))): return False
    except w.LayoutError: return False
    return not any(p['under'] for p in plans) if end else True


def _facts(st): return [(K(k), v) for k, v in zip(STAT_ROWS, st['stats'])]


def _facts_h(S, width, st):
    """The Stats tab's fourteen rows: the library's fact rows (P2-4, `pause 5`): the label in `body` Bold, the value
    in `value` Bold, gold, at the row's right end, no icon, a hair line between; single lines at the list's pitch."""
    return w.fact_rows_h(S, width, _facts(st), lined=True, pitch=LIST_PITCH)


def _cap_w(S, glyph, kind):
    return math.ceil(w.cap(S, Box(0, 0, S.box.w, S.cap_h), glyph, kind=kind).b.w)


def _legend_rows(S, caps, width):
    """The legend's items as rows: side by side where they fit the width, else one under the other."""
    items = [(caps['resume'][0], K('run.pause.resume'), caps['resume'][1]),
             (caps['confirm'][0], K('menu.common.confirm'), caps['confirm'][1])]
    if w.legend(S, Box(0, 0, 10 * S.box.w, S.grown(S.cap_h, 'fine')), items).b.w <= width: return [items]
    return [[it] for it in items]


def _legend_h(S, rows):
    return len(rows) * S.grown(S.cap_h, 'fine') + max(0, len(rows) - 1) * S.pad_s / 2


def _caps(S, device=None):
    """The caps of the device last used (GAME-PLAN-settings.md, the Pause row of the controls table)."""
    if (device or S.device) == 'pad':
        return dict(prev=('LB', 'cap.bumper'), next=('RB', 'cap.bumper'), resume=('B', 'cap.round'), confirm=('A', 'cap.round'))
    return dict(prev=('Q', None), next=('E', None), resume=('Esc', None), confirm=('Enter', None))


# ------------------------------------------------------------------ the actions
RESUME = ('run.pause.resume', 'main', {'icon': 'resume'})
SETTINGS = ('run.pause.settings', 'second', {'icon': 'gear'})
RESTART = ('run.pause.restart', 'second', {'icon': 'restart'})
LEAVE = ('run.pause.leave', 'second', {'icon': 'quit'})
FOUR = ([RESUME], [SETTINGS], [RESTART], [LEAVE])           # one under the other
THREE = ([RESUME], [SETTINGS], [RESTART, LEAVE])            # the two ways out of the run side by side (`pause 2`)
TWO = ([RESUME, SETTINGS], [RESTART, LEAVE])                # the least height: two rows of two


def _row(r): return [(K(a[0]), a[1], a[2]) for a in r]


def _acts_h(S, rows):
    return sum(w.row_h(S, _row(r)) for r in rows) + S.gap * (len(rows) - 1)


def _asks(S, rows, icons, i):
    """The width a column of these rows asks with every word at step i of the buttons' ladder (table 13)."""
    return max(sum(w.button_w(S, K(a[0]), a[1], icon=a[2]['icon'] if icons else None, i=i, h=w.row_h(S, _row(r)) if len(r) > 1 else None)
                   for a in r) + S.gap * (len(r) - 1) for r in rows)


def _drawn_step(S, width, rows, icons):
    """The step of the ladder the group's words are drawn at in a column that wide: the library lays a pair at
    equal widths where that costs one step or less (w.buttons_widths), and the group stands at one step."""
    n = len(w.shapes.BTN_LADDER); out = 0
    for r in rows:
        acts = _row(r); h = w.row_h(S, acts) if len(r) > 1 else None
        ws = w.buttons_widths(S, width, acts, icons) if len(r) > 1 else [width]
        def need(i): return [w.button_w(S, a[0], a[1], icon=a[2]['icon'] if icons else None, i=i, h=h) for a in acts]
        out = max(out, next((i for i in range(n) if all(nd <= bw + w.TOL for nd, bw in zip(need(i), ws))), n - 1))
    return out


def _acts_plan(S, width, height, order):
    """The first of `order` that the room holds, the four as one group (point 16; G2R-5 (4), correction 15): with
    every icon while the words stand at the ladder's first three steps, else with the words alone on all four.
    w.buttons_step is the one rule. (rows, icons, height, step) or None."""
    for want in ('icons', 'words'):
        for rows in order:
            st = w.buttons_step(S, [(width, _row(r)) for r in rows], steps=(want,))
            if _acts_h(S, rows) <= height + w.TOL and st == want: return rows, want == 'icons', _acts_h(S, rows), st.i
    return None


# ------------------------------------------------------------------ the screen
def build(S, m):
    st = m['state']
    if st.get('device'): S = S.using(device=st['device'])
    scr = Screen(S, f'{TITLE}, {m["id"]}', ID)
    # The frozen field, the dim over live play (black 75%: G2R-13 points 34, 35) and the run's readouts above it
    # (SHARED N2); the Pause box is under the dim. A readout the panel's frame or its head's seal would cut is not
    # drawn (HUD-STATE 11.1), else it shows, at full strength over the dim, as a sliver at the panel's edge:
    # the slot rows and the boss's block on every shape (the Build tab shows the slots' content); the clock on the
    # iPad and the computer, where the seal stands on it (the panel's Time is the same clock); on the sideways
    # phone, where the panel takes the design box whole (`pause 2`), the whole HUD, as under the sideways Level
    # up (P2-38).
    cut = ('slots', 'boss') if S.is_upright else ('clock', 'slots', 'boss')
    cut += tuple(st.get('hud_hide', ()))                    # what a prompt over this Pause covers (the Leave prompt's banner)
    hs = dict(st['hud'], hide=tuple(st['hud'].get('hide', ())) + cut)
    if S.name == 'sideways_phone': hs['run_panel'] = 'level_up'
    scr.add(chrome.hud(S, hs, dim='play'))
    caps = _caps(S) if S.shows_focus else None
    cap_h = S.grown(S.cap_h, 'fine')
    sideways = S.name == 'sideways_phone'
    title = K('run.pause.title')

    stats = [(K('run.pause.stat_time'), F(st['clock'], 'run clock'), None),
             (K('run.pause.stat_gold'), F(num(st['gold']), 'gold so far'), 'coin'),
             (K('run.pause.stat_hits'), F(DASH, 'hits taken: not modelled'), 'hits_taken'),
             (K('run.pause.stat_kills'), F(num(st['kills']), 'kills'), 'boss_skull')]
    tab_keys = TAB_KEYS

    # 1. The panel and its head (the one head part: G2R-13 points 17 to 22). Upright phone, iPad, computer: the
    #    full head, PAUSED in `display` by fit, the rule. Sideways phone: the small head across the whole panel
    #    (`pause 1`, SHARED N5): the small seal, `display2` by its steps, the rule where the height holds it.
    #    Upright phone: under the Pause box, to the foot of the design box. Sideways phone: the design box whole,
    #    over the dimmed Pause box (`pause 2`). iPad and computer: S7's named width (S.pause_w), the height by P2C-30.
    def head(width, rule=True): return w.head_h(S, width - 2 * S.panel_in, title, small=sideways, rule=rule)
    if S.is_upright: pb = S.box.cut_top(S.pause_box.h, S.pad)[1]
    elif sideways: pb = S.box
    else: pb = S.box.centre(w=min(S.pause_w, S.page.w))
    over = head(pb.w).over
    inner_w = pb.w - 2 * S.panel_in

    def inner_h(ph, rule):                                  # the room under the head in a panel that high
        return ph - max(head(pb.w, rule).h + S.pad_s, S.panel_in) - S.panel_in

    # 2. The left column of the wide shapes: the run's numbers over the actions, the key legend at its foot (M25).
    #    iPad and computer: two fifths of the room (S7). Sideways phone: as wide as the actions ask at the highest
    #    step of their ladder that leaves the list a Build row with its figure at the end of the marks' line; where
    #    no step leaves that (a larger Text size), P2C-59's order: no word under its size at 100%, then the column
    #    that leaves the fewest weapon names on two lines.
    rule = True; plan = None; leg_under = False; col_w = None
    if not S.is_upright:
        both = _caps(S, 'pad'), _caps(S, 'keys')            # the head is one in every moment: the legend's room is counted with or without it

        def left_plan(cw, ph, rule, legend):
            lh = max(_legend_h(S, _legend_rows(S, c, cw)) for c in both) + S.pad_s if legend else 0
            return _acts_plan(S, cw, inner_h(ph, rule) - w.stat_plate_h(S, stats, cw) - S.gap - lh, (FOUR, THREE, TWO))
        if sideways:
            # What the column keeps, the first over the next: the icons on all four (G2R-9 (4)); a list whose rows
            # keep the figure at the end of the marks' line (`pause 3`, P2C-59); RESUME, SETTINGS, then RESTART beside
            # LEAVE (`pause 2`)
            # before two rows of two; the legend under the actions (M25) and the head's rule (N5); the higher step.
            # The column is as wide as the actions ask at that step with RESTART and LEAVE as wide as each asks;
            # in it the library lays the pair at equal widths where that costs one step or less (P2-24, point 16).
            ph = S.box.h - over; most = inner_w - S.pad
            def tries(icons, end):
                for rows in (THREE, TWO):
                    for lg, rl in ((True, True), (True, False), (False, True), (False, False)):
                        for i in range(w.ICON_STEPS if icons else len(w.shapes.BTN_LADDER)):
                            cw = r05(_asks(S, rows, icons, i) + 0.249)
                            if cw >= most or not _list_holds(S, most - cw, end): continue
                            lh = max(_legend_h(S, _legend_rows(S, c, cw)) for c in both) + S.pad_s if lg else 0
                            pl = _acts_plan(S, cw, inner_h(ph, rl) - w.stat_plate_h(S, stats, cw) - S.gap - lh, (rows,))
                            if pl and pl[1] == icons: yield cw, rl, lg, pl
            pick = None
            for icons in (True, False):
                pick = next(tries(icons, True), None)
                if not pick:
                    # The cure's form (a larger Text size). P2C-59, the first over the next: no action word under
                    # its size at Text size 100%; then the column that leaves the fewest weapon names on two
                    # lines; then the order above.
                    # MEASURED at 125%: 345 pt leaves 1 name of 42 on two lines (words 21.5 / 20, as at 100%);
                    # 372 leaves 5; 407 leaves 10; two rows of two (380) set the words a step under 100%.
                    cs = list(tries(icons, False))
                    if S.text_scale > 1:
                        if (S.name, m['id']) not in _STEP: build(shapes.get(S.name, 1.0), m)
                        floor = _STEP.get((S.name, m['id']))
                        cs = [c for c in cs if floor is None or _drawn_step(S, c[0], c[3][0], icons) <= floor] or cs
                    if cs:
                        n2 = [_two_lines(S, most - c[0] - 2 * S.scroll_w) for c in cs]
                        pick = cs[n2.index(min(n2))]
                if pick: break
            if pick:
                col_w, rule, leg_under, plan = pick
                if S.text_scale == 1: _STEP[(S.name, m['id'])] = _drawn_step(S, col_w, plan[0], plan[1])
        else:
            col_w = r05((inner_w - S.pad) * PAUSE_LEFT)
            list_w = inner_w - S.pad - col_w
            right = w.tabs_h(S, tab_keys, list_w) + S.gap + _facts_h(S, list_w, st)
            lg = max(_legend_h(S, _legend_rows(S, c, col_w)) for c in both) + S.pad_s
            left = w.stat_plate_h(S, stats, col_w) + S.gap + _acts_h(S, FOUR) + lg
            hd = head(pb.w)
            asked = r05(max(hd.h + S.pad_s, S.panel_in) + max(left, right) + S.panel_in + 0.249)
            # P2C-188 (b) and (c) (2): the level with the health, and the gold, are never left out for an overlay and
            # the panel keeps clear of them. At 125% and 150% the panel's top stays under the HUD's foot (the level
            # row's foot, from the HUD's own table) with the gap it has at 100%, and the list gives the height.
            foot = hud.rooms(S, st['hud'])['level_row'].y1
            if S.text_scale > 1 and S.name not in _GAP: build(shapes.get(S.name, 1.0), m)
            top_min = foot + _GAP[S.name] if S.text_scale > 1 else None
            most_h = S.page.h - over if top_min is None else min(S.page.h - over, S.page.y1 - top_min)
            # As high as what it holds asks: the fourteen Stats rows whole beside the numbers, the four actions and
            # the legend (P2C-30); never past the page, and the list scrolls only past that. One height on a shape
            # at a Text size, whatever the tab and the device (correction list 1, C 5).
            # What the column keeps, the first over the next: the icons on all four, one under the other as
            # painted; the legend under the actions, else at the foot of the list's column.
            ph = min(asked, most_h)
            # The lead's ruling of Dec 1, 9:12 PM MT, point 1 (a PROPOSAL of Project Planner): where the four one
            # under the other miss the column with the head's rule drawn, the head's rule gives first (as on the
            # sideways phone, N5), before the four leave their column, lose their icons or set their words smaller.
            # MEASURED: iPad at 150%, the column holds 304 pt with the rule and the four ask 308; the rule gives 17.
            def wide_tries():
                for icons in (True, False):
                    for rl in (True, False):
                        for lg in (True, False):
                            pl = left_plan(col_w, ph, rl, lg)
                            if pl and pl[0] is FOUR and pl[1] == icons: yield rl, lg, pl
                for icons in (True, False):
                    for lg in (True, False):
                        pl = left_plan(col_w, ph, True, lg)
                        if pl and pl[1] == icons: yield True, lg, pl
            pick = next(wide_tries(), None)
            if pick: rule, leg_under, plan = pick
        pb = S.box.centre(pb.w, ph + over); pb = Box(pb.x, pb.y + over, pb.w, ph)
        if not sideways:
            if S.text_scale == 1: _GAP[S.name] = pb.y - foot
            elif pb.y < top_min: pb = Box(pb.x, top_min, pb.w, ph)
    else:
        pb = pb.cut_top(over, 0)[1]
    mo = chrome.modal(S, box=pb, head=title, small=sideways, rule=rule, close_x=False, over=None, name='Pause panel')
    scr.add(mo)

    # 3. The room inside: one column on the upright phone (numbers, tabs, list, actions at the foot); two on the
    #    rest (numbers over the actions at the left, tabs over the list at the right).
    inner = mo.inner; leg = None; leg_rows = []
    if S.is_upright:
        plate, room = inner.cut_top(w.stat_plate_h(S, stats, inner.w), S.gap)
        if caps:
            leg_rows = _legend_rows(S, caps, inner.w)
            leg, room = room.cut_bottom(_legend_h(S, leg_rows), S.pad_s)
        # Two rows of two cost the list the least height; the library's ladder says whether the icons stand
        # (G2R-5 (4), points 14 to 16). One under the other only if the words alone do not stand side by side.
        plan = _acts_plan(S, room.w, room.h, (TWO,)) or _acts_plan(S, room.w, room.h, (THREE, FOUR))
        if plan: acts, room = room.cut_bottom(plan[2], S.gap)       # S.gap: the fourteen Stats rows then stand in view (`pause 5`)
    elif plan:
        left, room = inner.across([col_w, None], S.pad)
        plate, acts = left.cut_top(w.stat_plate_h(S, stats, left.w), S.gap)
        if caps:
            # Under the actions, else (the sideways phone at a larger Text size) at the foot of the list's column.
            leg_rows = _legend_rows(S, caps, left.w if leg_under else room.w)
            if leg_under: leg, acts = acts.cut_bottom(_legend_h(S, leg_rows), S.pad_s)
            else: leg, room = room.cut_bottom(_legend_h(S, leg_rows), S.pad_s)
    if not plan:
        raise w.LayoutError(f'Pause: the four actions need {_acts_h(S, TWO):g} pt of height and {_asks(S, TWO, False, -1):g} pt of '
                            f'width; the room has not both')
    scr.add(w.stat_plate(S, plate, stats, name='run so far'))
    if sideways:
        # P2C-193 (c) (the lead's mail of Dec 1, 7:39 PM MT): a form that takes the HUD's place whole carries the health
        # itself. The HUD's own health plate at the HUD's size, as the sideways Level up's rail draws it (P2-38;
        # hud.health_plate), in the head's row at the left of the word: its left edge on the numbers plate's left
        # edge, its middle on the middle of the word's capitals, clear of the frame's corner stud by S.pad_s.
        # Nothing else of the HUD is drawn; the level and the gold are not added (the gold stands in the plate).
        H = mo.panel.head; hb = H.word['box']
        mid = pb.y + hb[1] + hb[3] / 2 - w.cap_lift('title', H.size)
        gw, gh = hud.health_plate_size(S)
        hp = Box(plate.x, r05(mid - gh / 2), gw, gh)
        clear = hp.y - (pb.y + _STUD_FOOT)
        if clear < S.pad_s - w.TOL or hp.x1 + S.pad_s > pb.x + hb[0] + w.TOL:
            raise w.LayoutError(f'Pause, sideways phone: the health plate ({gw:g} by {gh:g} pt) at the left of the head\'s word '
                                f'stands {clear:g} pt under the corner stud and {pb.x + hb[0] - hp.x1:g} pt from the word; '
                                f'it asks {S.pad_s:g} pt of each; report it to the lead')
        # The lead's word of Dec 1, 9:12 PM MT, point 2 (a PROPOSAL of Project Planner): while a prompt's notice stands
        # over this Pause (state 'cover': its box; the Leave prompt's `Progress cannot be saved` banner at the page's
        # top), what it would cut of the head row is left out whole: the health plate, and the head's word where
        # the notice cuts it, the word's rule with it (the rule is the word's; PROPOSAL of mine). Nothing is laid
        # anew, so nothing else moves. Stats' first row keeps the health.
        cov = Box(*st['cover']) if st.get('cover') else None
        def cut_by(b): return cov is not None and b.x < cov.x1 - w.TOL and b.x1 > cov.x + w.TOL and b.y < cov.y1 - w.TOL and b.y1 > cov.y + w.TOL
        if not cut_by(hp): scr.add(hud.health_plate(S, st['hud'], hp.x, hp.y))
        if cut_by(Box(pb.x + hb[0], pb.y + hb[1], hb[2], hb[3])):
            kids = mo.panel['children']
            kids[:] = [k for k in kids if k is not H.word and not str(k.get('name', '')).startswith('Pause panel head rule')]

    # 4. Tabs. With a keyboard or a controller the two tab keys stand at the ends of the tab row (M25) and the
    #    focus outline is on the active tab (LR150).
    if caps:
        lw, rw = _cap_w(S, *caps['prev']), _cap_w(S, *caps['next'])
        # OPEN-23 item F (the lead's word of Dec 1, 9:12 PM MT, point 5; a PROPOSAL of Project Planner): where the set
        # between its two caps would set its words under the tabs' size, the air between a cap and the set gives
        # 1 pt at each side, 2 pt more width for the set, if that keeps the size (the sideways phone at 150%, LB and RB).
        # Stamp 23 (the lead's ruling A5: no word on a tab's rivet) asks 193 pt for the tabs' size there, 2 pt more: the
        # air gives 2 pt a side (the lead, Dec 2, 12:52 AM MT; a PROPOSAL of Project Planner); the step under the size does not stand.
        air = S.pad_s
        def tab_size(a): return w.tabs(S, Box(0, 0, room.w - lw - rw - 2 * a, S.tab_h), tab_keys, selected=st['tab']).size
        try:
            for a in (air - 1, air - 2):                    # the least that keeps the size, 2 pt a side at the most
                if tab_size(a) > tab_size(air): air = a; break
        except w.LayoutError: pass
        th = max(w.tabs_h(S, tab_keys, room.w - lw - rw - 2 * air), cap_h)
        trow, rows_box = room.cut_top(th, S.gap)
        lc, trow = trow.cut_left(lw, air); rc, trow = trow.cut_right(rw, air)
        scr.add(w.cap(S, lc.centre(h=cap_h), caps['prev'][0], kind=caps['prev'][1], name='cap previous tab'),
                w.cap(S, rc.centre(h=cap_h), caps['next'][0], kind=caps['next'][1], name='cap next tab'))
    else:
        trow, rows_box = room.cut_top(w.tabs_h(S, tab_keys, room.w), S.gap)
    ring = st['tab'] if (S.shows_focus and st.get('focus') == 'tab') else None
    scr.add(w.tabs(S, trow, tab_keys, selected=st['tab'], focus=ring))

    # 5. The list under the tabs. It alone scrolls, and only where its rows miss (R30); the scroll bar's room is
    #    kept free only then.
    if st['tab'] == 0:
        items = st['weapons'] + st['relics']
        form_w = rows_box.w - 2 * S.scroll_w                # the form is decided with the scroll bar's room kept
        dhead = None
        if _row_base(S, form_w)[2] and st['weapons']:
            # P2C-59: `Damage dealt` once, the head of the figures' column: a line of its own over the list, set
            # right on the figures' right edge. It is not in the list, so it does not scroll.
            dl = _row_lines(S)[2]
            dhead, rows_box = rows_box.cut_top(S.line_h(dl.role, 1, 1.2), S.pad_s / 2)

        spans = []; grow = [0, S.gap]                       # what every row's height gains; the gap between rows

        tight = [False]

        def fill(lst):
            bp = [_build_plan(S, lst.content.w, item, rank, form_w, tight[0]) for item, rank in items]
            y = 0; tops = []                                # each row its own height: a name on two lines grows its row alone (P2C-52 (a))
            hs = [p['h'] + grow[0] for p in bp]
            for p, h in zip(bp, hs):
                tops.append(y); lst.add(_build_row(S, Box(0, y, lst.content.w, h), p)); y += h + grow[1]
            spans[:] = list(zip(tops, hs))
            sc = max(0, min(st.get('scroll', 0), len(bp))); i = min(int(sc), len(bp) - 1) if bp else 0
            off = tops[i] + (sc - i) * (hs[i] + grow[1]) if bp else 0             # scrolled by rows: whole rows and a share of the next
            # The end stop is read from the window's settled height (stamp 23: lst.settle()), not from the lane. The
            # library takes an offset up to the lane's old stop and moves one that stands on it to the new stop.
            win = lst.settle(); end = y - grow[1]
            o = min(max(0, end - win.h), r05(off))
            lst.offset = min(o, max(0, end - lst.b.h))
        def base(room):
            grow[:] = [0, S.gap]; tight[0] = False
            l = w.fitted(S, room, fill, name='build list')
            if any(h > room.h + w.TOL for _, h in spans):   # a row higher than the window is never seen whole: the rows give their air (_build_plan, tight)
                tight[0] = True
                l = w.fitted(S, room, fill, name='build list')
            return l, list(spans)

        # P2C-161 (d). A Build row is as high as its words and its plate's band ask (_build_plan), so (1), rows
        # 6% lower, is not open to it ((3)). (2): every row grows by the same height, in half points, until the
        # whole rows fill the window; what the half points leave goes to the gaps, up to twice the gap; the
        # window's foot moves up by what is left after that. The window is the same in a scrolled moment: it is
        # read at rest.
        def third(room, cut):
            n, slack = cut
            d = _half_down(slack / n); left = slack - n * d
            dg = min(S.gap, _half_down(left / (n - 1))) if n > 1 else 0
            left -= (n - 1) * dg
            grow[:] = [d, S.gap + dg]
            l = w.fitted(S, Box(room.x, room.y, room.w, room.h - left), fill, name='build list')
            l.grown = dict(rows=n, height=d, gap=dg, foot=left)
            return l
        lst, foot_note = _foot(rows_box, base, third)
        if dhead:
            scr.add(dl.make(S, Box(dhead.x, dhead.y, lst.content.w - w.row_side(S), dhead.h), align='right',
                            name='damage dealt head'))
    else:
        pitch = [LIST_PITCH]

        def fill(lst):
            fh = w.fact_rows_h(S, lst.content.w, _facts(st), lined=True, pitch=pitch[0])
            lst.add(w.fact_rows(S, Box(0, 0, lst.content.w, fh), _facts(st), lined=True, pitch=pitch[0], name='stats row'))

        def laid(box):
            l = w.fitted(S, box, fill, name='stats list')
            return l, [(k['box'][1], k['box'][3]) for k in l.kids[0]['children'] if not str(k.get('name', '')).endswith(' rule')]
        # P2C-161 (d). The Stats rows are single lines at the list's pitch (point 10: 1.1 times the size), which
        # is what their words ask, so (1) is not open ((3)). (2): the rows grow by their lines' pitch, the
        # library's one lever for a fact row's height, to the greatest pitch at which the whole rows still end in
        # the window; the gap between fact rows is the library's and does not grow; the window's foot moves up
        # by what the half points leave.
        def base(room):
            pitch[0] = LIST_PITCH
            return laid(room)

        def third(room, cut):
            n, slack = cut; best = (LIST_PITCH, None)
            for k in range(1, 400):
                pitch[0] = LIST_PITCH + k * 0.0025
                _, sp = laid(room)
                if len(sp) < n or sp[n - 1][0] + sp[n - 1][1] > room.h + w.TOL: break
                best = (pitch[0], sp)
            pitch[0] = best[0]
            sp = best[1] or laid(room)[1]
            end = sp[n - 1][0] + sp[n - 1][1]
            l, _ = laid(Box(room.x, room.y, room.w, end))
            l.grown = dict(rows=n, pitch=round(pitch[0], 4), foot=room.h - end)
            return l
        lst, foot_note = _foot(rows_box, base, third)
    lst = lst.element()
    if foot_note: lst['note'] = (lst['note'] + ' | ' if lst.get('note') else '') + foot_note
    scr.add(lst)

    # 6. The actions: one group, one step (point 16; the screen sets every word of the group at the group's step).
    #    RESUME is the one main button, first; the way out of the run is last. One under the other where the column
    #    has the height (iPad, computer); else RESUME, SETTINGS, then RESTART beside LEAVE (the sideways phone,
    #    `pause 2`); else two rows of two (the upright phone, where the list needs the height; a larger Text size).
    #    Side by side the widths are the library's (w.buttons_widths: equal where that costs one step or less, P2-24).
    #    Height the column has to spare goes between the rows, up to S.gap more each.
    rows, icons, ah, _ = plan
    g = S.gap + min(S.gap, int((acts.h - ah) / len(rows)))     # twice S.gap at most: the four stay one group to the library (point 16)
    y = acts.y1 - (ah + (len(rows) - 1) * (g - S.gap))
    # Two rows of two share one split, so the four read as a grid: equal where every button then holds its content
    # at the group's step, else as the widest of each side asks.
    split = None
    if all(len(r) == 2 for r in rows):
        free = acts.w - S.gap; i = plan[3]
        lw, rw = (max(w.button_w(S, K(r[k][0]), r[k][1], icon=r[k][2]['icon'] if icons else None, i=i, h=w.row_h(S, _row(r))) for r in rows) for k in (0, 1))
        if max(lw, rw) <= free / 2 + w.TOL: split = r05(free / 2)
        elif lw + rw <= free + w.TOL: split = r05(free * lw / (lw + rw))
    for row in rows:
        h = w.row_h(S, _row(row)); x = acts.x
        ws = w.buttons_widths(S, acts.w, _row(row), icons)
        for k, (a, bw) in enumerate(zip(row, ws)):
            bw = acts.x1 - x if k == len(row) - 1 else split if split else r05(bw)
            scr.add(w.button(S, Box(x, y, bw, h), K(a[0]), a[1], icon=a[2]['icon'] if icons else None))
            x += bw + S.gap
        y += h + g

    # 7. The legend, at the foot of the panel at the left (M25), with a keyboard or a controller only.
    if leg:
        for i, items in enumerate(leg_rows):
            scr.add(w.legend(S, Box(leg.x, leg.y + i * (cap_h + S.pad_s / 2), leg.w, cap_h), items, name=f'key legend {i + 1}'))

    scr.propose('Pause draws no X. Why: RESUME is its way out and its main action; an X beside the title would be a '
                'second control for the same thing (LR-K5 (2) would give it one).')
    scr.propose('A Build row shows no stat tags. Why: the tags are what one rank adds, not a total, and twelve rows '
                'must stay short enough to read under the thumb.')
    scr.propose('With a keyboard or a controller the tab keys stand at the two ends of the tab row and a legend with '
                'RESUME and CONFIRM stands at the foot of the panel at the left. Why: M25 puts the legend at the foot '
                'at the left; a cap beside the thing it changes needs no word.')
    scr.propose('On the sideways phone at Text size 100% the head\'s rule is not drawn. Why: N5 keeps it where the '
                'height holds it; with the key legend under the actions the left column has not the height, and the '
                'head is one in every moment, with touch or keys.')
    scr.propose('On the sideways phone at Text size 100% the left column is as wide as the actions ask, with their '
                'icons, at the highest step that leaves a Build row its figure at the right end of the marks\' '
                'line: 372 pt, where RESTART and LEAVE stand at equal widths at the 0.72 step (P2-24). Why: '
                '`pause 2` gives the group the higher step where the column has more; the list is what the player '
                'came to read.')
    scr.propose('`Damage dealt` over the Build list stands half a small pad above the first row, and the list '
                'gives it that line; the Stats tab has no such line, so its list begins higher. Why: P2C-59 sets '
                'the head on a line of its own over the list; a line kept empty on Stats would cost its rows.')
    scr.propose('At Text size 150% the label on a weapon\'s damage line takes two lines beside the figure; on the '
                'sideways phone, where its first word alone is wider than that room, it takes the line above the '
                'figure. Why: the label and a figure of seven digits do not stand on one line there; the figure '
                'keeps the row\'s right end, so the figures stay in one column (P2C-59).')
    scr.propose('On the iPad and the computer the key legend stands under the actions where the left column has the '
                'height, else at the foot of the list\'s column. Why: the four actions keep their icons, one under '
                'the other as painted. The panel is as high as the fourteen Stats rows ask, up to the page (P2C-30); '
                'on the computer the page (984 px) is taken, not the screen less two pads (1,040 px).')
    scr.propose('The moment with the focus on the tab is built on the upright phone too. Why: a controller can be '
                'paired with a phone, and the ring must be seen clear of the tab row at its narrowest.')
    scr.propose('The scrolled moment carries six weapons and six relics as an illustration, not the fixture\'s build. '
                'Why: the fixture carries four items; the list must be shown full and moved, with its last rows '
                'in view.')
    scr.propose('Time has no icon in the run\'s numbers; gold, kills and hits have theirs. Why: the kit has no clock '
                'icon and the HUD shows the clock as bare digits; the label says it.')
    return scr.layout()
