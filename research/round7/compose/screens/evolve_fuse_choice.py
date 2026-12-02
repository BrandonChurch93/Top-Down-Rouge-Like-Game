"""Chest Evolve or Fuse choice (list id evolve_fuse_choice; SCREENS-run.md Screen 21, lines 21, 1019 to 1044;
GAME-PLAN-text.md lines 196 to 210; exact rules D3, D4, I4; LR13, LR25, LR28, LR156; RULINGS-6 R25, R26, R27).
One card for each change that is ready, and Not now, over the run's HUD inside the chest sequence.
Run:  python3 make.py evolve_fuse_choice --text-scale all

What the family shares (the run under it, the stage, the head) is in screens/evolution.py.
Built to RULINGS-G2 Part 1, its lists, G2R-13a and Part 2 (part2/run_panels.md, `evolve_fuse_choice O2` to `O4`,
`evolution O11`, `O12`; SHARED N5, N6, S10). What still stands in is in look/RULES.md, "Stand-ins".
The card is this screen's own (the library's Level up card is not changed for it). Its widths are the library's
named values read off the painting (P2-31); its picture is S.card_well; its name is `head`.
It is laid in the first of these ways that shows every card whole (R27: one or two cards are whole with no
scrolling at every text size on every shape), giving up in the order of RULINGS-3 T1 (3): the gap between cards
down to S.pad_min; then this screen's furniture (P2C-84 (f): the picture leads the card, so the space over Not now
closes and the helper moves beside Not now before the picture gives way); then the picture down to S.art_min and the
cut-outs; the card's roomy form for its compact form; the air between the card's rows (P2C-54 (d)); last of all the
hair line over the last line goes. On the iPad and the computer (P2C-98 (c)) the air between a card's rows and beside
its hair line closes to the library's least between rows, then the card grows wider, no wider than a card of two,
before the picture gives way (ladders(), whole_step(); P2C-115 (c) for one card alone). A chest whose words leave the room keeps what
the fullest chest gave up inside a card (P2C-49 (a)). The head never changes its form or its place. Type is never made smaller. Three cards
or more scroll only where they do not fit whole (R27). What still misses is reported to the lead.
"""
import copy
import itertools
import os

from dk import art, chrome, hud as H, widgets as w
from dk.box import Box, r05
from dk.chrome import Screen
from dk.el import K, N, nest, picture, width_of, LayoutError
from screens.evolution import (FOOT_TURNS, R5, R6, Unfit, art_row, boss_hidden, end_tail, foot, held, hud_state, in_hud_row, line_row, ln, named, not_both,
                               on_of, rows_h, rule_row, stack, stage, title_banner, under)

ID = 'evolve_fuse_choice'
TITLE = 'Chest Evolve or Fuse choice'
SHEETS = ['UI84', 'UI52']               # Round 6 UI84-1 to UI84-4 (m1, m2); Round 5 UI52-1 to UI52-4 (m1, m2)

FRAME = 'gold'                 # `card.frame.gold` (`evolve_fuse_choice O4`: no drawn line in the frame's place), painted again as a thin amber
#                                line with corner studs (kit piece card.frame.gold/frame, loaded Dec 1, 11:50 AM MT, STATED parts/parts.json)
TITLES = ('run.chest.choice_title_evolve', 'run.chest.choice_title_fuse', 'run.chest.choice_title_multi')
#                                the three heads of this screen take one size (the library's `among`)
LINES = {'uses': 3, 'desc': 3, 'mount': 2, 'last': 3}   # most lines at 100%. STATED GAME-PLAN-text.md lines 201 to 208 (300/11/3, 300/12/2, 300/14/3)

RADIANT, IRONCLAD = 'mutation_holy_radiant_glory', 'mutation_steel_ironclad'


# ------------------------------------------------------------------ the cards a build makes ready
def evolve(new, weapon, relic, stage_id, last=None):
    return dict(kind='evolve', change=new, parents=(), art=new, name=N(new), badge=K('run.chest.choice_badge_evolve'),
                uses=K('run.chest.choice_uses_evolve', weapon=N(weapon), relic=N(relic)),
                desc=K(f'card.evolved.{new}.desc'), mount=K('run.chest.choice_mount_one', stage=N(stage_id)), cuts=[stage_id],
                last=last)


def fuse(new, a, b, stages, last=None):
    return dict(kind='fuse', change=new, parents=(a, b), art=new, name=N(new), badge=K('run.chest.choice_badge_fuse'),
                uses=K('run.chest.choice_uses_fuse', weapon_a=N(a), weapon_b=N(b)),
                desc=K(f'card.fusion.{new}.desc'), mount=K('run.chest.choice_mount_two', stage=N(stages[0]), stage_b=N(stages[1])),
                cuts=list(stages), last=last)


def _sunderlance(beside_fusion):
    # beside Unbroken Charge the card says the evolved lance can still be fused (SCREENS-run.md Screen 21, D3)
    return evolve('evolved_sunderlance', 'knight_lance', 'relic_gilded_spurs', RADIANT,
                  K('run.chest.choice_keeps_fusion', weapon=N('evolved_sunderlance')) if beside_fusion else None)


def _unbroken(a='knight_lance', closes=('knight_lance', 'iron_bulwark')):
    last = (K('run.chest.choice_closes_both', weapon_a=N(closes[0]), weapon_b=N(closes[1])) if len(closes) == 2
            else K('run.chest.choice_closes', weapon=N(closes[0])))
    return fuse('unbroken_charge', a, 'iron_bulwark', (RADIANT, IRONCLAD), last)


def _aegis():
    return evolve('evolved_aegis_of_the_last_keep', 'iron_bulwark', 'relic_barding', IRONCLAD,
                  K('run.chest.choice_keeps_fusion', weapon=N('evolved_aegis_of_the_last_keep')))


_SPURS, _WHET, _BARD = ('relic_gilded_spurs', 2), ('relic_whetstone', 1), ('relic_barding', 1)
_GS, _KL, _IB = ('greatsword', 3), ('knight_lance', 5), ('iron_bulwark', 5)

# moment id: the cards in the catalogue's order (D3), and the build the HUD shows under them (before the change:
# only Collect commits it, SCREENS-run.md Screen 21)
BUILDS = {
 'choice_one_evolution': (lambda: [_sunderlance(False)], hud_state()),
 'choice_two_changes': (lambda: [_sunderlance(True), _unbroken()],
                        hud_state(weapons=[_GS, _KL, _IB], ready=['knight_lance'])),
 # no fixture in the plan. PROPOSAL: the sample build with no Gilded Spurs, so only the fusion is ready
 'choice_one_fusion': (lambda: [_unbroken()],
                       hud_state(weapons=[_GS, _KL, _IB], relics=[_WHET], ready=[])),
 # no fixture in the plan. PROPOSAL: the lance evolved at an earlier chest; Iron Bulwark at rank 5 with Barding.
 # The fusion then closes one evolution only (run.chest.choice_closes, the single-parent line).
 'choice_closes_lines': (lambda: [_aegis(), _unbroken('evolved_sunderlance', ('iron_bulwark',))],
                         hud_state(weapons=[_GS, ('evolved_sunderlance', 5), _IB], relics=[_SPURS, _WHET, _BARD], ready=['iron_bulwark'])),
 # RULINGS-6 R27: the two-change build with Barding carried; the third card is Aegis of the Last Keep
 'choice_many_scrolling': (lambda: [_sunderlance(True), _unbroken(), _aegis()],
                           hud_state(weapons=[_GS, _KL, _IB], relics=[_SPURS, _WHET, _BARD], ready=['knight_lance', 'iron_bulwark'])),
}


# RULINGS-G2 G2R-3: with the six fusions of the catalogue no state shows run.chest.choice_closes_fusion (each of the
# twelve parents is in one fusion only), so no moment and no picture shows it. The layout keeps its place: where
# run.chest.choice_closes stands, and under it when both apply. These builds are not moments (moments() does not list
# them, make.py never draws them); they lay the line so the fit lint can measure it with its longest fill.
# Reading: nice python3 -m screens.evolve_fuse_choice (from dk_compose; no pictures, no slot): it builds them at the
# three text sizes on the four shapes and writes out/evolve_fuse_choice/reserve_lines.txt.
FUSED = 'run.chest.choice_closes_fusion'


def _reserve(both, closes=('knight_lance', 'iron_bulwark')):
    c = _unbroken(closes=closes)
    f = K(FUSED, weapon=N('knight_lance'))
    c['last'] = [c['last'], f] if both else f
    c['change'] = None                  # not a card of today's catalogue: laid by its own ladder, not by the cell's fixed cure
    return c


_TWO = hud_state(weapons=[_GS, _KL, _IB], ready=['knight_lance'])
RESERVE = {
 'reserve_fused_alone': (lambda: [_reserve(False)], _TWO),                              # in the place of choice_closes
 'reserve_fused_under_closes': (lambda: [_sunderlance(True), _reserve(True, ('iron_bulwark',))], _TWO),
 'reserve_fused_under_closes_both': (lambda: [_sunderlance(True), _reserve(True)], _TWO),
 'reserve_fused_three_cards': (lambda: [_sunderlance(True), _reserve(True), _aegis()], _TWO),
}


# ------------------------------------------------------------------ every legal card (P2C part C, lessons 1 and 5)
# The 24 changes of the catalogue with their true parts, mount stages and closing lines. STATED: GAME-PLAN-systems.md
# lines 143 to 160 (weapon, line, relic); GAME-PLAN-catalogue.md lines 178 to 204 (ids, the fusions' parents);
# BALANCE-build.md lines 148 to 163 (the stage 3 of each line); GAME-PLAN-text.md lines 201 to 208 (when a line shows).
RECIPES = (     # the base weapon, its relic, the stage 3 of its line, its evolved form
 ('greatsword', 'relic_whetstone', 'mutation_steel_ironclad', 'evolved_crimson_oath'),
 ('knight_lance', 'relic_gilded_spurs', 'mutation_holy_radiant_glory', 'evolved_sunderlance'),
 ('spiked_flail', 'relic_whetstone', 'mutation_blight_blightborn', 'evolved_morning_star_of_ruin'),
 ('longbow', 'relic_fletching', 'mutation_frost_winter_crown', 'evolved_bow_of_the_long_winter'),
 ('fireball', 'relic_grimoire', 'mutation_fire_scorched_earth', 'evolved_hellfire_barrage'),
 ('cinder_hatchets', 'relic_quiver', 'mutation_fire_scorched_earth', 'evolved_wildfire_volley'),
 ('pyre_nova', 'relic_hourglass', 'mutation_fire_scorched_earth', 'evolved_pyre_of_kings'),
 ('frost_horn', 'relic_grimoire', 'mutation_frost_winter_crown', 'evolved_horn_of_the_long_winter'),
 ('rime_glaive', 'relic_lodestone', 'mutation_frost_winter_crown', 'evolved_winters_crescent'),
 ('iron_bulwark', 'relic_barding', 'mutation_steel_ironclad', 'evolved_aegis_of_the_last_keep'),
 ('iron_snares', 'relic_reliquary', 'mutation_steel_ironclad', 'evolved_maw_of_the_pit'),
 ('thunder_bell', 'relic_hourglass', 'mutation_storm_living_lightning', 'evolved_doom_bell'),
 ('rune_stones', 'relic_fletching', 'mutation_storm_living_lightning', 'evolved_wyrd_stones'),
 ('storm_falcons', 'relic_quiver', 'mutation_storm_living_lightning', 'evolved_storm_eagles'),
 ('censer', 'relic_trolls_heart', 'mutation_holy_radiant_glory', 'evolved_thurible_of_judgement'),
 ('saints_ray', 'relic_scholars_crown', 'mutation_holy_radiant_glory', 'evolved_eye_of_dawn'),
 ('blight_curse', 'relic_gamblers_bones', 'mutation_blight_blightborn', 'evolved_pestilence'),
 ('plague_mire', 'relic_reliquary', 'mutation_blight_blightborn', 'evolved_drowned_fen'),
)
FUSIONS = (     # the fusion, its two parents
 ('unbroken_charge', 'knight_lance', 'iron_bulwark'),
 ('stormward_snares', 'thunder_bell', 'iron_snares'),
 ('frostfire_maelstrom', 'pyre_nova', 'frost_horn'),
 ('the_wild_hunt', 'storm_falcons', 'longbow'),
 ('cathedral_of_dawn', 'censer', 'saints_ray'),
 ('comet_flail', 'spiked_flail', 'fireball'),
)

_LEGAL = []


def legal():
    """Every card a chest can show: each of the 18 evolutions without and (a fusion's parent) with the line that
    keeps its fusion; each of the 6 fusions with each state of its parents (base or evolved) and the closing line
    that state asks (both unevolved: choice_closes_both; one: choice_closes; none: no line). 54 cards."""
    if not _LEGAL:
        parent = {p for _, a, b in FUSIONS for p in (a, b)}; ev = {wpn: (new, st) for wpn, _, st, new in RECIPES}
        for wpn, relic, st, new in RECIPES:
            _LEGAL.append(evolve(new, wpn, relic, st))
            if wpn in parent: _LEGAL.append(evolve(new, wpn, relic, st, K('run.chest.choice_keeps_fusion', weapon=N(new))))
        for f, a, b in FUSIONS:
            for ea in (False, True):
                for eb in (False, True):
                    last = (K('run.chest.choice_closes_both', weapon_a=N(a), weapon_b=N(b)) if not (ea or eb) else None if ea and eb
                            else K('run.chest.choice_closes', weapon=N(b if ea else a)))
                    _LEGAL.append(fuse(f, ev[a][0] if ea else a, ev[b][0] if eb else b, (ev[a][1], ev[b][1]), last))
    return _LEGAL


def together(a, b):
    """True where two cards can stand in one chest: two different changes, and no evolution of a weapon beside a
    fusion that uses its evolved form."""
    return a['change'] != b['change'] and a['change'] not in b['parents'] and b['change'] not in a['parents']


def is_legal(cards): return all(c.get('change') for c in cards)


def _sets(ranked, n, value, most=10):
    """The legal chest of n that asks the most: among the `most` highest of `ranked` (cards, highest first by
    value()), the n that may stand together with the largest sum. (sum, cards)."""
    top = ranked[:most]; best = (0, None)
    for combo in itertools.combinations(top, n):
        if all(together(a, b) for a, b in itertools.combinations(combo, 2)):
            v = sum(value(c) for c in combo)
            if v > best[0]: best = (v, list(combo))
    return best


def moments():
    e = 'Chest touched, the chest opens, '
    return [
        {'id': 'choice_one_evolution', 'entry': e + 'one evolution ready', 'state': {}, 'ref': R6 + 'UI84-3_m1 - Clean - 852x1846.webp',
         'note': 'EVOLUTION READY: the Sunderlance card (in focus) and Not now with its helper'},
        {'id': 'choice_two_changes', 'entry': e + 'an evolution and a fusion ready', 'state': {}, 'ref': R6 + 'UI84-3_m2 - Clean - 852x1846.webp',
         'note': 'CHOOSE ONE CHANGE: Sunderlance (can still be fused) and Unbroken Charge (neither parent can evolve), Not now'},
        {'id': 'choice_one_fusion', 'entry': e + 'one fusion ready and no evolution', 'state': {},
         'note': 'FUSION READY: the Unbroken Charge card and Not now. Never drawn before'},
        {'id': 'choice_closes_lines', 'entry': e + 'a fusion ready whose one parent is already evolved', 'state': {},
         'note': 'The single-parent line: Iron Bulwark can no longer evolve this run. Never drawn before'},
        {'id': 'choice_many_scrolling', 'entry': e + 'three changes ready', 'state': {}, 'ref': R6 + 'UI84-1_m2 - Clean - 1716x917.webp',
         'note': 'Three cards: whole where they fit; where they do not, a list that scrolls with one card cut and Not now '
                 'outside it. Never drawn before'},
    ]


# ------------------------------------------------------------------ one card
# P2C-49 (b): one card alone shows the new weapon at its painted size, square, free on the card's face with its glow.
# The ceiling is the library's named value S.evolve_choice_art (128, 96, 136, 192; live since the fourth stamp).


class Plan:
    """How the cards are laid at one step of the ladder."""
    def __init__(self, S, mode, art_size, gap=None, rule=True, tight=0, small=False, one=False, close=False):
        self.mode, self.art, self.rule, self.tight, self.one = mode, art_size, rule, tight, one
        self.gap = S.pad if gap is None else gap                        # between cards
        # close (P2C-98 (c)): the air between the card's rows stands at the library's least between rows (S.pad_s / 2)
        # and the hair line keeps that much on each side, with the picture and the cut-outs as they were
        self.close = bool(close)
        roomy = mode != 'compact' and not small and not tight and not close
        self.least = mode == 'tall' and not S.is_phone and not roomy    # the hair line's own air is closed too (_foot())
        self.g = S.pad_s * 0.75 if roomy else (S.pad_s / 2, S.pad_s / 4, 0)[tight]      # between a card's rows
        # a mount cut-out beside its line (LR156; `evolution O10`: never under S.slot_min): the least a picture is
        # drawn (S.art_min) on a roomy card, S.slot_min on a compact one
        self.cut = S.slot_min if (tight or small or mode == 'compact') else S.art_min
        self.eq = None                                                  # set by heights() for cards side by side

    def __repr__(self):
        return (f'{self.mode} card, picture {self.art:g} pt, cut-outs {self.cut:g} pt, gap {self.gap:g} pt' +
                ('' if self.rule else ', no hair line') + (f', rows {self.g:g} pt apart' if self.tight or self.close else ''))


def _top(S, c, width, on, P):
    """The rows that say what the change is, as (key, height, maker): kind, name, what it uses, what it does.
    wide: they stand at the picture's right. compact: the badge and the name share a row and the picture stands
    beside what the change uses."""
    al = 'center' if P.mode == 'tall' else 'left'
    bh = w.badge_h(S); bw = w._badge_w(S, c['badge'], True)
    name = ln(c['name'], 'head', on, 'gold', lines=2)                # N6, G2R-13a point 8: a name on an offer card is `head`
    uses = ln(c['uses'], 'small', on, 'bold', LINES['uses'])
    rows = []
    if P.mode == 'compact':
        nw = width - bw - S.pad_s; nh = name.h(S, nw)

        def head(b):
            return [w.badge(S, b.left(bw), c['badge'], gold=True, valign='center', name='kind badge'),
                    name.make(S, Box(b.x + bw + S.pad_s, b.y, nw, b.h), on=on, align='left', name='new weapon')]
        rows.append(('head', max(bh, nh), head))
        rows.append(('uses',) + art_row(S, c['uses'], [c['art']], width, on, 'bold', role='small', lines=LINES['uses'], side=P.art, align='left', name='what it uses'))
    else:
        if P.mode == 'wide': rows.append(('badge', bh, lambda b: w.badge(S, b, c['badge'], gold=True, name='kind badge')))
        rows.append(('name',) + line_row(S, name, width, on, al, 'new weapon'))
        rows.append(('uses',) + line_row(S, uses, width, on, al, 'what it uses'))
    rows.append(('desc',) + line_row(S, ln(c['desc'], 'body', on, lines=LINES['desc'], style='text'), width, on, al, 'what it does'))
    return rows


def _foot(S, c, width, on, P, over=False):
    """The rows that say what the change costs or keeps, the card's whole width: the mount cue with its cut-outs
    (LR156), then under a hair line the line that closes or keeps a path (LR156: 14 pt, its own space).
    wide: the cut-outs stand under the card's picture and the cue's words under the words above them.
    over: the cut-outs stand over the cue's words (cards side by side all lay the cue one way)."""
    al = 'left' if P.mode == 'compact' else 'center'
    rows = [('mount',) + art_row(S, c['mount'], c['cuts'], width, on, 'gold', role='small', lines=LINES['mount'], side=P.cut, align=al, name='mount cue',
                                 stacks='always' if over else True, col=(P.art, S.pad) if P.mode == 'wide' else None)]
    # one line, or two where a change both closes an evolution and closes another fusion (RULINGS-G2 G2R-3 (3): the
    # second, run.chest.choice_closes_fusion, stands under the first in the same room and style, 2 lines)
    lasts = list(c['last']) if isinstance(c['last'], (list, tuple)) else [c['last']] if c['last'] else []
    if lasts and P.rule:
        # P2C-98 (c), the iPad and the computer: with the rows' air at its least the hair line keeps that air on each
        # side and none of its own (its row is the line, 1 pt)
        rows.append(('rule',) + ((1, rule_row(S, width)[1]) if P.least else rule_row(S, width)))
    for i, k in enumerate(lasts):
        n = 2 if k.ref == FUSED else LINES['last']
        rows.append(('last2' if i else 'last',) + line_row(S, ln(k, 'small', on, 'bold', n), width, on, al,
                                                         'what else it closes' if i else 'what it closes or keeps'))
    return rows


def frame_in(S):
    """From the card's edge to what it holds: clear of the band of the kit's frame (dk.widgets.card_in, RULINGS-G2 G2R-6)."""
    return w.card_in(S, FRAME)


def _keyed(S, c, width, P, over=False):
    on = on_of(FRAME); inner = width - 2 * frame_in(S)
    return _top(S, c, inner - P.art - S.pad if P.mode == 'wide' else inner, on, P), _foot(S, c, inner, on, P, over)


def equal(S, cards, width, P):
    """Cards side by side read as one table: each row is as high as the highest of its kind, so name stands beside
    name and the last line beside the last line, and the mount cue is laid one way on all of them. Gives
    {row key: height, 'over': the cue's cut-outs stand over its words}. Raises Unfit as the rows do."""
    per = [_keyed(S, c, width, P) for c in cards]
    over = any(getattr(mk, 'stacked', False) for _, ft in per for k, _, mk in ft if k == 'mount')
    if over: per = [_keyed(S, c, width, P, True) for c in cards]
    eq = {'over': over}
    for top, ft in per:
        for k, h, _ in top + ft: eq[k] = max(eq.get(k, 0), h)
    return eq


_TOP = ('head', 'badge', 'name', 'uses', 'desc')
_FOOT = ('mount', 'rule', 'last', 'last2')


def _even(rows, order, eq):
    """The rows as (height, maker). With eq: every key of `order` that any card has, at the shared height, each
    row's own words at the top of it; a row this card does not have is left empty."""
    if not eq: return [(h, mk) for _, h, mk in rows]
    have = {k: (h, mk) for k, h, mk in rows}; out = []
    for k in order:
        if k not in eq: continue
        if k in have:
            h, mk = have[k]
            out.append((eq[k], lambda b, h=h, mk=mk: mk(b.top(h))))
        else:
            out.append((eq[k], lambda b: []))
    return out


def _parts(S, c, width, P):
    """(top rows, foot rows, the height the two take with the picture) for a card `width` wide."""
    eq = P.eq
    top, ft = _keyed(S, c, width, P, bool(eq and eq['over']))
    top, ft = _even(top, _TOP, eq), _even(ft, _FOOT, eq)
    th = rows_h(top, P.g)
    if P.mode == 'wide': th = max(P.art, th)
    if P.mode == 'tall': th += P.art + P.g
    return top, ft, th + P.g + rows_h(ft, P.g)


def card_h(S, c, width, P):
    return r05(2 * frame_in(S) + _parts(S, c, width, P)[2] + 0.249)


def card(S, box, c, P, focus=False, state=None):
    """One choice: a tapped card. wide: the picture left, the words that say what it is at its right, the mount cue
    and the last line under both (as Round 6 UI84-3 painted it). tall: the picture on top. compact: see _top."""
    e = w.card(S, box, frame=FRAME, tapped=True, focus=focus, state=state, label=c['name'].text)
    inner = e.inner
    top, ft, _ = _parts(S, c, box.w, P)
    up, low = inner.cut_top(inner.h - rows_h(ft, P.g) - P.g, P.g)
    if P.mode == 'wide':
        a, tb = up.cut_left(P.art, S.pad)
        kids = [picture(a.centre(h=P.art), art.path(c['art'], S=S, box=a), name='new weapon art', fit='contain')]
        kids += stack(tb, top, gap=P.g)
    elif P.mode == 'tall':
        a, tb = up.cut_top(up.h - rows_h(top, P.g) - P.g, P.g)
        if P.one: a = a.centre(w=min(a.w, P.art), h=min(a.h, P.art))       # one card alone: the picture is square (P2C-49 (b))
        else: a = Box(a.x, a.y, a.w, min(a.h, P.art))                       # the cards of one view share one picture size (P2C-49 (a)) and one
                                                                            # top line: where their rows are not level the air lies under the picture
        kids = [picture(a, art.path(c['art'], S=S, box=a), name='new weapon art', fit='contain'),
                w.badge(S, inner, c['badge'], gold=True, name='kind badge')]
        kids += stack(tb, top, valign='bottom', gap=P.g)
    else:
        kids = stack(up, top, valign='top', gap=P.g)
    if P.one and P.mode != 'compact': kids[0]['effect'] = 'glow_gold_soft'   # its glow (P2C-49 (b)); no well
    kids += stack(low, ft, valign='bottom', gap=P.g)
    nest(e, kids)
    return e


# ------------------------------------------------------------------ the fit
def _steps(a, b, step):
    out = []; v = a
    while v > b: out.append(v); v -= step
    return out + [b]


def two_art(S):
    """The most the new weapon's picture stands at on two or more whole cards where it stands over the words (the
    iPad and the computer): what one card alone shows (S.evolve_choice_art: 136, 192). P2C-115 (a), which amends
    P2C-49 (c) (it named S.card_well: 88, 104)."""
    return S.evolve_choice_art


def ladders(S, across, n=2, whole=False):
    """The ways a set of cards is laid, best first (RULINGS-3 T1 (3), then this screen's own steps), in three
    groups: the roomy card; the compact card (phones); the tight card, tried only when the screen's furniture has
    given all it can.
    Phones, the roomy card: the gap closes down to S.pad_min, then the picture comes down from S.card_well to
    S.art_min, then the mount cut-outs to S.slot_min.
    The iPad and the computer, where the picture stands over the words (P2C-98 (c)): the gap; then the air between
    the card's rows and beside its hair line closes to the library's least between rows (S.pad_s / 2); then the
    picture gives way, down to S.art_min; then the cut-outs to S.slot_min; then the rows close further (P2C-54 (d)).
    One card alone (P2C-49 (b)): the picture starts at its painted size (S.evolve_choice_art); on the phones it
    gives way first, down to S.card_well, then the steps above. On the iPad and the computer it takes the order of a
    card of two (P2C-115 (c)): the air closes, the card widens (whole_step()), then the picture gives way. Upright phone: the picture at the card's leading
    side; the three wide shapes: across the card's top.
    whole: two or more cards that stand whole (order(), whole()): on the iPad and the computer their picture starts
    at two_art(S); in a list that scrolls and beside a list of closed rows it starts at S.card_well (P2C-49 (c))."""
    one = n == 1
    tall = (across and not S.is_phone) or (one and not S.is_upright)
    mode = 'tall' if tall else 'wide'; best = S.card_well
    if tall and not S.is_phone:
        top = S.evolve_choice_art if one else two_art(S) if whole else best
        gaps = [S.pad] if one else _steps(S.pad, S.pad_min, 1)
        roomy = [Plan(S, mode, top, g, one=one) for g in gaps]
        roomy += [Plan(S, mode, a, gaps[-1] if a >= best else S.pad_min, one=one, close=True) for a in _steps(top, S.art_min, S.pad_s / 2)]
        roomy += [Plan(S, mode, S.art_min, S.pad_min, small=True, tight=t, one=one) for t in (0, 1, 2)]
    else:
        roomy = [Plan(S, mode, a, one=True) for a in _steps(S.evolve_choice_art, best, S.pad_s / 2)][:-1] if one else []
        roomy += [Plan(S, mode, best, g, one=one) for g in (_steps(S.pad, S.pad_min, 1) if not one else [S.pad])]
        roomy += [Plan(S, mode, a, S.pad_min, one=one) for a in _steps(best, S.art_min, S.pad_s / 2)][1:]
        roomy += [Plan(S, mode, S.art_min, S.pad_min, small=True, one=one)]
        # P2C-54 (d): the air between a card's rows closes after the gaps and before the hair line goes. The hair line
        # goes last of all, after the furniture has given all it can: it sets the closing line apart (PROPOSAL)
        if tall: roomy += [Plan(S, mode, S.art_min, S.pad_min, small=True, tight=t, one=one) for t in (1, 2)]
    compact = [Plan(S, 'compact', S.art_min, S.pad_min, tight=t, one=one) for t in (0, 1, 2)] if S.is_phone else []
    tight = [Plan(S, 'compact' if S.is_phone else 'tall', S.art_min, S.pad_min, rule=False, small=True, tight=2, one=one)]
    return roomy, compact, tight


def order(S, n):
    """The order of giving up with every card whole (Q5 as P2C-84 (f) amends it), a list of (plans, the furniture's
    variants tried at each): the gap between cards, with the furniture whole; the space over Not now, then the
    helper beside Not now; only then the picture, the cut-outs, the compact card (phones), the air between a card's
    rows; last the hair line. The picture leads the card (the painting): the furniture gives before it does.
    One card alone has no gap: its picture stands at its painted size while the furniture gives.
    The iPad and the computer (P2C-98 (c)): the gap between cards; the space over Not now; the helper beside Not
    now; the rows' air and the hair line's air, to the least; the picture; the cut-outs (ladders())."""
    roomy, compact, tight = ladders(S, _across(S), n, whole=True); vs = variants(S)
    k = 1 if n == 1 else len(_steps(S.pad, S.pad_min, 1))          # the steps before the picture gives way
    if not S.is_phone:      # P2C-98 (c): the furniture has given all it can before the rows' air closes and the picture gives way
        return [(roomy[:k - 1], vs[:1]), (roomy[k - 1:k], vs), (roomy[k:], vs[-1:]), (tight, vs[-1:])]
    return [(roomy[:k - 1], vs[:1]), (roomy[k - 1:], vs), (compact, vs), (tight, vs)]


def upto(plans, Pw):
    """P2C-49 (a): the steps a chest may take in a cell whose form the count fixed at Pw: every step before Pw of
    the same card form, then Pw. The form, the width and the furniture are the cell's; the picture, the cut-outs,
    the gaps and the hair line are what this chest's words leave."""
    out = []
    for P in plans:
        if P.mode == Pw.mode: out.append(copy.copy(P))
        if _pk(P) == _pk(Pw): return out
    return [copy.copy(Pw)]


def ladder(S, across):
    """Every way, best first: what a list that scrolls is laid with."""
    roomy, compact, tight = ladders(S, across)
    return roomy + compact + tight


def card_w(S, room, n, across, gap):
    """A card's width: the library's named values read off the painting (P2-31, `evolution O11`): one card
    alone, or each of two or more; never more than the room gives."""
    ts = S.text_scale                     # PROPOSAL: the card grows with the Text size, as its words do (third list 22 (e)'s way)
    if railed(S): return room.w           # P2C-22: the sideways phone's choices are rows, as wide as the room beside the rail
    if not across or n == 1: return min(room.w, named(S, 'evolve_choice_w') * ts)
    return min((room.w - gap * (n - 1)) / n, named(S, 'evolve_choice_w2') * ts)


def heights(S, cards, cw, P, even=False):
    """Each card's height at that width, or None when a line of words cannot be held in its plan lines.
    even: the cards stand side by side and share their row heights (equal()); the plan keeps them in P.eq."""
    try:
        P.eq = equal(S, cards, cw, P) if even and len(cards) > 1 else None
        return [card_h(S, c, cw, P) for c in cards]
    except Unfit:
        P.eq = None
        return None


def _evens(across, n):
    """Cards side by side are first tried with their rows level, then each with its own heights (less high)."""
    return (True, False) if across and n > 1 else (False,)


GAP_MOST = 16   # P2C-40: on the upright phone the gaps (head to card, card to card, card to Not now) share the free room up to 16 pt each


def spread(S, room, low, cards_h, n, gap):
    """P2C-40, the upright phone: (the first card's top, the gap) where the head's foot, the cards and Not now share
    the free room in equal gaps, up to GAP_MOST each; what is left lies over Not now. No card grows. None where
    the equal gap would be under the plan's own gap (the count's arrangement then stands as it is).
    room: the cards' room as the count has it (it starts S.pad under the head's plate); low: from the room's foot
    down to Not now's top."""
    top = room.y - S.pad; free = room.y1 + low - top - cards_h
    g = min(GAP_MOST, int(free / (n + 1) * 2) / 2)
    return (top + g, g) if g >= gap else None


def fit_whole(S, room, cards, across, plans, low=None, cw=None):
    """Boxes that show every card whole in the room, and the plan that did it; None when none of the plans fits.
    low (the upright phone, P2C-40): the pt from the room's foot to Not now's top; the gaps are then spread().
    cw: the cards' width where the cell's count fixed it (whole_step())."""
    n = len(cards); fixed = cw
    # Cards side by side keep their rows level while the picture stands at S.card_well or more: a picture a step
    # larger is not worth name beside name (the ceiling over S.card_well is two_art()'s). Under that, as before: at
    # each step level first, then each card with its own heights.
    level = [(P, (True,)) for P in plans if P.art >= S.card_well] if across and n > 1 else []
    for P, evens in level + [(P, _evens(across, n)) for P in plans]:
        for even in evens:
            cw = fixed if fixed is not None else r05(card_w(S, room, n, across, P.gap) - 0.249)
            hs = heights(S, cards, cw, P, even)
            if not hs: continue
            if across:
                h = max(hs)
                if h > room.h: continue
                x = r05(room.cx - (n * cw + (n - 1) * P.gap) / 2); y = r05(room.y + (room.h - h) / 2)
                return [Box(x + i * (cw + P.gap), y, cw, h) for i in range(n)], P
            total = sum(hs) + P.gap * (n - 1)
            if total > room.h: continue
            y = r05(room.y + (room.h - total) / 2); cells = []; g = P.gap; P.spread = None
            sp = spread(S, room, low, sum(hs), n, P.gap) if low is not None and n > 1 else None
            if sp: y, g = sp; P.spread = g
            if low is not None and n == 1:      # P2C-49 (d): one card alone, centred between the head's foot and Not now's top
                y = r05((room.y - S.pad + room.y1 + low - total) / 2)
            for h in hs: cells.append(Box(r05(room.cx - cw / 2), y, cw, h)); y += h + g
            return cells, P
    return None


# ------------------------------------------------------------------ the cell's fixed cure (P2C part C, lesson 5)
# A cure is fixed per shape and Text size by the count over every legal case, never by the cards of one chest. So the
# step of the order a chest is laid at is the first at which the legal chest that asks the most holds; every chest of
# the same number of changes then stands at that step. What still differs between two chests is what their own words
# ask: a card's height, and the air that is left.
_HS = {}
_ROOM = {}
_STEP = {}
_OSTEP = {}


def _pk(P): return (P.mode, P.art, P.gap, P.rule, P.tight, P.g, P.cut)


def legal_h(S, cw, P):
    """[(height, card)] of every legal card whole at that width and plan, the highest first; None where a line of
    one of them cannot be held."""
    k = (S.name, S.text_scale, cw) + _pk(P)
    if k not in _HS:
        out = []
        for c in legal():
            hs = heights(S, [c], cw, P)
            if not hs: out = None; break
            out.append((hs[0], c))
        _HS[k] = sorted(out, key=lambda t: -t[0]) if out else None
    return _HS[k]


def worst_whole(S, cw, P, n, across):
    """The height the legal chest of n that asks the most takes with every card whole, at that width and plan.
    None: a line does not hold, or no n legal cards stand together."""
    hs = legal_h(S, cw, P)
    if hs is None: return None
    if across or n == 1: return hs[0][0]
    hd = {id(c): h for h, c in hs}
    total, cs = _sets([c for _, c in hs], n, lambda c: hd[id(c)])
    return total + P.gap * (n - 1) if cs else None


def _room(S, n, v):
    """The cards' room for a chest of n with that variant of the furniture. The head's three words take one size
    (`among`), so the room is the same for every chest of n. None: the furniture does not hold."""
    k = (S.name, S.text_scale, n, v)
    if k not in _ROOM:
        try: _ROOM[k] = furniture(S, legal()[:n], v)[2]
        except Unfit: _ROOM[k] = None
    return _ROOM[k]


def _widths(S, room, n, across, gap):
    """The widths a whole card may take, the named one first (P2-31). On the iPad and the computer a card is drawn
    wider than painted where the legal chest that asks the most does not hold at the named width: a wider card
    wraps less, and the room beside the cards is free. It grows no wider than its share of the room, and one card
    alone no wider than one of two, so a card keeps one look and a line stays short enough to read. PROPOSAL."""
    first = r05(card_w(S, room, n, across, gap) - 0.249)
    if S.is_phone: return [first]
    m = max(n, 2); share = r05((room.w - gap * (m - 1)) / m - 0.249)
    out = [first]; x = first + S.pad
    while x < share: out.append(x); x += S.pad
    if share > first: out.append(share)
    return out


def whole_step(S, n):
    """(variant, plan, card width): how every chest of n changes stands whole on this shape at this Text size. The
    first step of the order at which the legal chest that asks the most holds (lesson 5). None: n changes do not
    stand whole here. The order is the one at the top of this module; on the iPad and the computer the card grows
    wider (_widths()) once the air between its rows is closed and before the picture gives way (P2C-98 (c) for two
    or more, P2C-115 (c) for one alone), and takes the least width that holds. On the phones one card's picture
    gives way down to S.card_well before the card grows wider (P2C-49 (b))."""
    k = (S.name, S.text_scale, n)
    if k in _STEP: return _STEP[k]
    across = _across(S); tries = order(S, n)

    def find():
        for plans, which in tries:
            for P in plans:
                rooms = [(v, _room(S, n, v)) for v in which]; rooms = [(v, r) for v, r in rooms if r]
                if not rooms: continue
                ws = _widths(S, rooms[0][1], n, across, P.gap); high = max(r.h for _, r in rooms)
                if n == 1 and not S.is_phone and whole_step(S, 2):
                    # P2C-49 (e), P2C-54 (a), (b): where two stand whole, one alone is no wider than the larger of
                    # its painted width and a card of two; where they do not, it takes the room it needs
                    cap = max(named(S, 'evolve_choice_w'), whole_step(S, 2)[2])
                    ws = [x for x in ws if x < cap] + [min(cap, max(ws))] if ws[0] < cap else [cap]
                # P2C-115 (c): one card alone takes the order of a card of two: the air closes, then the card grows wider (no wider
                # than a card of two, the cap above), then the picture gives way. Before the air is closed it does not widen.
                if n == 1 and P.art > S.card_well and not P.least: ws = ws[:1]
                # two or more on the iPad and the computer: the card grows wider (P2C-49 (e)) only once the gap, the furniture
                # and the rows' air have given, so before the picture gives way and not before
                if n > 1 and not S.is_phone and P.mode == 'tall' and not P.least: ws = ws[:1]
                if len(ws) > 1 and (worst_whole(S, ws[-1], P, n, across) or high + 1) > high: continue   # not at the widest: not at this plan
                for cw in ws:           # the least width at which it holds
                    need = worst_whole(S, cw, P, n, across)
                    if need is None: continue
                    for v, room in rooms:
                        if need <= room.h and (not across or n * cw + (n - 1) * P.gap <= room.w + 0.5): return v, P, cw
        return None
    _STEP[k] = find()
    return _STEP[k]


def _scroll_plan(S, cw, high, across):
    """A list of whole cards that scrolls: the first plan of the ladder at which every legal card stands whole in
    the window (lesson 5)."""
    for P in ladder(S, across):
        hs = legal_h(S, cw, P)
        if hs and hs[0][0] <= high: return copy.copy(P)
    return None


def _peek(S):
    """The least of a cut card that shows, and the least that is hidden, in a list that scrolls: the least a
    picture is drawn and a pad (PROPOSAL)."""
    return S.art_min + S.pad_s


def _cut_ok(edges, window, peek):
    """True when the window's far edge cuts a card so that `peek` of it shows and `peek` of it is hidden."""
    return any(a + peek <= window <= b - peek for a, b in edges)


SHARE_ROSE = True               # the lead, Dec 2, 5:40 AM MT: where the label rule lifts a foot by a line or more, the rows whole in view share the room
_GROW = None                    # what each of the first rows of a list that scrolls down is given over its words' height (foot_twice() sets it for one lay)


def _grown(hs):
    """The rows' heights with what the whole rows in view share of a foot the label rule lifted (_GROW), else as they are."""
    return [h + (_GROW[i] if i < len(_GROW) else 0) for i, h in enumerate(hs)] if _GROW else hs


def third_holds(lst):
    """P2C-161 (d) at the settled foot of a list of this screen that scrolls down: the card the foot cuts shows a
    third of its height or more (or the least a picture is drawn and a pad, where that is less), and the foot does
    not fall in the gap under a whole card. The cards are the list's own plates (its direct parts); the foot is the
    window's own edge, where the picture is cut (the ring's reach under the last card shows what lies there, as
    scroll_down() counts it), less what settle() took."""
    cards = sorted((e['box'][1], e['box'][1] + e['box'][3]) for e in lst.kids if 'box' in e and str(e.get('name', '')).startswith('card '))
    if not cards: return True
    y0 = cards[0][0]; S = lst.S
    foot = lst.content.h + (lst.b.h - lst.content.h) / 2 - (getattr(lst, 'rise', 0) or 0)
    for a, b in cards:
        a, b = a - y0, b - y0
        if b <= foot + 0.01: continue
        return a < foot and foot - a >= min(_peek(S), (b - a) / 3) - 0.01
    return True


def foot_twice(S, lay, room):
    """P2C-193 (ab), the sliver first, then the third, for a list of this screen that scrolls down. lay(room) lays
    the list in a room and gives what it made (the w.Scroll among it, or alone, or with the plan), or None.
    (1) The window fixes its foot (settle(), asked in end_tail()). (2) Where the foot rose, P2C-161 (d) is read at
    the foot the window took (third_holds): where it holds, both hold, and the list stands as laid, with the
    window's own note. (3) Where it does not, the list is laid again in the room that remains and the window is
    asked once more, FOOT_TURNS turns at most. (4) Where both still do not hold, or the lower room holds no list
    (the open card beside the list shares its room), the sliver rule governs: the last list that stood is drawn and
    the screen says so: its w.Scroll carries .not_both (build() reads it). Returns what lay() made."""
    def lists(got): return [x for x in (got if isinstance(got, (list, tuple)) else [got]) if isinstance(x, w.Scroll)]
    def rise(got): return max([getattr(x, 'rise', 0) or 0 for x in lists(got)] or [0])
    def both(got): return not rise(got) or all(third_holds(x) for x in lists(got))
    def last(got):
        for x in lists(got): x.not_both = True
        return got
    global _GROW
    got = lay(room); ls = lists(got) if got else []
    if SHARE_ROSE and len(ls) == 1 and ls[0].rise and getattr(ls[0], 'label_rise', (0, 0))[0] and getattr(ls[0], 'label_rise', (0, 0))[1] >= 1:
        # the label rule lifted this foot by a line or more: the cards whole in view share what it took, evenly, none
        # more than twice its height, so the window keeps its room and cuts the next card where the trial's foot did
        lst = ls[0]; lab = lst.label_rise; rose = lst.rise
        cs = sorted((e['box'][1], e['box'][1] + e['box'][3]) for e in lst.kids if 'box' in e and str(e.get('name', '')).startswith('card '))
        foot = cs[0][0] + lst.content.h + (lst.b.h - lst.content.h) / 2 - rose if cs else 0
        whole = [b - a for a, b in cs if b <= foot + 0.01]; n = len(whole)
        if n and rose / n <= min(whole):
            each = int(rose / n * 2) / 2; _GROW = [each] * n; _GROW[-1] += rose - each * n
            try: g2 = lay(room)
            finally: _GROW = None
            l2 = lists(g2) if g2 else []
            if len(l2) == 1 and not l2[0].rise:
                # what a grown card holds stands in its middle: half of what the card was given over it, half under it
                grown = [e for e in l2[0].kids if 'box' in e and str(e.get('name', '')).startswith('card ')][:n]
                for e, more in zip(grown, [each] * (n - 1) + [each + rose - each * n]):
                    for k in e.get('children') or []:
                        if isinstance(k, dict) and 'box' in k and k['box'][3] < e['box'][3] - more - 0.01:
                            k['box'] = [k['box'][0], k['box'][1] + int(more) / 2, k['box'][2], k['box'][3]]
                note = (f'{w.LABEL_ROSE} {lab[0]:g} BY {lab[1]}: read at the trial window in the whole room ({room.h:g}), where the foot would part one label '
                        f'between its lines and stand {rose:g} higher over bare floor; the {n} cards whole in view share that {rose:g} evenly, so the window '
                        'keeps its room and its foot cuts the next card where the trial\'s foot did (the lead, Dec 2, 5:40 AM MT)')
                el = l2[0].element
                def element(*a, **k):
                    e = el(*a, **k); e['note'] = (e['note'] + ' | ' if e.get('note') else '') + note; return e
                l2[0].element = element
                return g2
    for turn in range(FOOT_TURNS):
        if not got or both(got): return got
        room = Box(room.x, room.y, room.w, room.h - rise(got))
        nxt = lay(room)
        if not nxt: return last(got)
        got = nxt
    return got if not got or both(got) else last(got)


def scroll_down(S, room, cards):
    """Upright phone: the cards one under the other in a list that scrolls, one card cut at the window's foot."""
    lst = w.Scroll(S, room, ring=True, name='ready changes'); peek = _peek(S); pick = None; plans = ladder(S, False)
    if is_legal(cards):                 # the card's form is the cell's, by the highest legal card (lesson 5, P2C-49 (a))
        Pw = _scroll_plan(S, lst.content.w, lst.content.h, False); plans = upto(plans, Pw) if Pw else []
    for P in plans:
        hs = heights(S, cards, lst.content.w, P)
        if not hs or hs[0] > lst.content.h: continue
        y = 0; edges = []
        for h in hs: edges.append((y, y + h)); y += h + P.gap
        pick = pick or (P, edges)
        if _cut_ok(edges, room.h - lst.ring, peek): pick = (P, edges); break
    if not pick: return None
    P, edges = pick
    for i, ((a, b), c) in enumerate(zip(edges, cards)):
        lst.add(card(S, Box(0, a, lst.content.w, b - a), c, P, focus=S.shows_focus and i == 0))
    end_tail(S, lst)                    # P2C-193 (e): the end stop's top cuts no letters
    return lst, P


def scroll_across(S, room, cards):
    """The other shapes: the cards side by side in the library's row that scrolls across (w.Scroll, across=True), the
    last card in view cut. No bar is drawn across (SCHEMA.md section 2); the cut card is the sign. The cards are as narrow as their height allows,
    so that as many as can be are in view."""
    n = len(cards); peek = _peek(S); best = None; rr = w.ring_reach(S)       # the window keeps the focus ring's reach free
    if is_legal(cards):                 # the width and the form are the cell's: by the highest legal card, not by this chest (lesson 5)
        for P in ladder(S, True):
            lo = r05((room.w - 2 * P.gap - peek) / 2); hi = room.w - P.gap - peek
            if not S.is_phone: lo = min(lo, named(S, 'evolve_choice_w2')); hi = max(lo, hi)
            cw = lo
            while cw <= hi + 0.01 and (best is None or cw < best[0] - 0.01):
                lh = legal_h(S, cw, P); edges = [(i * (cw + P.gap), i * (cw + P.gap) + cw) for i in range(n)]
                if lh and lh[0][0] <= room.h - 2 * rr and _cut_ok(edges, room.w - rr, peek): best = (cw, P); break
                cw += S.pad_s
            if best and best[0] <= lo + 0.01: break
        if not best: return None
        cw, Pw = best; hs = None
        for P in upto(ladder(S, True), Pw):                 # the width is the cell's; the picture and the gaps are this chest's (P2C-49 (a))
            for even in (True, False):                      # the rows level where that holds, else each card's own
                hs = heights(S, cards, cw, P, even)
                if hs and max(hs) <= room.h - 2 * rr: break
                hs = None
            if hs: break
        if not hs: return None
        h = max(hs); y = r05((room.h - 2 * rr - h) / 2)
        lst = w.Scroll(S, room, across=True, content_w=r05(n * cw + (n - 1) * P.gap) + 2 * rr, ring=True, name='ready changes')
        for i, c in enumerate(cards):
            lst.add(card(S, Box(i * (cw + P.gap), y, cw, h), c, P, focus=S.shows_focus and i == 0))
        return lst, P
    for P in ladder(S, True):
        lo = r05((room.w - 2 * P.gap - peek) / 2)                    # two whole cards and a cut one
        hi = room.w - P.gap - peek                                    # one whole card and a cut one
        # iPad and computer: a card keeps a card's named width where that fits the height; a card too high at that
        # width (the reserve line of G2R-3 under another, at 150%) is drawn wider, so its lines wrap less
        if not S.is_phone: lo = min(lo, named(S, 'evolve_choice_w2')); hi = max(lo, hi)
        for even in _evens(True, n):
            cw = lo; found = False
            while cw <= hi + 0.01:
                hs = heights(S, cards, cw, P, even)
                edges = [(i * (cw + P.gap), i * (cw + P.gap) + cw) for i in range(n)]
                if hs and max(hs) <= room.h - 2 * rr and _cut_ok(edges, room.w - rr, peek):
                    if best is None or cw < best[0] - 0.01: best = (cw, max(hs), P, even)
                    found = True; break
                cw += S.pad_s
            if found: break
    if not best: return None
    cw, h, P, even = best; y = r05((room.h - 2 * rr - h) / 2)
    heights(S, cards, cw, P, even)                                    # the plan's shared rows are those of the pick
    lst = w.Scroll(S, room, across=True, content_w=r05(n * cw + (n - 1) * P.gap) + 2 * w.ring_reach(S), ring=True, name='ready changes')
    for i, c in enumerate(cards):
        lst.add(card(S, Box(i * (cw + P.gap), y, cw, h), c, P, focus=S.shows_focus and i == 0))
    return lst, P


# ------------------------------------------------------------------ one open (PROPOSAL)
# Where two cards do not stand whole (R27) after T1 (3)'s order and this screen's own steps, the choices are shown
# one open, as the Level up is in the same cells (third corrections list 22 (f); fourth list 22 (c), (d)): every
# choice stays on the screen with its picture, its kind and its name; the one in focus also shows what it uses,
# what it does, the mount cue and the line that closes or keeps a path. The first is open when the screen arrives.
# A tap on a closed choice opens it; a tap on the open one takes it; with a controller or keys, moving the focus
# opens and confirm takes. Nothing scrolls, no word is smaller. PROPOSAL: a new rule of play on this screen, the
# lead's to rule (mailed 1:59 AM MT, Dec 1).
def _closed(S, c, width, on, P):
    """The row every choice shows, open or closed: the picture | the kind over the name. (height, maker)."""
    pic = P.art; tw = width - pic - S.pad_s; bh = w.badge_h(S)
    name = held(S, ln(c['name'], 'head', on, 'gold', lines=2), tw); nh = name.h(S, tw)
    h = max(pic, bh + P.g + nh)

    def make(b):
        a, t = b.cut_left(pic, S.pad_s); col = t.centre(h=bh + P.g + nh)
        return [picture(a.centre(h=pic), art.path(c['art'], S=S, box=a), name='new weapon art', fit='contain'),
                w.badge(S, col.top(bh), c['badge'], gold=True, align='left', name='kind badge'),
                name.make(S, col.bottom(nh), on=on, align='left', name='new weapon')]
    return h, make


def _opened(S, c, width, on, P):
    """What the open choice adds under its row, the card's whole width: a hair line, what it uses, what it does,
    then the mount cue and the last line as on the whole card. Rows of (height, maker)."""
    rows = [rule_row(S, width)] if P.rule else []
    rows.append(line_row(S, ln(c['uses'], 'small', on, 'bold', LINES['uses']), width, on, 'left', 'what it uses'))
    rows.append(line_row(S, ln(c['desc'], 'body', on, lines=LINES['desc'], style='text'), width, on, 'left', 'what it does'))
    return rows + [(h, mk) for _, h, mk in _foot(S, c, width, on, P)]


def _open_h(S, c, cw, P, opened):
    on = on_of(FRAME); iw = cw - 2 * frame_in(S)
    h = _closed(S, c, iw, on, P)[0]
    if opened: h += P.g + rows_h(_opened(S, c, iw, on, P), P.g)
    return r05(2 * frame_in(S) + h + 0.249)


def open_card(S, box, c, P, opened, focus=False, rim=None):
    """A choice of a screen shown one open: closed (its row alone) or open (its row and its words). The one in
    focus wears the chosen rim (rim; left out: the open one)."""
    on = on_of(FRAME); rim = opened if rim is None else rim
    e = w.card(S, box, frame=FRAME, tapped=True, focus=focus, state='selected' if rim else None, label=c['name'].text)
    inner = e.inner; h, mk = _closed(S, c, inner.w, on, P)
    kids = mk(inner.top(h))
    if opened: kids += stack(Box(inner.x, inner.y + h + P.g, inner.w, inner.h - h - P.g), _opened(S, c, inner.w, on, P), valign='top', gap=P.g)
    nest(e, kids)
    return e


def _open_plans(S):
    """What a screen shown one open gives up, in order: the gap between the choices (T1 (3)), the air between a
    choice's rows, then the hair lines (P2C-54 (d)). The picture is S.art_min from the start (a closed row is a list's row)."""
    return ([Plan(S, 'compact', S.art_min, g) for g in (S.pad, S.pad_min)] + [Plan(S, 'compact', S.art_min, S.pad_min, tight=t) for t in (1, 2)] +
            [Plan(S, 'compact', S.art_min, S.pad_min, rule=False, tight=2)])


def open_column(S, room, cards, P, scroll=False, low=None, must=False):
    """The upright phone (fourth list 22 (c)'s way): the choices one under the other, the page's width, the first
    open. The block is as high as the highest it becomes with any one of them open, so Not now and the head never
    move and a choice that opens covers the place its closed row stood in.
    scroll (three choices or more, R27): the same column in a list that scrolls, the open choice whole in its
    window and the next one showing cut. Elements, or None when it does not hold.
    low (P2C-40): the pt from the room's foot to Not now's top; the gaps of a column that does not scroll are spread()."""
    n = len(cards); cw = r05(card_w(S, room, n, False, P.gap) - 0.249); lst = None; g = P.gap; P.spread = None
    if scroll:
        lst = w.Scroll(S, Box(r05(room.cx - cw / 2), room.y, cw, room.h), ring=True, name='ready changes'); cw = lst.content.w
    try:
        closed = _grown([_open_h(S, c, cw, P, False) for c in cards]); opened = [_open_h(S, c, cw, P, True) for c in cards]
    except Unfit:
        return None
    total = max(sum(closed) - closed[i] + opened[i] for i in range(n)) + P.gap * (n - 1)
    if scroll:
        if max(opened) + P.gap + S.slot_min > lst.content.h: return None      # the open choice whole and a cut of the next in view
        if total <= lst.content.h and not must: return None                   # it holds whole: no list
        y = 0; x = 0
    else:
        if total > room.h: return None
        y = r05(room.y + (room.h - total) / 2); x = r05(room.cx - cw / 2)
        sp = spread(S, room, low, total - P.gap * (n - 1), n, P.gap) if low is not None else None
        if sp: y, g = sp; P.spread = g
    out = []
    for i, c in enumerate(cards):
        h = opened[i] if i == 0 else closed[i]
        out.append(open_card(S, Box(x, y, cw, h), c, P, i == 0, focus=S.shows_focus and i == 0)); y += h + g
    if not scroll: return out
    for e in out: lst.add(e)
    end_tail(S, lst)                    # P2C-193 (e)
    return [lst]


def open_halves(S, room, cards, P, scroll=False, must=False):
    """A wide shape (fourth list 22 (d)'s way): two halves. Left: the choices closed, one under the other; they never
    move; the one in focus wears the chosen rim. Right: the choice in focus whole, as the card of this screen.
    scroll (three choices or more, R27): the left half is a list that scrolls. Elements, or None when it does not hold."""
    n = len(cards); on = on_of(FRAME); fi = frame_in(S)
    lw = _list_w(S, P)                           # one width for the shape and the Text size, never by the choices of one chest
    if scroll: lw += 2 * (w.ring_reach(S) + S.scroll_w)
    rw = r05(min(room.w - lw - S.pad, named(S, 'evolve_choice_w') * S.text_scale) - 0.249)
    x = r05(room.cx - (lw + S.pad + rw) / 2); lst = None; cw = lw
    if scroll:
        lst = w.Scroll(S, Box(x, room.y, lw, room.h), ring=True, name='ready changes'); cw = lst.content.w
    try:
        closed = _grown([_open_h(S, c, cw, P, False) for c in cards])
    except Unfit:
        return None
    lh = sum(closed) + P.gap * (n - 1)
    if not scroll and lh > room.h: return None
    if scroll and not must and (lh <= lst.content.h or not _cut_ok([(0, 0)] + _edges(closed, P.gap), lst.content.h, min(_peek(S), min(closed) / 3))): return None
    # the whole card at the right: one plan for every choice of the chest, so the card keeps its form as the focus
    # moves; the count (lesson 5): the fullest legal card holds there at the last step
    roomy, _, tight = ladders(S, True, 2); pick = None       # a card among two or more (P2C-49 (c)): the picture from S.card_well
    if is_legal(cards):
        lh_ = legal_h(S, rw, (roomy + tight)[-1])
        if not lh_ or lh_[0][0] > room.h: return None
    for Q in roomy + tight:
        Q = copy.copy(Q)
        hs = [heights(S, [c], rw, Q) for c in cards]
        if all(hs) and max(h[0] for h in hs) <= room.h: pick = (Q, [h[0] for h in hs]); break
    if not pick: return None
    Q, hs = pick; high = room.h if scroll else max(lh, max(hs))
    y = r05(room.y + (room.h - high) / 2); out = []; yy = 0 if scroll else y
    for i, c in enumerate(cards):
        out.append(open_card(S, Box(0 if scroll else x, yy, cw, closed[i]), c, P, False, focus=S.shows_focus and i == 0, rim=i == 0))
        yy += closed[i] + P.gap
    if scroll:
        for e in out: lst.add(e)
        end_tail(S, lst)                # P2C-193 (e)
        out = [lst]
    out.append(card(S, Box(x + lw + S.pad, r05(room.y + (room.h - hs[0]) / 2) if scroll else y, rw, hs[0]), cards[0], Q, state='selected'))
    P.whole = Q
    return out


_LIST = {}


def _new_names():
    """Every new weapon of the catalogue: the eighteen evolved weapons and the six fusions (the text file's cards)."""
    from dk import strings
    out = []
    for k in strings.keys():
        for pre in ('card.evolved.', 'card.fusion.'):
            if k.startswith(pre) and k.endswith('.desc'): out.append(k[len(pre):-len('.desc')])
    return out


def _list_w(S, P):
    """The closed list's width on the sideways phone: the least that holds every new weapon's name of the catalogue
    on two lines beside its picture and the widest kind badge. One width for the shape and the Text size, never by
    the choices of one chest (P2C-22; the Level up's list is fixed the same way)."""
    k = (S.name, S.text_scale, P.art)
    if k not in _LIST:
        on = on_of(FRAME); fi = frame_in(S); lw = 2 * fi + P.art + S.pad_s
        tw = max(w._badge_w(S, K(b), True) for b in ('run.chest.choice_badge_evolve', 'run.chest.choice_badge_fuse'))
        names = [ln(N(i), 'head', on, 'gold', lines=2) for i in _new_names()]
        while tw < S.box.w / 2:
            if all(nm.need(S, tw) <= nm.cap(S) and nm.word_fits(S, tw) for nm in names): break
            tw += 0.5
        _LIST[k] = r05(lw + tw + 0.249)
    return _LIST[k]


def _pane_rows(S, c, width, on, P):
    """What the pane says of the choice in focus: what it uses, what it does, the mount cue and the last line (the
    open choice's words without the hair line that parts them from its row)."""
    return _opened(S, c, width, on, P)[(1 if P.rule else 0):]


def _pane_worst(S, pw, P):
    """The height the fullest legal choice asks of the pane at that width and plan (a line that does not hold: none holds)."""
    k = ('pane', S.name, S.text_scale, pw) + _pk(P)
    if k not in _HS:
        on = on_of(FRAME); fi = frame_in(S)
        try: _HS[k] = max(r05(2 * fi + rows_h(_pane_rows(S, c, pw - 2 * fi, on, P), P.g) + 0.249) for c in legal())
        except Unfit: _HS[k] = float('inf')
    return _HS[k]


def open_pane(S, room, cards, P, scroll=False, must=False):
    """The sideways phone (P2C-22; P2-38's and fourth list 22 (d)'s way): the choices closed in a list at the left,
    never moving, the one in focus in the chosen rim; between the list and the rail one pane with the words of the
    choice in focus. The pane is as high as the fullest of the choices asks, so it does not change as the focus
    moves. scroll (three choices or more, R27): the list scrolls; the pane does not.
    Elements, or None when it does not hold."""
    n = len(cards); on = on_of(FRAME); fi = frame_in(S)
    lw = _list_w(S, P); pw = r05(room.w - lw - S.pad - 0.249); lst = None; cw = lw
    if pw < lw / 2: return None
    if scroll:
        lw += 2 * (w.ring_reach(S) + S.scroll_w); pw = r05(room.w - lw - S.pad - 0.249)
        lst = w.Scroll(S, Box(room.x, room.y, lw, room.h), ring=True, name='ready changes'); cw = lst.content.w
    try:
        closed = _grown([_open_h(S, c, cw, P, False) for c in cards])
        ph = max(r05(2 * fi + rows_h(_pane_rows(S, c, pw - 2 * fi, on, P), P.g) + 0.249) for c in cards)
    except Unfit:
        return None
    lh = sum(closed) + P.gap * (n - 1)
    if ph > room.h: return None
    if is_legal(cards) and _pane_worst(S, pw, P) > room.h: return None        # every legal choice's words hold in the pane (lesson 5)
    if not scroll and lh > room.h: return None
    if scroll and not must and (lh <= lst.content.h or not _cut_ok(_edges(closed, P.gap), lst.content.h, min(_peek(S), min(closed) / 3))): return None
    out = []; y = 0 if scroll else room.y
    for i, c in enumerate(cards):
        out.append(open_card(S, Box(0 if scroll else room.x, y, cw, closed[i]), c, P, False, focus=S.shows_focus and i == 0, rim=i == 0))
        y += closed[i] + P.gap
    if scroll:
        for e in out: lst.add(e)
        end_tail(S, lst)                # P2C-193 (e)
        out = [lst]
    pane = w.card(S, Box(room.x + lw + S.pad, room.y, pw, ph), frame=FRAME, tapped=False, state='selected', label=cards[0]['name'].text)
    nest(pane, stack(pane.inner, _pane_rows(S, cards[0], pane.inner.w, on, P), valign='top', gap=P.g))
    return out + [pane]


def _edges(hs, gap):
    out = []; y = 0
    for h in hs: out.append((y, y + h)); y += h + gap
    return out


# ------------------------------------------------------------------ Not now
def _not_now_step(S):
    """The step of `second`'s ladder NOT NOW's word takes on this shape, one for the three Text sizes (P2C-88 (f)).
    SHARED S10 has `second` at 52 / 28, 52 / 28, 68 / 30, 90 / 45: the iPad and the computer take that full word
    (MEASURED 10:27 AM MT, Dec 1, over the 54 legal cards: no cell of the two shapes changes by it). On the sideways
    phone the plate stands on the rail (P2C-5), so the word takes the largest step whose plate the rail holds. On the
    upright phone the word keeps the ladder's least step: F. MEASURED 10:28 AM MT, Dec 1: at the next step up the
    plate is 150 pt and none of the 90 legal pairs holds at 150% Text size, where NOT NOW shares its row with the
    helper's three lines."""
    if S.name == 'upright_phone': return -1
    if S.rail_w:
        n = len(w.button_sizes(S, 'second', None))
        return next((i for i in range(n) if w.button_w(S, K('run.chest.not_now'), 'second', i=i) <= S.rail_w), -1)
    return 0


def _not_now_w(S):
    """NOT NOW is `second`, as wide as its word asks between the plate's rivets (G2R-13 point 16) at the step
    _not_now_step() names."""
    return max(S.main_min_w, w.button_w(S, K('run.chest.not_now'), 'second', i=_not_now_step(S)))


def _helper(S): return ln(K('run.chest.not_now_helper'), 'small', 'dark', 'dim', 2)


def _row_gap(S, width):
    """The space between Not now and the helper beside it in a row that wide: S.pad, less what the helper's lines ask."""
    bw = _not_now_w(S); helper = _helper(S); gap = S.pad
    while gap > S.pad_s / 2 and helper.need(S, width - bw - gap) > helper.cap(S): gap -= 0.5
    return gap


def not_now_row(S, row, align='center'):
    """Not now with its helper at its right, on one row (a larger Text size, where the height is needed).
    Returns (elements, the row's height, its box)."""
    bw = _not_now_w(S); helper = _helper(S)
    # P2C-88: NOT NOW in capitals is a wider plate. Where the helper's lines do not hold beside it, the space between
    # the plate and the helper closes by what the lines ask, to no less than S.pad_s / 2 (under the plate the helper
    # stands S.pad_s / 4 off). MEASURED 6:20 AM MT, Dec 1: upright phone at 150%, plate 135, the helper's 3 lines ask
    # 219 of a row of 361: 7 pt for S.pad (12). On the kit as loaded (MEASURED 1:46 PM MT, Dec 1): plate 132, 10 pt for 12.
    # Accepted, P2C-98 (a) (R4: never under 4).
    gap = _row_gap(S, row.w)
    hw = min(helper.width(S), row.w - bw - gap)
    if hw < helper.width(S):                              # two lines or more: as narrow as they stay
        def need(v): return helper.need(S, v)
        while hw - S.pad_s > S.main_min_w and need(hw - S.pad_s) == need(hw): hw -= S.pad_s
    held(S, helper, hw)
    h = max(S.second_h, helper.h(S, hw)); tw = bw + gap + hw
    x = row.x1 - tw if align == 'right' else r05(row.cx - tw / 2)
    b = Box(x, row.y1 - h, tw, h)
    return [w.button(S, b.left(bw).centre(h=S.second_h), K('run.chest.not_now'), 'second'),
            helper.make(S, b.right(hw), align='left', name='Not now helper')], h, b


def not_now(S, within, beside=False):
    """Not now and its helper, at the foot, apart from the cards (LR25; SHARED S10, `evolve_fuse_choice O2`): the
    button is `second`; the helper stands under the plate, outside it, in `small`, centred on the plate; the two
    together take `second2`'s room (S.second2_h) where they hold in it, and what they need where they do not (the
    sideways phone: 52 and a line of 17 in a room of 60). The touch rectangle is the plate's.
    beside: the helper stands at the button's right, on its row, when the height is needed.
    Returns (elements, the top of the block)."""
    f = foot(S, S.second_h)
    if beside:
        els, h, b = not_now_row(S, Box(within.x, f.y1 - S.second_h, within.w, S.second_h))
        return els, b.y
    helper = _helper(S); held(S, helper, within.w); bw = _not_now_w(S)
    hw = min(within.w, helper.width(S)) if helper.n(S, within.w) == 1 else within.w
    hh = helper.h(S, hw); g = S.pad_s / 4
    block = max(S.second2_h, S.second_h + g + hh)
    b = Box(r05(within.cx - bw / 2), f.y1 - block, bw, S.second_h)
    return [w.button(S, b, K('run.chest.not_now'), 'second'),
            helper.make(S, Box(r05(b.cx - hw / 2), f.y1 - hh, hw, hh), align='center', name='Not now helper')], b.y


# ------------------------------------------------------------------ the screen
def _title(cards):
    if len(cards) > 1: return K('run.chest.choice_title_multi')
    return K('run.chest.choice_title_evolve' if cards[0]['kind'] == 'evolve' else 'run.chest.choice_title_fuse')


def variants(S):
    """The screen's own furniture, best first: (the helper under Not now or beside it, how far Not now stands from
    the cards in S.pad). The head is one form in one place (G2R-13 points 20, 21; N5): it gives nothing."""
    if railed(S): return [(False, 2)]           # the rail's furniture is one form: nothing of it gives
    return [(False, 2), (False, 1), (True, 1)]


RAIL_LINES = 3  # the helper on the rail: 3 lines at 100% (the text file gives it 2 lines at 340 pt; the rail is S.rail_w, 158). PROPOSAL


def railed(S):
    """True on the sideways phone (P2C-22): this screen takes the sideways Level up's form at every Text size.
    Nothing of the HUD is drawn; the head stands at the top of a rail at the right; Not now with its helper line
    stands at the rail's foot; the choices are rows at the left, whole or one open by the count."""
    return S.is_phone and S.is_wide


def _across(S):
    """True where whole cards stand side by side: the iPad and the computer. The sideways phone's are rows (P2C-22)."""
    return S.is_wide and not railed(S)


def rail_health_box(S, cards):
    """Where the health stands on the rail: the HUD's own health plate (dk.hud.health_plate, the piece the sideways
    Level up's rail draws, at the HUD's size), centred on the rail, S.pad_s under the head, as the Level up's stands
    under its counter. Why: this form takes the HUD's place whole, so it carries the health itself (Project Planner,
    7:59 PM MT, Dec 1: "The sideways choice takes the HUD's place whole, so it carries the health: the Level up's
    plate, 108 by 21 pt, under the head on the rail")."""
    B = S.box; x = B.x1 - S.rail_w; among = [K(k) for k in TITLES]; t = _title(cards)
    hk = dict(form='panel', small=True, rule=False, among=[k for k in among if k.ref != t.ref])
    hd = w.head_h(S, S.rail_w, t, **hk)
    # the head's word is laid lower than the head's own box (MEASURED 8:02 PM MT, Dec 1: the box ends at y 97.5,
    # the word's box at y 104): the plate stands S.pad_s under the lowest of the head's laid pieces
    foot = max(e['box'][1] + e['box'][3] for e in w.head(S, Box(x, B.y + hd.over, S.rail_w, hd.h), t, **hk))
    hw, hh = H.health_plate_size(S)
    return Box(r05(x + (S.rail_w - hw) / 2), r05(foot + S.pad_s), hw, hh)


def rail(S, cards):
    """The sideways phone's furniture (P2C-22; P2-38's rail): (head, Not now, the room of the rows).
    The head: the family's seal over the word, no plate (the library's head, form='panel', small): PROPOSAL, the
    Level up's rail carries its word bare. Not now is `second` at the rail's foot, its helper under the plate in
    `small`, centred (S10), on as many lines as the rail's width asks."""
    B = S.box; x = B.x1 - S.rail_w; among = [K(k) for k in TITLES]; t = _title(cards)
    hk = dict(form='panel', small=True, rule=False, among=[k for k in among if k.ref != t.ref])
    hd = w.head_h(S, S.rail_w, t, **hk)
    ban = w.head(S, Box(x, B.y + hd.over, S.rail_w, hd.h), t, **hk)
    hp = rail_health_box(S, cards)
    helper = ln(K('run.chest.not_now_helper'), 'small', 'dark', 'dim', RAIL_LINES); held(S, helper, S.rail_w)
    hh = helper.h(S, S.rail_w); g = S.pad_s / 4; bw = _not_now_w(S)
    by = B.y1 - hh - g - S.second_h
    if by < hp.y1 + S.pad_min: raise Unfit('the rail does not hold its head, the health plate, Not now and the helper')
    nn = [w.button(S, Box(r05(x + (S.rail_w - bw) / 2), by, bw, S.second_h), K('run.chest.not_now'), 'second'),
          helper.make(S, Box(x, B.y1 - hh, S.rail_w, hh), align='center', name='Not now helper')]
    return ban, nn, Box(B.x, B.y, B.w - S.rail_w - S.pad, B.h)


def head_room(S, st):
    """The room the head's plate is fitted in. iPad and computer: the HUD keeps both slot rows lit beside the head
    while the choice is up (P2C-40: `run_panel='level_up'` hides them on the upright phone only), so the plate stands
    between the slot block and its mirror, S.gap clear, and the library fits the word to it. MEASURED Dec 1: at the
    stage's whole width the iPad's plate of CHOOSE ONE CHANGE (492.5 wide, x 266) stood over weapon slot 6 and relic
    slot 6 (to x 291.5) and EVOLUTION READY stood 2 pt from them. Fitted on the kit's header.plate (Dec 1, 11:50 AM MT),
    the three heads stand at 31.5 pt on one line, the fourth step of the head on a plate of its own (P2C-140 (b)), the
    widest plate 405 wide at x 299.5. The computer's heads were clear and do not change. Accepted by P2C-140 ("your
    head_room() stands as you wrote it")."""
    if S.is_phone: return st
    sl = H.rooms(S, None)['slots']
    if sl.y1 <= st.y: return st
    x = sl.x1 + S.gap
    return Box(x, st.y, S.box.w - 2 * x, st.h)


def furniture(S, cards, v):
    """The head, Not now and the room between them for one variant. Returns (head, Not now, room)."""
    if railed(S): return rail(S, cards)
    st = stage(S); beside, apart = v
    if raised(S):                               # P2C-40: the head stands under the level row, where the chest's head stands on this shape
        top = H.rooms(S, None)['level_row'].y1; st = Box(st.x, top, st.w, st.y1 - top)
    ban = title_banner(S, head_room(S, st), _title(cards), among=[K(k) for k in TITLES])
    nn, top = not_now(S, st, beside)
    return ban, nn, Box(st.x, ban.rest.y, st.w, top - apart * S.pad - ban.rest.y)


_ONE = {}


def raised(S):
    """True on the upright phone, at every Text size (P2C-40): the head stands under the HUD's level row (the
    seal's top at y 103, where the chest's head stands on this shape), and the HUD's kills pill, its two slot rows
    and the boss's block are not drawn while the choice is open. The experience bar, the level row and the Pause
    box stay, as on the Level up (fourth list point 14 (a)). The room this frees goes to the gaps: spread()."""
    return S.is_upright


def _low(S, v):
    """From the cards' room down to Not now's top for that variant of the furniture, where the gaps are spread
    (the upright phone, P2C-40); None on the other shapes."""
    return v[1] * S.pad if raised(S) else None


def _furn(S, cards):
    """The furniture's variants, each laid once: a generator of (variant, head, Not now, room) over the ones asked."""
    laid = {}

    def each(vs):
        for v in vs:
            if v not in laid:
                try: laid[v] = furniture(S, cards, v)
                except Unfit: laid[v] = None
            if laid[v]: yield (v,) + laid[v]
    return each


def whole(S, cards):
    """Every card whole (R27), or None. The order of giving up is order()'s (P2C-84 (f)): the gap; the space over
    Not now and the helper beside Not now; then the picture and the rest. Gives (variant, head, Not now, boxes, plan)."""
    n = len(cards); across = _across(S); each = _furn(S, cards)
    if is_legal(cards):                 # a chest of the catalogue: the cell's form, width and furniture (lesson 5, P2C-49 (a))
        st = whole_step(S, n)
        if not st: return None
        v, Pw, cw = st; ban, nn, room = furniture(S, cards, v)
        roomy, compact, tight = ladders(S, across, n, whole=True)
        got = fit_whole(S, room, cards, across, upto(roomy + compact + tight, Pw), low=_low(S, v), cw=cw)
        if got: return v, ban, nn, got[0], got[1]
    for plans, which in order(S, n):
        for P in plans:
            for v, ban, nn, room in each(which):
                got = fit_whole(S, room, cards, across, [P], low=_low(S, v))
                if got: return v, ban, nn, got[0], got[1]
    return None


def one_open(S):
    """True where this shape at this Text size shows two choices or more one open. Fixed by the count for the shape
    and the size, never by the cards of one chest: a tap means one thing on one device (third list 22 (f)). The
    count: the legal chest of two that asks the most does not stand whole at any step (whole_step())."""
    return whole_step(S, 2) is None


def _lay(S): return open_pane if railed(S) else open_halves if S.is_wide else open_column


def _lay_one(S, lay, room, cards, P, scroll, v, must=False):
    if lay is open_column: return lay(S, room, cards, P, scroll, low=_low(S, v), must=must)
    return lay(S, room, cards, P, scroll, must=must)


def _open_sets(S, P, n):
    """The legal chests of n that ask the most shown one open at that plan: on the upright phone the choice that
    adds the most when it opens (the four that add the most, each tried), with the highest closed rows that may
    stand beside it; on a wide shape the highest closed rows (the pane and the whole card are counted over every
    legal card where they are laid)."""
    k = ('sets', S.name, S.text_scale, n) + _pk(P)
    if k in _HS: return _HS[k]
    cs = legal(); room = _room(S, n, variants(S)[0]); _HS[k] = []
    if room is None: return []
    cw = _list_w(S, P) if S.is_wide else r05(card_w(S, room, n, False, P.gap) - 0.249)

    def h(c, opened):
        try: return _open_h(S, c, cw, P, opened)
        except Unfit: return float('inf')
    closed = {id(c): h(c, False) for c in cs}
    add = {id(c): 0 if S.is_wide else h(c, True) - closed[id(c)] for c in cs}
    leads = sorted(cs, key=lambda c: -(add[id(c)] or closed[id(c)]))[:(1 if S.is_wide else 4)]
    for a in leads:
        pick = [a]
        for c in sorted(cs, key=lambda c: -closed[id(c)]):
            if len(pick) == n: break
            if all(together(c, d) for d in pick): pick.append(c)
        if len(pick) == n: _HS[k].append(pick)
    return _HS[k]


def open_step(S, n):
    """(variant, plan, scrolls): how every chest of n choices is shown one open on this shape at this Text size: the
    first step of the order at which the legal chests that ask the most hold (lesson 5). None: they do not.
    The order, as whole(): the gap, the rows' air; then the helper beside Not now; last the hair line goes. Three
    choices or more scroll only where they do not hold at any step (R27)."""
    k = (S.name, S.text_scale, n)
    if k in _OSTEP: return _OSTEP[k]
    lay = _lay(S); plans = _open_plans(S); vs = variants(S); soft = vs[:2]; last = vs[2:]
    tries = [(plans[:-1], soft), (plans[:-1], last), (plans[-1:], vs)]

    def find():
        for scroll in ((False, True) if n > 2 else (False,)):
            for some, which in tries:
                for P in some:
                    sets = _open_sets(S, P, n)
                    if not sets: continue
                    for v in which:
                        room = _room(S, n, v)
                        if room and all(_lay_one(S, lay, room, cs, copy.copy(P), scroll, v, must=True) for cs in sets): return v, P, scroll
        return None
    _OSTEP[k] = find()
    return _OSTEP[k]


def opened(S, cards):
    """The choices one open, or None where that form does not hold either. Gives (variant, head, Not now, elements,
    plan). A chest of the catalogue stands at the cell's step (open_step()); where the step is a list that scrolls
    and this chest holds whole, it stands at the same step with no list."""
    n = len(cards); lay = _lay(S)
    if is_legal(cards):
        st = open_step(S, n)
        if not st: return None
        v, P0, scroll = st; ban, nn, room = furniture(S, cards, v)
        # P2C-49 (a): the furniture and the form are the cell's; the gap, the hair line and the rows' air are the chest's.
        # A chest that holds with no list in a cell that scrolls is laid with none (R27).
        for sc, must, plans in (((False, False, _open_plans(S)), (True, False, upto(_open_plans(S), P0)), (True, True, upto(_open_plans(S), P0)))
                                if scroll else ((False, False, upto(_open_plans(S), P0)),)):
            for P in plans:
                P = copy.copy(P); els = foot_twice(S, lambda rm: _lay_one(S, lay, rm, cards, P, sc, v, must), room) if sc else _lay_one(S, lay, room, cards, P, sc, v, must)
                if els: P.scroll = sc; return v, ban, nn, els, P
    each = _furn(S, cards)
    plans = _open_plans(S); vs = variants(S); soft = vs[:2]; last = vs[2:]
    tries = [(plans[:-1], soft), (plans[:-1], last), (plans[-1:], vs)]     # as whole(): the helper goes beside Not now only after the gap and the hair line gave
    for scroll in ((False, True) if len(cards) > 2 else (False,)):
        for some, which in tries:
            for P in some:
                for v, ban, nn, room in each(which):
                    els = foot_twice(S, lambda rm: _lay_one(S, lay, rm, cards, P, scroll, v), room) if scroll else _lay_one(S, lay, room, cards, P, scroll, v)
                    if els: P.scroll = scroll; return v, ban, nn, els, P
    return None


def build(S, m):
    make, hud = (BUILDS.get(m['id']) or RESERVE[m['id']]); cards = make(); n = len(cards)
    scr = Screen(S, f'{TITLE}, {m["id"]}', ID, ref=m.get('ref'))
    if railed(S) or raised(S):          # the Level up's panel on the two phones. Sideways (P2C-22, P2-38): nothing of the HUD is drawn, the field and
        scr.add(chrome.hud(S, dict(hud, run_panel='level_up'), dim='play'))       # the dim. Upright (P2C-40): kills, slot rows and the boss's block not drawn
        if railed(S):                   # the form takes the HUD's place whole, so it carries the health: the HUD's own plate under the head
            hb = rail_health_box(S, cards); scr.add(H.health_plate(S, hud, hb.x, hb.y))
    else: under(scr, S, hud)
    across = _across(S); scrolls = False; one = n > 1 and m['id'] in BUILDS and one_open(S)
    done = None if one else whole(S, cards)
    if one:
        got = opened(S, cards)
        if not got:
            raise LayoutError(f'{n} choices do not stand whole at text size {S.text_scale:g} on {S.name}, and shown one open they do not hold either'
                              +
                              '. Type is not made smaller (RULINGS-3 T1 (3), RULINGS-6 R27): report this screen to the lead')
        v, ban, nn, els, P = got; scrolls = P.scroll
        scr.add(ban); scr.add(*els)
    elif done:
        v, ban, nn, cells, P = done
        scr.add(ban)
        for i, (b, c) in enumerate(zip(cells, cards)): scr.add(card(S, b, c, P, focus=S.shows_focus and i == 0))
    elif n >= 3 or m['id'] in RESERVE:   # three or more that do not fit whole: the list scrolls (R27). Two cards scroll
        # only where a card carries the reserve line of G2R-3 under another closing line: no state of the
        # catalogue today. The furniture's last step is tried last.
        for v, ban, nn, room in _furn(S, cards)(variants(S)):
            got = scroll_across(S, room, cards) if across else foot_twice(S, lambda rm: scroll_down(S, rm, cards), room)
            if got: break
        else:
            raise LayoutError(f'no card of the {n} fits a list at text size {S.text_scale:g} on {S.name}: report this screen to the lead')
        lst, P = got; scrolls = True
        scr.add(ban); scr.add(lst)
    else:
        raise LayoutError(f'{n} card(s) do not fit whole at text size {S.text_scale:g} on {S.name} with the gap at {S.pad_min:g} pt, '
                          f'the picture at {S.art_min:g} pt, the compact card, no hair line, the helper beside Not now and the rows closed up. '
                          f'Type is not made smaller (RULINGS-3 T1 (3), RULINGS-6 R27): report this screen to the lead')
    scr.add(*nn)
    if any(getattr(x, 'not_both', False) for x in (els if one else [lst] if scrolls else [])):      # P2C-193 (ab) (4)
        scr.propose(not_both(S, 'list of ready changes'))

    scr.propose(f'The mount cut-outs stand beside the line that names them, {P.cut:g} pt, under the picture and the '
                'words, the card\'s whole width. Why: LR156 asks for the cut-out next to the named stage; Round 6 UI84 '
                'painted it this way and the last line then wraps less.')
    if P.eq:
        scr.propose('Cards side by side keep their rows level: name beside name, mount cue beside mount cue, last line '
                    'beside last line' + (', and the cut-outs stand over the cue on every card' if P.eq['over'] else '') +
                    '. Why: the player compares the cards line by line before the one tap that cannot be undone.')
    if railed(S):
        scr.propose('On the sideways phone the head on the rail keeps the family\'s seal over its word, with no plate (the Level up\'s rail carries '
                    'its word bare). Why: the seal is what marks the chest\'s steps on every other shape, and the rail has the height at every Text size.')
        scr.propose(f'The helper under Not now takes up to {RAIL_LINES} lines at 100% on the rail (the text file gives it 2 lines at 340 pt). '
                    f'Why: the rail is {S.rail_w:g} pt wide (P2C-5), and the line keeps `small`.')
        if n == 1 or not one:
            scr.propose(f'The choices are rows as wide as the room beside the rail, {S.box.w - S.rail_w - S.pad:g} pt (the painted card, P2-31, is '
                        f'{named(S, "evolve_choice_w"):g} pt). Why: P2C-22 moved the head and Not now to the rail; a wider row wraps less.')
    if one:
        scr.propose('The choices are shown one open: every choice keeps its picture, its kind and its name on the screen; the one in focus '
                    'also shows what it uses, what it does, the mount cue and the line that closes or keeps a path. A tap on a closed choice '
                    'opens it, a tap on the open one takes it; with a controller or keys, moving the focus opens and confirm takes. Why: two '
                    f'cards do not stand whole on {S.name} at text size {S.text_scale:g} by this screen\'s count after T1 (3)\'s order, nothing may '
                    'scroll (R27) and no word may be smaller; the Level up is ruled so in the same cells (third list 22 (f), fourth list 22 (c), (d)). '
                    'It is a new rule of play on this screen: the lead\'s to rule.')
    gave = []
    gap = getattr(P, 'spread', None) or P.gap
    furn = []
    if not scrolls and v[1] == 1: furn.append('the space over Not now')
    if not scrolls and v[0]: furn.append('the helper under Not now (it stands beside it)')
    if gap < S.pad: gave.append(f'the gap between the cards ({gap:g} pt)')
    if not one: gave += furn            # P2C-84 (f): with every card whole the furniture gives before the picture
    top = S.card_well if S.is_phone or P.mode != 'tall' or not done else two_art(S) if n > 1 else S.evolve_choice_art
    if getattr(P, 'close', False): gave.append(f'the air between a card\'s rows and beside its hair line ({P.g:g} pt)')
    if P.art < top and not one: gave.append(f'the picture ({P.art:g} for {top:g} pt)')
    if P.cut < S.art_min and not one: gave.append(f'the mount cut-outs ({P.cut:g} pt)')
    if P.mode == 'compact' and not one: gave.append('the roomy card for the compact one (badge and name on one row, the picture beside the Uses line)')
    if P.tight: gave.append(f'the air between a card\'s rows ({P.g:g} pt)')
    if one: gave += furn                # shown one open: the furniture gives after the rows' air (open_step())
    if not P.rule: gave.append('the hair line over the last line')
    if not railed(S) and not scrolls and v[0] and _row_gap(S, stage(S).w) < S.pad:
        scr.propose(f'The helper stands {_row_gap(S, stage(S).w):g} pt from Not now\'s plate here ({S.pad:g} on the other shapes and sizes). Why: NOT NOW in '
                    'capitals (P2C-88) is a wider plate, and the helper\'s lines at this Text size ask the rest of the row; with the helper under the plate '
                    'two choices do not hold.')
    if done and n > 1 and P.mode == 'tall' and not S.is_phone:
        scr.propose('The card of two or more grows wider than painted (P2C-49 (e)) only after the gap, the furniture and the rows\' air have '
                    'given, and before the picture gives way; side by side the rows are first tried level while the picture is no smaller '
                    f'than {S.card_well:g}. Why: grown at every step with the higher picture the computer\'s card came to 903 px, a banner; '
                    'grown here it keeps the width it had.')
    if gave:
        scr.propose('Here the screen gave up, in this order: ' + '; '.join(gave) + '. Why: R27 asks for every card whole '
                    'at every text size; the words keep their size (T1 (3)).')
    if boss_hidden(S) and not railed(S) and not raised(S):
        scr.propose('While this panel is open the boss\'s plate, bar and tags are not drawn on this shape (P2-1\'s rule, built here by P2-2). '
                    'Why: the head at its painted place meets the boss\'s block at its deepest; the run is stopped, so nothing is missed.')
    if head_room(S, stage(S)).w < stage(S).w:
        scr.propose('The head\'s plate is fitted between the HUD\'s slot block and its mirror, ' + f'{S.gap:g} pt clear (on the iPad the three heads stand at 31.5 pt on one line, the fourth step of a head on a plate of its own; accepted, P2C-140 (b)). '
                    'Why: the slots stay lit beside the head on this shape; at the whole width the plate of CHOOSE ONE CHANGE covered the sixth weapon and relic slots, '
                    'and the player reads the build there while choosing.')
    if scrolls:
        scr.propose(('Three cards' if n == 3 else 'The cards') + ' scroll here' + (' across, the last card in view cut at the edge' if across else ', the next card cut at the foot of the list') +
                    '; Not now stays outside the list. Why: R27: three or more scroll only where they do not fit whole.')
    return scr.layout()


def reserve_reading():
    """Reserve lines (RULINGS-G2 G2R-3 (3)): run.chest.choice_closes_fusion laid in its place by this module's own
    layout code and measured by the fit lint (dk.measure.fit_layout, longest values) at 100%, 125% and 150% on the
    four shapes. The layouts go to a scratch folder, not to layouts/. Returns (the lines of the reading, exit code)."""
    import contextlib, io, json, tempfile
    from dk import measure, shapes
    out = ['reserve lines', f'key {FUSED}; room in the text file 300/14/2; longest fill by dk.measure.widest_fill']
    bad = 0; tmp = tempfile.mkdtemp(prefix='dk_reserve_')
    for ts in (1, 1.25, 1.5):
        n = miss = unbuilt = 0; tight = None
        for rid in RESERVE:
            for sn in shapes.NAMES:
                S = shapes.get(sn, ts)
                try:
                    del chrome.OWED[:]; lay = build(S, {'id': rid, 'state': {}})
                except LayoutError as e:
                    unbuilt += 1; out.append(f'  NOT BUILT {rid} {sn} at {ts:g}: {e}'); continue
                lay.pop('_warnings', None); lay.setdefault('screen', rid); lay.setdefault('screen_id', ID)
                p = os.path.join(tmp, f'{rid}_{sn}_t{int(ts * 100)}.json')
                with open(p, 'w', encoding='utf-8') as f: json.dump(lay, f, indent=1)
                with contextlib.redirect_stdout(io.StringIO()): ms = measure.fit_layout(p, longest=True, quiet=True)['misses']
                miss += len(ms); out += [f'  MISS {rid} {sn} at {ts:g}: {m["element"]}: {m["why"]}' for m in ms]
                todo = [lay]
                while todo:
                    e = todo.pop()
                    if isinstance(e, list): todo += e; continue
                    if not isinstance(e, dict): continue
                    todo += list(e.values())
                    if e.get('text_key') != FUSED: continue
                    n += 1; words = measure.widest_fill(FUSED, e['style'], e['size'])[0]
                    lw = measure.line_widths(words, e['style'], e['size'] * ts, e['box'][2], weight=e.get('weight'), tracking_em=e.get('tracking_em'))
                    t = (len(lw), round(max(lw), 1), e['box'][2], e.get('lines'), sn, rid, words)
                    if tight is None or (t[0], t[1] / t[2]) > (tight[0], tight[1] / tight[2]): tight = t
        bad += miss + unbuilt; t = tight
        out.append(f'at {int(ts * 100)}%: the line laid {n} times ({len(RESERVE)} builds, 4 shapes), {unbuilt} not built, {miss} misses in the '
                   f'whole layouts; tightest: {t[0]} line(s), widest line {t[1]:g} pt in a room of {t[2]:g} pt, {t[3]} lines '
                   f'given, on {t[4]} ({t[5]}); words: "{t[6]}"')
    out.append(f'exit {1 if bad else 0}')
    return out, 1 if bad else 0


if __name__ == '__main__':
    import sys
    lines, code = reserve_reading()
    print('\n'.join(lines))
    d = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'out', ID); os.makedirs(d, exist_ok=True)
    with open(os.path.join(d, 'reserve_lines.txt'), 'w', encoding='utf-8') as f: f.write('\n'.join(lines) + '\n')
    sys.exit(code)

