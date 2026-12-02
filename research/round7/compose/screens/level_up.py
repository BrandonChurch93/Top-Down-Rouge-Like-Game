"""Level-up cards (list id level_up; SCREENS-run.md Screen 4 lines 364 to 420 and Screen 20 lines 988 to 1017;
RULINGS-6 R16 to R21; RULINGS-3 T1; RULINGS-G2 G2R-10, G2R-13 Part 1 points 22, 28, 32, 35, 36, 37, corrections 14,
15, 16, G2R-13a, the lists of Nov 30 (points 20, 22, 23, 24) and Part 2: P2-38 to P2-43, P2-60, P2-5).
Three cards and four tools over the run's HUD (dk.hud with `run_panel: level_up`).
Upright phone: one panel under all the HUD keeps drawn; the small head on its top edge with the counter pill; the
build in one row of twelve; three cards one under the other, each hugging its words; the tools two by two at the
panel's foot. Sideways phone (P2-38): nothing of the HUD is drawn; the hand takes the design box from its top; the
build in one row of twelve over three wide rows; at the right a rail with the word, the counter, the HUD's health
plate and the four tools at its foot, none of them ever moving. iPad and computer: the small plate under the clock,
the build in an iron panel of its own, three cards side by side at one height, the tools in one row at the page's
foot.
Helper lines (22 (a), P2-40): fixed per shape and Text size, never per hand (HELPERS): the iPad at 100%, the
computer at 100% and 125%. On the phones the pick steps of Hold and Banish carry the tool's caption as their first
line, but at 150%.
What a hand gives up, in order (22 (b), 24 (c), P2-39): the air under the badges (8 to 2), its gaps down to
S.pad_min, the pictures down to S.art_min, the strip; with the strip gone the pictures take back what holds; on
the sideways phone's list a hand still over takes `name` on its closed rows; then it is a MISS with its numbers; it
never scrolls (correction 11). A card with room keeps its picture as large as its own height lets it be.
One open (22 (c), (d)): both phones at 125% and 150% and the iPad at 150% show the choices closed and the one in
focus open: upright in its own card; sideways in a pane between the list and the rail; iPad in the right half.
The first hand (P2-41, P2C-2, state `lessons`): no strip; upright phone, iPad and computer two lesson plates
(w.notice), `Choose a weapon or relic` under the head and the tools' lesson directly over the tools; the sideways
phone one plate with both over the rows. What gives way: the pictures to 48, the air beside a plate to 4.
The strip (P2C-12): one row of twelve on the phones; on the iPad and the computer two rows of six where every legal
hand holds with them, else one row, fixed per Text size by the count (STRIP; `python3 screens/level_up.py` counts).
Cards read across share their head's and their foot's height (P2C-33).
The tools (23, P2-37): the kit's small plate with no rivet, gold while a charge is left, iron for Skip; one size
and place on every device; the inside laid for the device in use (icon, word; with keys or a controller the cap at
the trailing end, and the icon not drawn where icon, word and cap do not hold).
Other modules read: lesson_rooms(S, state), cards_block(S, state).
Run:  bash ../dk_decisions/round7/lead/g2/slot.sh python3 make.py level_up --text-scale all
"""
from types import SimpleNamespace as NS

import os
import math
from dk import art, chrome, hud, measure, shapes, strings, widgets as w
from dk.box import Box, r05
from dk.chrome import Screen
from dk.el import F, K, N, el, icon_id, kit_ids, nest, num, part, text, width_of, words, LayoutError

ID = 'level_up'
TITLE = 'Level-up cards'
SHEETS = ['UI58', 'UI66', 'UI21', 'UI31']     # Round 6 UI58-1 to -4, UI66-1 to -3; Round 5 UI21-1 to -4, UI31-1 to -3

# The plan's own numbers.
RANKS = 5           # an item's ranks in a run: the five pips (SCREENS-run.md Screen 4, `Rank {from} to {to}` beside the 5 pips)
SLOTS = 6           # weapon slots, and relic slots (SCREENS-run.md Screen 4: `all 6 weapon slots and 6 relic slots`)
HEAL_PCT = 10       # `full_build_heal` = 10% (SCREENS-run.md Screen 4, LR24)
GOLD_L1 = 25        # `full_build_gold` = 25 gold in Land 1 (the same line)
# Keys and controller buttons of the hand (GAME-PLAN-settings.md lines 211 to 216): quick-pick 1, 2, 3; R, B, H, S; X, Y, LB, RB.
KEY = {'reroll': 'R', 'hold': 'H', 'banish': 'B', 'skip': 'S'}
PAD = {'reroll': ('X', 'cap.round'), 'banish': ('Y', 'cap.round'), 'hold': ('LB', 'cap.bumper'), 'skip': ('RB', 'cap.bumper')}
# the same buttons on the other two controller sets, for the cap's width alone (RULINGS-G2 G2R-10 (2): the plan is made for the
# widest cap a tool can show over the keys and the three controller sets). STATED: the usual names of these buttons; the
# round face buttons carry a shape or a letter on a cap of one width
PAD_OTHER = {'hold': ('L1', 'L'), 'skip': ('R1', 'R')}
TOOLS = ('reroll', 'hold', 'banish', 'skip')          # their order (Round 6 correction for UI21; upright two by two)

_REF = '/home/user/workspace/r6_drafts/references/drafts/round-6/clean/Rouge lite Game - Round 6 %s - Clean - %s.webp'
_KIND = {'weapon': 'run.card.badge_weapon', 'relic': 'run.card.badge_relic', 'supplies': 'run.card.fallback_badge'}
_FLAG = {'new': 'run.card.badge_new', 'found': 'run.card.badge_found', 'evolve': 'run.card.badge_evolve_ready',
         'mutation': 'run.card.badge_mutation', 'held': 'run.card.badge_held'}


# ------------------------------------------------------------------ the cards of the hands
_LEVEL = True        # P2C-33: cards read across share their head's and their foot's height
_BADGE_ICON = {'mutation': 'icon.horseshoe'}     # fourth list 24 (b): the Mutation badge's horseshoe before its word (the kit's `icon.horseshoe`, loaded Dec 1, 2026, 11:50 AM MT; gold ink, for the dark tag)


def _tags(key):
    """A rank card's stat tags, each by its own key (the text file's `parts` of the rank row)."""
    return [K(k, **v) for k, v, _ in strings.get(key)['parts']]


def _item(kind, iid, rank, element=None, *, desc=None, tags=(), flags=(), foot=(), name=None, picture_id=None):
    """One card. rank: (from, to), from 0 is New; None for Supplies. foot: [([(art id, carried)], words)]."""
    return dict(kind=kind, id=iid, name=name or N(iid), art=picture_id or iid, rank=rank, element=element, desc=desc,
                tags=list(tags), flags=list(flags), foot=list(foot))


def _greatsword(to):
    foot = [([('relic_whetstone', False)], K('run.card.partner_evolve', relic=N('relic_whetstone')))]
    if to == 3:     # Steel stage 2 at rank 3 (SCREENS-run.md Screen 4: `Greatsword hitting rank 3 triggers Steel Stage 2 War Barding`)
        foot.insert(0, _mut('mutation_steel_war_barding'))
    return _item('weapon', 'greatsword', (to - 1, to), 'steel', tags=_tags(f'card.weapon.greatsword.rank{to}'),
                 flags=['mutation'] if to == 3 else [], foot=foot)


def _lance():
    return _item('weapon', 'knight_lance', (4, 5), 'holy', tags=_tags('card.weapon.knight_lance.rank5'), flags=['evolve'],
                 foot=[([('relic_gilded_spurs', True)], K('run.card.partner_evolve', relic=N('relic_gilded_spurs')))])


# P2-60 (with N17 of integrate2/NEW-SMALL-RULINGS.md): `run.card.partner_evolves_one` and `_two` name base weapons,
# longest `Cinder Hatchets`; no third line is kept for that foot. The blanks are filled by their new names
# (base_weapon_a, base_weapon_b; the tools' `charges`).
def _whetstone(carried=('greatsword',)):
    return _item('relic', 'relic_whetstone', (0, 1), desc=K('card.relic.whetstone.desc'),
                 tags=[K('card.relic.whetstone.damage', pct=8)], flags=['new'],
                 foot=[([('greatsword', 'greatsword' in carried), ('spiked_flail', 'spiked_flail' in carried)],
                        K('run.card.partner_evolves_two', base_weapon_a=N('greatsword'), base_weapon_b=N('spiked_flail')))])


def _longbow():
    # the first hand's build is the Greatsword alone (Steel): a first Frost weapon shows the mount's Frost stage 1, so
    # the card wears `Mutation` and its line (GAME-PLAN-systems.md section 7, D29: `Stage 1: a weapon of that element
    # is carried`; text line 133: `Card that will show a new mount stage`), as every such card of the count does
    return _item('weapon', 'longbow', (0, 1), 'frost', desc=K('card.weapon.longbow.desc'), flags=['new', 'mutation'],
                 foot=[_mut(_ST1['frost']), ([('relic_fletching', False)], K('run.card.partner_evolve', relic=N('relic_fletching')))])


def _pyre_nova():
    # a first Fire weapon beside the Greatsword alone: `Mutation` and its line, as on _longbow()
    return _item('weapon', 'pyre_nova', (0, 1), 'fire', desc=K('card.weapon.pyre_nova.desc'), flags=['found', 'mutation'],
                 foot=[_mut(_ST1['fire']), ([('relic_hourglass', False)], K('run.card.partner_evolve', relic=N('relic_hourglass')))])


def _heal():
    return _item('supplies', None, None, name=K('run.card.fallback_heal_name'), picture_id='pickup_heal',
                 desc=K('run.card.fallback_heal_text', pct=HEAL_PCT))


def _gold():
    return _item('supplies', None, None, name=K('run.card.fallback_gold_name'), picture_id='pickup_gold',
                 desc=K('run.card.fallback_gold_text', amount=GOLD_L1))


# The builds under the hands. A: sample A before the pick (SCREENS-run.md brief B). FULL: PROPOSAL fixture, a build
# with no legal item left (the Round 6 fallback hand drew a full 6 + 6 strip); weapons whose partner is carried are ready.
_A = dict(weapons=[('greatsword', 2), ('knight_lance', 4)], relics=[('relic_gilded_spurs', 2)], ready=[])
_FULL_W = ['greatsword', 'knight_lance', 'spiked_flail', 'longbow', 'pyre_nova', 'rune_stones']
_FULL_R = ['relic_whetstone', 'relic_gilded_spurs', 'relic_fletching', 'relic_hourglass', 'relic_barding', 'relic_lodestone']
_READY = ['greatsword', 'knight_lance', 'spiked_flail', 'longbow', 'pyre_nova']


def _full(lance=5, relics=6):
    return dict(weapons=[(i, lance if i == 'knight_lance' else RANKS) for i in _FULL_W],
                relics=[(i, RANKS) for i in _FULL_R[:relics]],
                ready=[i for i in _READY if i != 'knight_lance' or lance == RANKS])


def _final(build, base, form):
    """P2C-166 (b): the build with one weapon in its final form: the final form's own icon, no rank (so no rank pips),
    and never ready."""
    return dict(build, weapons=[((form, None) if i == base else (i, r)) for i, r in build['weapons']],
                ready=[i for i in build['ready'] if i != base])


def _finals(build): return [i for i, it in enumerate(_strip_items(build)) if it and it[1] is None]


def _hand(st):
    """The hand a state names: cards, tool counts, the Skip number, the chain counter, the build, the HUD under it."""
    h = st.get('hand', 'A')
    tools = dict(reroll=2, hold=1, banish=1); xp = 18; queue = (1, 3); build = _A      # sample A at 07:42 (brief B)
    hud = {'fixture': 'A', 'levelups_waiting': 2}
    dim = {}                                                    # tool: the key of its reason, or None
    if h == 'A': cards = [_greatsword(3), _lance(), _whetstone()]
    elif h in ('first', 'found'):                               # the first hand: level 2 at 00:11, Skip +1 XP (R19)
        cards = [_longbow() if h == 'first' else _pyre_nova(), _greatsword(2), _whetstone()]
        tools = dict(reroll=1, hold=1, banish=1); xp = 1; queue = None
        build = dict(weapons=[('greatsword', 1)], relics=[], ready=[])
        hud = {'fixture': 'first_ride', 'clock': '00:11', 'level': 2}
    elif h == 'fallback':                                       # LR24: no legal item left
        cards = [_heal(), _gold()]; build = _full()
        dim = {'reroll': 'run.card.tool_dim_reroll', 'hold': None, 'banish': None, 'skip': None}
    elif h == 'short2':
        # P2C-166 (e): this hand's save holds one final form, so the form of P2C-166 (b) is seen composed: the Longbow
        # evolved (GAME-PLAN-catalogue.md: longbow, evolved_bow_of_the_long_winter). PROPOSAL fixture
        cards = [_lance(), _whetstone(('greatsword', 'spiked_flail')), _heal()]; build = _final(_full(4, 5), 'longbow', 'evolved_bow_of_the_long_winter')
    elif h == 'short1': cards = [_lance(), _heal(), _gold()]; build = _full(4)
    elif h == 'fixed':                                          # every shown card is fixed: one held, two Supplies
        cards = [_lance(), _heal(), _gold()]; build = _full(4); dim = {'reroll': 'run.card.tool_dim_reroll'}
        tools = dict(reroll=2, hold=0, banish=1)
    elif h in ('heavy', 'risen_heal'):
        ev = lambda r: ([(r, False)], K('run.card.partner_evolve', relic=N(r)))
        lance3 = _item('weapon', 'knight_lance', (2, 3), 'holy', tags=_tags('card.weapon.knight_lance.rank3'), flags=['mutation'],
                       foot=[_mut(_ST2['holy']), ev('relic_gilded_spurs')])
        hatchets5 = _item('weapon', 'cinder_hatchets', (4, 5), 'fire', tags=_tags('card.weapon.cinder_hatchets.rank5'), foot=[ev('relic_quiver')])
        if h == 'heavy':                                        # the heaviest legal hand of the count (COUNT-14.md): two weapons reach rank 3, each with its mount's stage 2
            cards = [_greatsword(3), lance3, hatchets5]
            build = dict(weapons=[('greatsword', 2), ('knight_lance', 2), ('cinder_hatchets', 4)], relics=[('relic_gilded_spurs', 2)], ready=[])
        else:
            # P2C-192 (a) as ruled again (the lead, Dec 1, 7:39 PM MT): the heaviest of the 28 hands with `Heal` that
            # rise on the upright phone at 150% (MEASURED without render: it needs 647.5 pt, the panel gives 603.5 pt
            # with the HUD drawn and 655.5 pt risen). PROPOSAL fixture: two legal items left, so `Heal` fills the hand
            # (GAME-PLAN-exact-rules.md B3)
            cards = [hatchets5, lance3, _heal()]
            build = dict(weapons=[('greatsword', RANKS), ('knight_lance', 2), ('cinder_hatchets', 4), ('longbow', RANKS), ('pyre_nova', RANKS), ('rune_stones', RANKS)],
                         relics=[(i, RANKS) for i in _FULL_R], ready=['greatsword', 'longbow', 'pyre_nova'])
    else: raise LayoutError(f'no hand {h!r}')
    tools.update(st.get('tools') or {})
    for t in ('hold', 'banish'):
        if tools[t] == 0: dim[t] = 'run.card.tool_dim_used'
    if st.get('held') is not None: cards[st['held']]['flags'].append('held')
    hud = dict(hud, paused=True, weapons=build['weapons'], relics=build['relics'], ready=build['ready'])
    hud = dict(hud, run_panel='level_up')                      # dk/HUD-STATE.md 11.1: what the HUD leaves out under this panel
    return NS(cards=cards, tools=tools, xp=xp, queue=queue, build=build, hud=hud, dim=dim)


# ------------------------------------------------------------------ small pieces
TOL = 0.01
FORM = None         # the card's form: None is the library's own for the shape (correction 14 (e): 'across' on the upright phone, 'columns' elsewhere)
GAP_MOST = 16       # pt: RULINGS-G2 G2R-13 correction 14 (b): spare room is shared by the gaps up to 16 pt each
PAIR_WELL = 1.5     # correction 15 (6): the well of the hand of two Supplies cards, times the hand's own
ICON = {'reroll': 'reroll', 'hold': 'hold', 'banish': 'banish', 'skip': 'skip'}


def _slots(build, key): return list(build[key]) + [None] * (SLOTS - len(build[key]))
def _strip_items(build): return _slots(build, 'weapons') + _slots(build, 'relics')
def _strip_ready(build): return [i for i, it in enumerate(build['weapons']) if it[0] in build['ready']]


# ------------------------------------------------------------------ READY on the build strip (P2C-147 (d))
# No tag lies on another. The library's word over a ready slot (LR142) is as wide as the word and S.pad_s; it stands
# where that is narrower than a slot and its gap, so five tags hold over five slots (the iPad). Where it is wider
# (the computer: 99 px over a pitch of 77.5) or never stood (a phone), a ready slot shows its gold frame and its
# corner star (P2-30's form), and the word stands once at the strip's left end: the star and `READY` on one dark
# pill, the key to the star. PROPOSAL until the lead has looked: the key stands where the slots keep their size with
# it beside them (the gaps may go to their lower step); where they do not (the upright phone: 12 slots of 24 pt in
# 323 pt) the frame and the star stand alone, as on the HUD.
def _ready_tag(S): return math.ceil(width_of(S, K('run.hud.ready'), 'hud_tag')) + S.pad_s, math.ceil(S.drawn('hud_tag') * 1.25)      # (w, h) of the library's tag over one slot (w.build_strip)
def _ready_key_w(S):
    tw, th = _ready_tag(S)
    return tw + S.pad_s + r05(th * 0.7) + r05(S.pad_s / 2)      # S.pad_s at each end (the plain pill), the star, half of S.pad_s, the word


def _strip_lay(S, room, cols, ready, split=None, want=None):
    """The strip's fit in a room and how its ready slots say READY: -> (fit, form, lw). form: None (no slot is
    ready); 'over' (the library's word over each ready slot); 'key' (frame and star, the word once at the left end;
    lw: what the key and its gap take beside the slots); 'mark' (frame and star alone).
    want: the strip's full width where its room may grow up to `room` (a panel of its own)."""
    want = room if want is None else want
    fit = w.strip_fit(S, min(room, want), cols=cols, split=split)
    if not ready: return fit, None, 0
    if not S.is_phone and _ready_tag(S)[0] + S.pad_s / 4 <= fit.slot + fit.gap + TOL: return fit, 'over', 0
    lw = _ready_key_w(S) + S.pad_s
    f2 = w.strip_fit(S, min(room, want + lw) - lw, cols=cols, split=split)
    if f2.ok and f2.slot >= fit.slot - TOL: return f2, 'key', lw
    return fit, 'mark', 0


def _strip_marked(S, box, items, cols, ready, **kw):
    """The build strip with no word over a slot: a ready slot wears its gold frame and a corner star, both the
    library's (`w.ready_frame`, the HUD's measure, P2-30). On a phone it is the library's strip as it stands; on the
    iPad and the computer the library's tags are taken off and the strip stands at the box's top."""
    if S.is_phone or not ready: return w.build_strip(S, box, items, cols, ready=ready, **kw)
    ov = w.build_strip_h(S, box.w, items, cols, ready=ready, **kw) - w.build_strip_h(S, box.w, items, cols, **kw)
    g = w.build_strip(S, Box(box.x, box.y - ov, box.w, box.h + ov), items, cols, ready=ready, **kw)
    kids = [k for k in g['children'] if not str(k.get('name', '')).endswith((' ready plate', ' ready word'))]
    for k in kids:
        if 'box' in k: k['box'] = [k['box'][0], r05(k['box'][1] - ov), k['box'][2], k['box'][3]]
        if 'points' in k: q = k['points']; k['points'] = [q[0], r05(q[1] - ov), q[2], r05(q[3] - ov)]
    h = r05(g['box'][3] - ov); g['children'] = kids; g.b = Box(box.x, box.y, box.w, h); g['box'] = g.b.list(); g.over = 0
    # The frame and the star are the library's (`w.ready_frame`, stamp 23: the HUD's measure, one drawing for the HUD,
    # this strip and every other strip): no figure of this module's.
    return g


def _ready_key(S, x, cy):
    """The key to the star, once, at the strip's left end: the star and the word READY on one dark pill."""
    tw, th = _ready_tag(S); sl = r05(th * 0.7); b = Box(x, r05(cy - th / 2), _ready_key_w(S), th)
    sb = Box(b.x + S.pad_s, r05(b.cy - sl / 2), sl, sl)
    return [part(b, w.pill_plate(S, th, plain=True), name='build strip ready key plate'),
            part(sb, 'pips', state='star filled', name='build strip ready key star'),
            text(S, Box.ltrb(sb.x1 + r05(S.pad_s / 2), b.y, b.x1 - S.pad_s, b.y1), K('run.hud.ready'), 'hud_tag', name='build strip ready key word')]


def _strip_els(S, sp):
    """The strip a plan laid (p.strip), in its form."""
    if sp.form in (None, 'over'):
        if sp.panel: return [w.strip_panel(S, sp.box, sp.items, sp.cols, ready=sp.ready, **sp.kw)]
        return [w.build_strip(S, sp.box, sp.items, 2 * SLOTS, fit=sp.fit, ready=sp.ready)]
    if sp.panel:
        b = sp.box; inner = b.inset(S.panel_in)
        g = _strip_marked(S, Box(inner.x + sp.lw, inner.y, inner.w - sp.lw, inner.h), sp.items, sp.cols, sp.ready, **(sp.kw or dict(large=True)))
        key = _ready_key(S, inner.x, g.slots[0].cy) if sp.form == 'key' else []
        e = el(b, 'build strip panel', part='panel.frame', children=[g] + key); e.inner = inner
        return [e]
    if sp.form == 'key':
        x0 = r05(sp.box.cx - (sp.lw + sp.fit.w) / 2)
        g = _strip_marked(S, Box(x0 + sp.lw, sp.box.y, sp.fit.w, sp.box.h), sp.items, 2 * SLOTS, sp.ready, fit=sp.fit)
        return [g] + _ready_key(S, x0, g.slots[0].cy)
    return [_strip_marked(S, sp.box, sp.items, 2 * SLOTS, sp.ready, fit=sp.fit)]
def _pair(hand): return len(hand.cards) == 2 and all(c['kind'] == 'supplies' for c in hand.cards)


def _hud_foot(S, state, keys=None):
    """The foot of what the HUD keeps drawn where the hand's head stands (point 35; correction 14 (a)). With no
    keys: the foot of all that stays drawn under the Level up (dk.hud's room `stays`: the experience bar, the seal,
    the level row, the clock, the Pause box; the seal and the clock stand 4 and 4.5 pt under the row's own foot).
    With keys: the lowest foot of those rooms (the wide shapes' head stands under the clock)."""
    R = hud.rooms(S, state)
    if keys: return max(R[k].y1 for k in keys if R.get(k) is not None)
    if R.get('stays') is not None: return R['stays'].y1
    if R.get('level_row') is not None: return R['level_row'].y1
    return max(R[k].y1 for k in ('level', 'health', 'clock', 'gold', 'pause') if R.get(k) is not None)


# ------------------------------------------------------------------ the card
TAGS_MOST = 3       # P2C-156 (b): no card wears more than three tags (the kind and two states)
def _shown_flags(c):
    """The state tags a card wears. P2C-156 (b): on a held card `Held` stands in `New`'s place, always; the rank line
    under the name still reads `New` (`run.card.rank_new`), so nothing is told less. P2C-165 (b): a card wears three
    tags at most, the kind among them; what yields, in this order: `New`, then `Mutation` (the card's foot line names
    the mutation in words, and nothing else on the card says it is held). So a found weapon with a mutation, held,
    reads `Weapon` `Found` `Held`."""
    fl = list(c['flags'])
    if 'held' in fl and 'new' in fl: fl = ['held' if f == 'new' else f for f in fl if f != 'held']
    for f in ('new', 'mutation'):
        if 1 + len(fl) > TAGS_MOST and f in fl: fl.remove(f)
    return fl


def _face(S, c, pair=False, corner_w=0):
    """What w.choice_card() takes for one card of a hand. pair: the hand of two Supplies cards (correction 15 (6):
    the name in `head`, the line in `body`). corner_w: what the card's free corner must hold (the marks)."""
    d = dict(name=c['name'], art=art.path(c['art']))
    if corner_w: d['corner_w'] = corner_w
    d['badges'] = [(K(_KIND[c['kind']]), False)] + [(K(_FLAG[f]), True, _BADGE_ICON[f]) if f in _BADGE_ICON else (K(_FLAG[f]), True) for f in _shown_flags(c)]
    if c['element']: d['kind'] = K(f'card.element.{c["element"]}')
    if c['rank'] is not None:
        frm, to = c['rank']; d['rank'] = (to, RANKS)
        d['rank_words'] = K('run.card.rank_new') if frm == 0 else K('run.card.rank_change', **{'from': frm, 'to': to})
    if c['tags']: d['stats'] = list(c['tags'])
    if c['desc'] is not None: d['desc'] = c['desc']
    ft = [([art.path(a) for a, _ in icons], wd) if icons else wd for icons, wd in c['foot']]       # the lead's finding (d) of 1:16 AM: nothing but the picture (no tick on a carried one)
    if ft: d['foot'] = ft
    if c.get('frame'): d['frame'] = c['frame']                  # the equipped cosmetic Card Frame (rule B5), a kit id of kind `frame` (stamp 24a)
    if pair:
        d['name'] = w.L(c['name'], 'head', lines=2, pitch=1.0); d['desc'] = w.L(c['desc'], 'body', lines=3)
    return d


def _one_open(S):
    """Point 22 (after 20 (f)): past the order, by the heaviest legal hand, a shape at a Text size shows one choice
    open: every choice its picture, name, kind pill, rank words, pips and badges; the choice in focus also its stat
    and foot lines. Fixed per shape and Text size, never per hand: both phones at 125% and 150%, the iPad at 150%,
    the computer never; never at 100%."""
    if S.is_phone: return S.text_scale > 1.0
    return S.name == 'ipad' and S.text_scale >= 1.5


def _open_at(S, st, n):
    """The choice that is open where _one_open(S): the one in focus, the first on arrival."""
    if not _one_open(S): return None
    return min(max(int(st.get('open', st.get('focus') or 0)), 0), n - 1)


def _air(S, on): return getattr(S, 'badge_air', S.pad_s) if on else getattr(S, 'badge_air_min', S.pad_s / 4)       # point 24 (c): the air under the badges, 8 pt, the first thing the order gives up (then 2)
_AIR = 'badge_air' in w.choice_card.__code__.co_varnames[:w.choice_card.__code__.co_argcount + w.choice_card.__code__.co_kwonlyargcount]
_OPEN = 'open' in w.choice_card.__code__.co_varnames[:w.choice_card.__code__.co_argcount + w.choice_card.__code__.co_kwonlyargcount]


# P2C-153 (a): a card's tags stand in one row on its rim, never inside; all cards of a hand wear them at the largest of
# the three Text sizes at which every row holds, never under 100%. The library's hook (the layout library builder's mail
# of 1:20 PM MT, Dec 1): `badge_scale=` on w.choice_card() and w.choice_card_h(), the sizes to try from
# shapes.tag_scales(S), largest first; with it a row that does not ride is not drawn and `.rides` is False.
_TAG_SCALES = shapes.tag_scales        # live with the library's eighteenth stamp (Dec 1, 2:11 PM MT)


def _card_h(S, W, f, a, form, open_=None, air=None, tags=None):
    kw = {}
    if tags is not None: kw['badge_scale'] = tags
    if open_ is not None:
        if _OPEN: kw['open'] = open_
        elif not open_: f = {k: v for k, v in f.items() if k not in ('stats', 'desc', 'foot')}     # until the library's open= lands
    if air is not None and _AIR: kw['badge_air'] = air
    return w.choice_card_h(S, W, f, art=a, form=form, **kw)


def _foot_w(S, face):
    """The least width a card's foot holds in at its longest fill, inside its lines (0: no foot)."""
    out = 0
    for ln, arts, _ in w._foot_items(face.get('foot')):
        lead = len(arts) * (S.foot_art + S.pad_s / 2); x = lead + 40
        while ln.need(S, x - lead) > ln.cap(S) and x < 2000: x += 0.5
        out = max(out, x)
    return out


def _name_one(S, face, plan, role):
    """The sideways row: the least width of the name's column (the name and its kind pill) at which the name stands
    on one line; 0 where the card has no name or its own plan already lays the name on two lines. The pill's share
    is the library's own: the plan hands back the width the name is laid in (.name_w, stamp 24, F)."""
    nm = face.get('name')
    if nm is None or not role: return 0
    ln = nm if isinstance(nm, w.L) else w.L(nm, role, lines=2, pitch=1.0)
    kg = (plan.mid_w - plan.name_w) if plan.name_w else 0     # F of stamp 24: the library hands back the width the name is laid in, beside its pill
    if ln.need(S, plan.mid_w - kg) > 1: return 0
    x = ln.width(S)
    while ln.need(S, x) > 1 and x < plan.mid_w - kg: x += 0.5
    return x + kg


def _hand_plan(S, W, hand, well, form=FORM, mode=None, one=None, air=None, shut=False, name_role=None, level=None):
    """The cards of a hand in a width, the picture at that height: NS(faces, kw (what each card takes), hs, over
    (the badges' half over a card), more). One name size for the hand, the smaller any card needs; each card hugs
    its own words (correction 14 (b)). one: the open choice where one is open; the others are laid closed, and
    `more` is what the hand grows by when its heaviest choice is the open one, so the plan holds whichever the
    player opens. shut: every choice closed (a list beside a pane). name_role: the name's role for the whole hand
    (P2-39: `name` on the closed rows of a hand that is still over at the order's last step)."""
    pair = _pair(hand); a = r05(well * PAIR_WELL) if pair else well
    # each card keeps free the corner its own marks ask: a card that cannot be picked (a held one, with its four
    # badges; a Supplies card) carries no pick mark, so a pick step leaves it as it stood when the hand arrived
    cws = [_marks_w(S, len(_edge_marks(S, _card_marks(S, c, i, mode)))) for i, c in enumerate(hand.cards)]
    faces = [_face(S, c, pair, cw) for c, cw in zip(hand.cards, cws)]
    opens = [None] * len(faces) if (one is None and not shut) else [False if shut else i == one for i in range(len(faces))]
    ts = None
    for ts in _TAG_SCALES(S):               # largest first; the last is 100%
        if all(_card_h(S, W, f, a, form, o, air, ts).rides for f, o in zip(faces, opens)): break
    ps = [_card_h(S, W, f, a, form, o, air, ts) for f, o in zip(faces, opens)]
    role = None if pair else (name_role or ('name' if any(p.name_role == 'name' for p in ps) else 'name_l'))
    base = dict(art_size=a, form=ps[0].form)
    if role:
        base['name_role'] = role; faces = [dict(f, name_role=role) for f in faces]
        ps = [_card_h(S, W, f, a, form, o, air, ts) for f, o in zip(faces, opens)]
        faces = [{k: v for k, v in f.items() if k != 'name_role'} for f in faces]
    sws = [p.side_w for p in ps if p.side_w]
    rowform = S.name == 'sideways_phone' and ps[0].form == 'columns' and one is None and not shut and not pair
    if ps[0].form == 'columns' and one is None and not shut and (len(set(sws)) > 1 or (rowform and sws)):
        # one stat column for the hand (point 20 (g): the rows read as a table), as w.choice_fit() takes it: the
        # widest any card asks, so no stat line and no description wraps more than its own card planned; not wider
        # than the narrowest name column lets it be where the library says what a name needs (room2, mid_need)
        sw = max(sws)
        if all(hasattr(p, 'room2') and hasattr(p, 'mid_need') for p in ps): sw = max(0, min(sw, min(p.room2 - p.mid_need for p in ps if p.side_w)))
        if rowform:
            # round 3 read (Dec 2, 2026): a name its own card lays on one line stays on one line. The widest ask of a
            # hand may be a Supplies card's (no stat line: its sentence asks a share of the row, w.CARD_SIDE), and it
            # parted `Knight's` from `Lance` beside blank parchment. Only such an ask gives way: the stat column is
            # never narrower than the widest a card with stat lines asks (lo), so no stat line wraps for a name
            lo = max([p_.side_w for f, p_ in zip(faces, ps) if f.get('stats') and p_.side_w] + [0])
            for f, p_ in zip(faces, ps):
                n1 = _name_one(S, f, p_, role)
                if n1 and p_.side_w: sw = min(sw, max(lo, p_.mid_w + p_.side_w - n1))
            # the sideways row: the foot stands under the name, so the stat column leaves the name's column what the
            # foot needs at its longest fill (P2-60: `Evolves Cinder Hatchets or Cinder Hatchets` on two lines)
            for f, p_ in zip(faces, ps):
                fw = _foot_w(S, f)
                if fw and p_.side_w: sw = min(sw, max(0, p_.mid_w + p_.side_w - fw))
        sw = math.floor(sw * 2) / 2; base['side_w'] = sw
        fs = [dict(f, side_w=sw, **({'name_role': role} if role else {})) for f in faces]
        ps = [_card_h(S, W, f, a, form, o, air, ts) for f, o in zip(fs, opens)]
    if (_LEVEL if level is None else level) and ps[0].form == 'tall' and one is None and not shut and len(faces) > 1:
        # P2C-33: cards read across share the height of their head and of their foot: the two rules stand level
        cx, _ = w.choice_in(S); fx0 = {k: base[k] for k in ('name_role', 'side_w') if k in base}
        level = dict(head_h=max(p.top_h for p in ps), foot_h=max((w.card_foot_h(S, W - 2 * cx, f.get('foot')) if f.get('foot') else 0) for f in faces))
        base.update(level); ps = [_card_h(S, W, dict(f, **fx0, **level), a, form, o, air, ts) for f, o in zip(faces, opens)]
    if air is not None and _AIR: base['badge_air'] = air
    if ts is not None: base['badge_scale'] = ts
    kw = [dict(base, **({'open': o} if (o is not None and _OPEN) else {})) for o in opens]
    if not pair:
        # the lead's finding (b) of 1:16 AM: where a card's words set its height its picture is as large as the
        # card lets it be, up to the shape's well, at no cost in height (the order's smaller picture is for a
        # hand that does not hold, not for a card with room)
        fx = {k: base[k] for k in ('name_role', 'side_w', 'head_h', 'foot_h') if k in base}
        for i, (f, o) in enumerate(zip(faces, opens)):
            for v in _wells(S):
                if v <= a: break
                if _card_h(S, W, dict(f, **fx), v, form, o, air, ts).h <= ps[i].h + TOL: kw[i]['art_size'] = v; break
        m = min(k.get('art_size', a) for k in kw)       # P2C-56 (c): the pictures of one hand are one size, the least any card of it needs (as painted)
        for k in kw: k['art_size'] = m
    if not _OPEN: faces = [f if o in (None, True) else {k: v for k, v in f.items() if k not in ('stats', 'desc', 'foot')} for f, o in zip(faces, opens)]
    more = 0
    if one is not None and not shut:
        full = [dict(f, **({'name_role': role} if role else {})) for f in [_face(S, c, pair, cw) for c, cw in zip(hand.cards, cws)]]
        op = [_card_h(S, W, f, a, form, True, air, ts).h for f in full]; cl = [_card_h(S, W, f, a, form, False, air, ts).h for f in full]
        grow = [o - c for o, c in zip(op, cl)]; more = max(grow) - grow[one]
    return NS(faces=faces, kw=kw, hs=[p.h for p in ps], over=max(p.over for p in ps), more=more, tags=ts, rides=[bool(getattr(p, 'rides', True)) for p in ps])


def _wells(S):
    out = []; v = S.card_well
    while v > S.art_min: out.append(v); v -= 2
    return out + [S.art_min]


def _corner(S): return S.grown(S.cap_h, 'fine')    # a key cap's height; the pick step's tool icon is as high
def _marks_w(S, n): return n * _corner(S) + (n - 1) * S.pad_s / 2 if n else 0
def _can_pick(c): return c['kind'] != 'supplies' and 'held' not in c['flags']          # what Hold and Banish may pick
def _card_marks(S, c, i, mode):
    """What a card carries in its free corner: the quick-pick key cap where keys are in hand, and in a pick step the
    pressed tool's icon on a card that may be picked (R16 (3))."""
    marks = [('cap', str(i + 1))] if S.device == 'keys' else []
    if mode and _can_pick(c): marks.append(('icon', mode))
    return marks
try: _MARK_INK = measure._styles()['icon_colors']['dark']      # the kit's dark icon ink on a gold face (styles.json `icon_colors.dark`), as a gold button's icon
except Exception: _MARK_INK = '#23150a'
# The pick step's icon (R16 (3)) stands on the picture's lower right corner. I11, taken in P2C-104 (c), for the iPad
# and the computer; P2C-127 (a): the two phones too, so that P2C-104 (a) holds as written (a hand settles by its
# arrival alone): a mark on the top edge stands 2 pt higher over a card than its badges and can send them inside.
# P2C-156 (c), amending P2C-104 (c): the quick-pick key cap leaves the card's top edge too. Where keys are in hand it
# stands on the upper left corner of the card's picture, inside the picture's frame, at a card cap's own size, on
# every card, at every Text size, on all four shapes (a number beside a state tag reads as that tag's count).
MARK_ON_WELL = {'ipad': True, 'computer': True, 'upright_phone': True, 'sideways_phone': True}
WELL_RIM = 2        # pt: the library sets a card's picture 2 inside its well (w.well(): `a.inset(2)`): the frame ends there
def _on_well(S, mark): return MARK_ON_WELL.get(S.name, False) and mark[0] in ('icon', 'cap')
MARK_LEAST = 16     # pt: PROPOSAL: under this the pick step's icon is not drawn and the hand names a MISS (its glyph is 0.6 of it)
def _edge_marks(S, marks):
    """The marks the card's top edge must hold. The pick step's icon is not one of them: a top edge that holds the
    badges does not always hold a mark beside them (MEASURED: iPad 125%, a card with Weapon, New and Mutation), the
    badges would go inside and the card would grow by up to 45 pt on a press; and a mark stands 2 pt higher over
    a card than its badges (MEASURED on the upright phone at 100%: 49 of the 604 heaviest hands then gave up a
    strip, a picture size or the HUD on arrival for a mark they show only in a pick step)."""
    return [m for m in marks if not _on_well(S, m)]
def _marks(S, card, marks):
    """The marks of a card, on its picture: the key cap on the upper left corner, inside the frame, at its own
    size; the pick step's icon on the lower right corner, never more than a quarter of the picture and clear of
    the cap. (A mark not on the picture, were a shape to have one, stands at the right end of the top edge, which
    the library keeps free: `corner_w`.) None where the picture or the edge does not hold its marks."""
    if not marks: return []
    c = _corner(S); g = S.pad_s / 2; em = _edge_marks(S, marks); need = _marks_w(S, len(em))
    edge = card.corner
    if em and (edge is None or edge.w < need - TOL): return None
    out = []; x = edge.x1 - need if em else 0; cy = edge.cy if em else 0; capb = None
    for kind, what in marks:
        if _on_well(S, (kind, what)):
            wl = card.well
            if wl is None: return None
            if kind == 'cap':
                kw_, kh_ = _cap_size(S, what, None); art_ = wl.inset(WELL_RIM)
                if kw_ > art_.w + TOL or kh_ > art_.h + TOL: return None
                b = capb = Box(art_.x, art_.y, kw_, kh_)  # the upper left, inside the frame
            else:
                cw = min(c, r05(min(wl.w, wl.h) / 2))       # never more than a quarter of the picture
                if capb is not None:                        # nothing lies on another (P2C-147 (c)): the icon keeps S.pad_s / 4 from the cap
                    cw = min(cw, math.floor(max(wl.x1 - capb.x1, wl.y1 - capb.y1) - S.pad_s / 4))
                if cw < MARK_LEAST: return None
                b = Box(wl.x1 - cw, wl.y1 - cw, cw, cw)     # the lower right: a weapon's picture runs from the lower left to the upper right
        else: b = Box(x, cy - c / 2, c, c); x += c + g
        if kind == 'cap': out.append(w.cap(S, b, what, name=f'key cap {what}'))
        else: out.append(part(b, 'node.badge', name=f'{what} mark', icon=f'icon.{what}', icon_h=r05(b.h * 0.6), icon_color=_MARK_INK))
    return out


# ------------------------------------------------------------------ the head
def _head_words(hand, mode):
    """(words, counter, the heads that share its size). Correction 15 (4): in a pick step the prompt alone stands
    in the head's place, in mixed case, with no counter. PROPOSAL: the two prompts share one size between them and
    the title keeps its own."""
    if mode: return K(f'run.card.pick_{mode}'), None, [K(f'run.card.pick_{m}') for m in ('hold', 'banish') if m != mode]
    counter = K('run.card.queue', **{'from': hand.queue[0], 'to': hand.queue[1]}) if hand.queue else None
    return K('run.card.title'), counter, []


# ------------------------------------------------------------------ the tools
def _cap_shown(S, t):
    """(glyph, kind) of the cap a tool shows on this device, or None on touch."""
    if not S.shows_focus: return None
    return (KEY[t], None) if S.device == 'keys' else PAD[t]


def _cap_size(S, glyph, kind): b = w.cap(S, Box(0, 0, 9999, _corner(S)), glyph, kind=kind).b; return b.w, b.h


def _cap_most(S, t):
    """The widest cap a tool can show with the bindings in force: its key, its controller button and that button's
    name on the other two sets (G2R-10 (2)). The hand is planned for it on every device, touch too."""
    glyph, kind = PAD[t]
    return max([_cap_size(S, KEY[t], None)[0], _cap_size(S, glyph, kind)[0]] + [_cap_size(S, x, kind)[0] for x in PAD_OTHER.get(t, ())])


def _tool_far(t):
    """A tool's words at the longest fill the plan can reach (N17: one digit of charges), and Cancel where the
    tool can read it: [(words, icon)]."""
    if t == 'skip': return [(K('run.card.tool_skip'), 'skip')]
    out = [(F(strings.longest(f'run.card.tool_{t}', charges='9'), 'longest'), ICON[t])]
    return out + ([(K('run.card.tool_cancel'), 'close')] if t in ('hold', 'banish') else [])       # P2C-88: a tool plate's word in mixed case


def _xp_far(): return F(strings.longest('run.card.tool_skip_xp', xp='9,999'), 'longest')
def _xp_h(S): return r05(S.type_size('small') * 1.2 + 0.249)
def _xp_w(S): return width_of(S, _xp_far(), 'small', 'number_gold') * S.type_size('small') / S.drawn('small')



def _plate(t, spent=False): return 'button.small.iron' if (t == 'skip' or spent) else 'button.small.gold'      # point 23 (a): the kit's plate with no rivets


def _tool_in(S, t): return w.frame_in(S, _plate(t))      # from a tool's end to what it holds: the band and its air


def _tool_room(S, cw, t, capped):
    """The width a tool's plate cw wide leaves its icon and word (point 23): the run is from band to band
    (w.frame_in); with a cap, the cap stands at the trailing end inside the band and S.pad_s parts it from the
    word. capped: the widest cap the tool can show (G2R-10 (2))."""
    return cw - 2 * _tool_in(S, t) - ((_cap_most(S, t) + S.pad_s) if capped else 0)


def _content(S, wd, t, icon, i):
    """The width of a tool's icon, gap and word at step i (the library's own count: w.button_w less the ends)."""
    gold = t != 'skip'
    return w.button_w(S, wd, 'tool', gold, icon, i) - (1000 - w.button_room(S, 'tool', 1000, gold, None, icon))


def _holds(S, cw, t, i, icons, capped):
    """True where a tool's plate cw wide holds its words at step i of the tool's ladder, at their longest fill
    (N17); capped: with the widest cap it can show."""
    for wd, icon in _tool_far(t):
        ic = icon if icons else None
        if _content(S, wd, t, ic, i) > _tool_room(S, cw, t, capped) + TOL: return False       # the spent plate has the tool's own room: the plate never changes
    if t == 'skip' and _xp_w(S) + 2 > _tool_room(S, cw, t, capped) + TOL: return False       # the number stands under the word, in the room the cap leaves
    return True


def _tool_plan(S, width, rows):
    """How the tools stand in a room that wide (point 23, which replaces G2R-10 (3) (i) to (iv)): NS(rows, touch,
    capped, i, icons). The plates are planned for their widest state and never change with the device; the
    inside of a plate is laid for the state it is in. On touch: icon, word and count at the `tool` size (23 (b)).
    With a cap: the icon stays where it holds with the cap at the `tool` size; else the icon is not drawn; else
    the word steps down its ladder (23 (c)). One answer for the four tools in each state. A row of four that does
    not hold stands as two rows of two (point 36), and last one under the other."""
    n = min(3, len(w.button_sizes(S, 'tool')))              # the ladder to its third step, 0.72 (correction 15 (5))
    def ok(i, icons, capped):
        return all(_holds(S, (width - S.gap * (len(row) - 1)) / len(row), t, i, icons, capped) for row in rows for t in row)
    last = len(rows) == len(TOOLS)
    touch = (True, 0) if ok(0, True, False) else None
    if touch is None and last: touch = next(((ic, i) for ic in (True, False) for i in range(n) if ok(i, ic, False)), None)
    capped = next(((ic, i) for ic, i in [(True, 0)] + [(False, i) for i in range(n)] if ok(i, ic, True)), None)
    if touch is None or capped is None:
        if len(rows) == 1: return _tool_plan(S, width, [list(TOOLS[:2]), list(TOOLS[2:])])
        if not last: return _tool_plan(S, width, [[t] for t in TOOLS])
        return None
    now = capped if S.shows_focus else touch
    return NS(rows=rows, touch=touch, capped=capped, icons=now[0], i=now[1])


def _helper(S, t, hand, mode):
    """The line under a tool: its helper, or the reason it is dimmed in the helper's place (R17, rule DR)."""
    reason = hand.dim.get(t) if (hand is not None and not mode) else None
    if S.is_phone: return w.L(K(reason or f'run.card.help_{t}'), 'fine', tone='bold', lines=2)         # point 20 (c): whole, on two lines
    return w.L(K(reason or f'run.card.help_{t}'), 'small', tone='bold', lines=3)


def _hg(S): return S.pad_s / 2          # a tool to its helper line


HELPERS = {('ipad', 1.0), ('computer', 1.0), ('computer', 1.25)}       # P2-40: at 125% and 150% only where every legal hand holds with them. Counted 1:20 AM Dec 1 (COUNT-14.md): the computer at 125% holds (740.5 of 778.5, the strip given up, pictures 67); the iPad at 125% (589 of 538) and both at 150% (584.5 of 538; 875 of 778.5) do not
def _helpers(S):
    """Point 22 (a): the tools never move, so the helper lines are fixed per shape and Text size, never per hand:
    drawn on the iPad and the computer at Text size 100%, nowhere else."""
    return (S.name, S.text_scale) in HELPERS


# A pick step's caption on the phones and the order. True (P2C-104 (a), which amends 22 (a)'s third place): a hand
# settles by its arrival; no card, picture or strip gives way to the caption and the panel does not rise for it. A
# pick step draws its caption where the hand holds it as it stands, the air under the badges closed to its least
# first; where it does not hold, the caption is not drawn for that step. False: the way built before the ruling
# (the hand settled on the step of the order that also held its two pick steps with their captions).
CAPTION_YIELDS = True


def _caption(S, mode):
    """Point 22 (a), exact rule C6 on the two phones, where no helper line is drawn: the caption of Hold or of
    Banish stands as the first line of its pick step where the hand holds it (P2C-104 (a), CAPTION_YIELDS above).
    What a hand gives up is decided when the hand arrives (22 (c)): a pick step keeps the hand's strip, pictures
    and rise."""
    if mode not in ('hold', 'banish') or not S.is_phone: return None
    if S.text_scale >= 1.5: return None        # P2-40: at 150% a pick step draws no caption (the upright phone; PROPOSAL: the sideways phone too, _say())
    return w.L(K(f'run.card.help_{mode}'), 'fine', tone='bold', lines=2)


def _tools_h(S, width, hand, mode, pl, helpers):
    """(height, each row's helper height) of the tools in that width. A row is as high in every state of the
    hand: the tools stay where the thumb learned them."""
    hs = []
    for row in pl.rows:
        cw = (width - S.gap * (len(row) - 1)) / len(row); hh = 0
        if helpers:
            for t in row: hh = max(hh, _helper(S, t, hand, mode).h(S, cw), _helper(S, t, None, None).h(S, cw))
        hs.append(hh)
    return sum(S.tool_h + (_hg(S) + hh if hh else 0) for hh in hs) + S.gap * (len(hs) - 1), hs


DARK_ICONS = ('reroll', 'hold', 'banish')      # painted in dark ink (P2C-147 (i))
def _tool(S, box, t, hand, mode, pl, focus=False):
    """One tool (points 23 and 36): the gold plate while a charge is left, Skip on iron, a spent tool on the dark
    plate, none with rivets; its icon, its word and its count on one line, centred; on keys or a controller its
    cap at the trailing end inside the frame's band (R18); Skip's number in gold under its word, as painted. Laid
    here, not by w.button(): the library's button keeps its word between two rivets and takes no cap."""
    pressed = mode == t; name = f'tool {t}'
    spent = (not pressed) and hand.dim.get(t) == 'run.card.tool_dim_used'
    gold = t != 'skip' and not spent
    dim = (t in hand.dim and not spent) or (mode is not None and not pressed)
    state = ('armed' if t == 'banish' else 'selected') if pressed else 'spent' if spent else 'disabled' if dim else None
    if pressed: wd, icon = K('run.card.tool_cancel'), 'close'
    elif t == 'skip': wd, icon = K('run.card.tool_skip'), 'skip'
    else: wd, icon = K(f'run.card.tool_{t}', charges=hand.tools[t]), ICON[t]
    if not pl.icons: icon = None
    shown = _cap_shown(S, t); number = t == 'skip'
    pid = _plate(t, spent); style = 'button_on_gold' if gold else 'button_on_iron'
    sizes = w.button_sizes(S, 'tool', box.h); size = sizes[pl.i]
    a = _tool_in(S, t); x0 = box.x + a; x1 = box.x1 - a; kids = []
    if shown:
        glyph, kind = shown; cw, chh = _cap_size(S, glyph, kind)
        cb = Box(x1 - cw, box.cy - chh / 2, cw, chh)
    room = Box.ltrb(x0, box.y, x1, box.y1)
    if number:
        # Skip: the word, the number under it
        # The number is a part of the button's word: it keeps its size at 100% at every Text size (P2C-143 (m): a
        # button's word is never drawn larger at 125% or 150%). MEASURED on round 1's pictures at 150% (Dec 1, 7:30
        # PM MT): grown, the two lines were as high as the plate on the phones (52 of 52 pt, the word on the band),
        # 2.5 pt higher on the iPad and 8.5 px higher on the computer, where the cap stood 9 px over the plate's top.
        lh = r05(size * 1.2 + 0.249); nh = _xp_h(S)
        # The cap stands on the plate's middle, as on the other three tools (G2R-10 (3)): the four caps in one line.
        # It stood on the word's line while the grown number asked the plate's whole room; at 150% it was higher
        # than that line. The word and the number are centred in the room the cap leaves.
        blk = (Box.ltrb(room.x, room.y, cb.x - S.pad_s, room.y1) if shown else room).centre(h=lh + nh); top = blk.top(lh); nb = blk.bottom(nh)
        wt = el(top, f'{name} word', style=style, size=size, scales=False, icon=icon_id(icon) if icon else None, icon_h=r05(lh * 0.8) if icon else None)
        kids.append(text(S, nb, K('run.card.tool_skip_xp', xp=hand.xp), 'small', scales=False, style='button_on_iron' if dim else 'number_gold', name=f'{name} number'))
    # THE KIT SWITCH (P2C-140 (e); the library builder's lines of 11:52 AM MT, Dec 1): a spent tool names the tool's
    # own dashed plate (`button.tool.spent`, by code: P2C-131 (c)), a dim one the laid dead plate (`button.disabled`:
    # P2C-67 (f), P2C-130 (g)). A STAND-IN note is written only where a piece is not loaded. `button.small.gold` and
    # `icon.hold` are the kit's painted pieces since 11:50 AM MT, Dec 1: their two notes are gone (P2C-147 (p)).
    notes = []
    sw_spent = w.kit_piece('button.tool.spent') if spent else None
    sw_dead = w.dead_plate(box.w, box.h) if (state == 'disabled' and not spent) else None
    if sw_spent: pid = sw_spent
    elif sw_dead: pid = sw_dead
    elif spent: notes.append('STAND-IN: button.small.iron, disabled, for button.tool.spent, the dashed dark plate of a spent tool (Part 1 point 36)')
    elif state == 'disabled': notes.append('STAND-IN: the plate greyed by code for button.disabled, the dead plate (P2C-67 (f))')
    # P2C-147 (i): an icon reads on its ground. The kit's Reroll, Hold and Banish icons are dark ink for the gold plate
    # (MEASURED on the kit's files, the mean colour of the opaque pixels: 64, 33, 5; 61, 31, 4; 62, 32, 4; Skip's is
    # light, 180, 163, 137). A spent or a dim tool is a dark plate: it wears the icon's light take where the kit has one
    if icon in DARK_ICONS and state in ('spent', 'disabled'):
        if f'icon.{icon}.light' in kit_ids(): icon = f'{icon}.light'
        else: notes.append(f'STAND-IN: icon.{icon}, dark ink, on a dark plate (a faint icon, P2C-147 (i)); the piece owed is icon.{icon}.light')
    note = '; '.join(notes) if notes else None
    if number:
        words(wd).put(wt)
        if shown: kids.append(w.cap(S, cb, glyph, kind=kind, name=f'{name} cap {glyph}'))
        e = el(box, name, role='secondary', kind='tool', part=pid, state='disabled' if spent else state, focus=focus, children=[wt] + kids, note=note)
    else:
        # the word is the plate's own label, as on the library's button: a dim or spent tool then wears the
        # 'disabled' lettering over its greyed plate (ink on the greyed gold reads 2.6 to 1); the cap keeps its
        # room at the trailing end by the label's own inset
        if shown: kids.append(w.cap(S, cb, glyph, kind=kind, name=f'{name} cap {glyph}'))
        e = el(box, name, role='secondary', kind='tool', part=pid, state='disabled' if spent else state, focus=focus, style=style, size=size,
               scales=False, icon=icon_id(icon) if icon else None, icon_h=r05(box.h / 2) if icon else None,
               pad=(a, a + (cw + S.pad_s if shown else 0)), children=kids or None, note=note)
        words(wd).put(e); wt = e
    e.btn = (sizes, pl.i); e.word = wt; e.kind = 'tool'
    return e


def _tools(S, box, hand, mode, pl, hs, focus=None):
    """The four tools inside the box as the plan lays them; under each its helper line where the row has one."""
    y = box.y; out = []
    for row, hh in zip(pl.rows, hs):
        cells = Box(box.x, y, box.w, S.tool_h).across(len(row), S.gap)
        for t, b in zip(row, cells):
            out.append(_tool(S, b, t, hand, mode, pl, focus=focus == t))
            if hh:
                ln = _helper(S, t, hand, mode)
                out.append(ln.make(S, Box(b.x, b.y1 + _hg(S), b.w, ln.h(S, b.w)), align='center', valign='top', name=f'tool {t} helper'))
        y += S.tool_h + (_hg(S) + hh if hh else 0) + S.gap
    return out


# ------------------------------------------------------------------ the plan of a hand on a shape
_L1, _L2 = 'run.teach.first_card', 'run.teach.first_card_tools'
# P2C-56 (f): the shapes and Text sizes that carry one lesson a hand, by the count of Dec 1, 4:20 to 5 AM (COUNT-14.md,
# `The count of P2C-56`): there a legal first hand misses with both plates. Upright 100% 3 of 60 by 2.5 pt, risen;
# upright 150% 678 of 1002 by 30.5; sideways 100% 7 of 50 by 15; sideways 150% all by 57.5; iPad 150% (the model
# first hand, by 8.5); computer 150% 50 of 60 by 35.5, risen. The other six hold with both.
LESSON_ONE = {('upright_phone', 1.0), ('upright_phone', 1.5), ('sideways_phone', 1.0), ('sideways_phone', 1.5), ('ipad', 1.5), ('computer', 1.5)}
def _lesson(S, st):
    """The lesson plates a hand carries (P2C-2, P2C-56 (f)): '' none; 'ab' both (the first hand where every legal
    first hand holds with both); 'a' `Choose a weapon or relic` alone (the first hand of a shape and Text size that
    carries one lesson a hand); 'b' the tools' lesson alone, over the tools (the second hand there).
    state['lessons']: True or 1 the first hand; 2 a hand on which the tools' lesson is due (the second hand, or a
    later one where it waited: P2C-76 (d))."""
    if '_lesson' in st: return st['_lesson']            # the count asks each in turn
    v = st.get('lessons')
    if not v: return ''
    one = (S.name, S.text_scale) in LESSON_ONE
    if v == 2: return 'b' if one else ''
    return 'a' if one else 'ab'


def _notice(S, width, side=False, which='ab'):
    """P2-41, the sideways phone: the first hand's one notice plate (P2-5, w.notice) in that width, both lessons in
    it, `Choose a weapon or relic` first. The library lays the two side by side where each holds on one line, else
    one over the other. P2C-56 (f): where the shape and Text size carry one lesson a hand, the plate holds the one
    sentence. NS(h, form, words: what w.notice() takes)."""
    ws = [K(k) for k, q in ((_L1, 'a'), (_L2, 'b')) if q in which]
    return NS(h=w.notice_h(S, ws, width), form='side' if w.notice_w(S, ws) <= width + TOL else 'stacked', words=ws)


def _notices(S, width, wide=False, which='ab'):
    """P2C-2, the upright phone, the iPad and the computer: the first hand's two lesson plates. `Choose a weapon or
    relic` under the head; the tools' lesson directly over the tools (on the upright phone on two lines, broken at
    its sentence end: P2-57, the lessons writer draws it). Upright: as wide as the cards. iPad and computer: each
    as wide as its words ask, centred (PROPOSAL: a plate as wide as the three cards is a bar of empty iron).
    NS(a, b: NS(w, h, words))."""
    out = {}
    for q, k in (('a', _L1), ('b', _L2)):
        if q not in which: out[q] = None; continue
        pw = w.notice_w(S, K(k), most=width) if wide else width
        out[q] = NS(w=pw, h=w.notice_h(S, K(k), pw), words=K(k))
    return NS(**out)


PLATE_AIR = 4       # pt: P2C-2: the air beside a lesson plate at its least (the last thing a first hand gives up)


def _share(spare, bases, most=GAP_MOST):
    """Correction 14 (b): spare room is shared by the gaps, each up to `most`; what is left lies over the tools
    (the last gap). The gaps, in pt."""
    gs = list(bases); T = min(gs)
    while T < most:
        T2 = min(most, T + 0.5); cost = sum(max(0, T2 - b) - max(0, T - b) for b in bases)
        if cost > spare + TOL: break
        spare -= cost; T = T2
    gs = [max(b, T) for b in bases]; gs[-1] += max(0, spare)
    return gs


def _plan_upright(S, st, hand):
    """Correction 14: the panel at the page's width from under the HUD's level row to the box's foot, one height
    for every hand; the small head; the build in one row of twelve; the cards, each as high as its words; the tools
    in two rows of two at the panel's foot. What gives way, in order ((h)): the gaps down to their least, the
    pictures down to S.art_min, the helper lines, the strip; then a miss is reported with its numbers."""
    mode = st.get('mode'); B = S.box; n = len(hand.cards)
    words_, counter, among = _head_words(hand, mode)
    W = B.w - 2 * S.panel_in; x = B.x + S.panel_in
    hd = w.head_h(S, W, words_, form='panel', small=True, counter=counter, among=among)
    P = Box.ltrb(B.x, _hud_foot(S, hand.hud) + hd.over + S.pad_s / 2, B.x1, B.y1)
    which = _lesson(S, st)
    host = 'a' in which                     # PROPOSAL: a pick step's caption stands in the first lesson plate's room, the plate not drawn while the step is open: no row moves
    w0, c0, a0 = _head_words(hand, None); t_h = w.head_h(S, W, w0, form='panel', small=True, counter=c0, among=a0).h      # the title's head: the hand's room on arrival
    def step(m_):
        """A pick step: (its caption with its gap, its head's height). The caption first takes what the shorter head leaves."""
        c_ = _caption(S, m_); c_h = (c_.h(S, W) + S.pad_s / 2) if (c_ and not host) else 0
        wd, cn, am = _head_words(hand, m_)
        return c_h, max(w.head_h(S, W, wd, form='panel', small=True, counter=cn, among=am).h, t_h - c_h)
    steps = {m_: (step(m_) if m_ else (0, t_h)) for m_ in (None, 'hold', 'banish')}
    bare = {m_: (0, max(h_, t_h)) for m_, (c_, h_) in steps.items()}           # a pick step with no caption: the head keeps the title's room, so no row moves
    cap = _caption(S, mode)
    # point 22 (c): what a hand gives up is decided when it arrives, never on a press. The order is settled on the
    # first step that holds on arrival and in both pick steps (each with its own head, caption and marks), so the
    # strip, the pictures and the rise are the same before and after a tool is pressed
    y1 = P.y1 - S.panel_in; helpers = _helpers(S)
    pl = _tool_plan(S, W, [list(TOOLS[:2]), list(TOOLS[2:])])
    if pl is None: raise LayoutError(f'the tools do not hold in {W:g} pt at any step (G2R-10): report to the lead')
    items = _strip_items(hand.build); ready = _strip_ready(hand.build)
    sf, sform, slw = _strip_lay(S, W, 2 * SLOTS, ready, split=SLOTS); sh = w.build_strip_h(S, W - slw, items, 2 * SLOTS, fit=sf, ready=ready if sform == 'over' else ())
    nt = _notices(S, W, which=which) if which else None      # P2-41, P2C-2, P2C-56 (f): the first hand: no strip; a lesson plate under the head, one directly over the tools
    form = _strip_form(S, st)
    dy = max(0, P.y - (B.y + hd.over))      # P2C-56 (e): the last step: the panel rises until its crest stands at the design box's top; the HUD is not drawn for that hand
    p = NS(shape='upright', panel=P, head=dict(head=words_, small=True, counter=counter, among=among), pl=pl, misses=[], gave=[],
           band=None, scroll=None, l1=None, l2=None, notices=[])
    one = _open_at(S, st, n); wells = [S.art_min] if (one is not None and S.text_scale >= 1.5) else _wells(S)      # 22 (c): the picture is 48 at 150%
    def at(air, strip, a, rise=False, role=None, pa=None, m=mode, capd=not CAPTION_YIELDS):
        hp = _hand_plan(S, W, hand, a, mode=m, one=one, air=_air(S, air), name_role=role); hs, ov, more = hp.hs, hp.over, hp.more
        th, ths = _tools_h(S, W, hand, m, pl, helpers); c_m, h_m = (steps if capd else bare)[m]
        gc = max(S.pad_min, ov + S.pad_s / 4)                   # card to card: the badges' half and a quarter of S.pad_s clear of it
        pa = S.pad_min if pa is None else pa                    # the air beside a lesson plate
        g1 = gc if pa >= S.pad_min else max(pa, ov + pa / 2)    # a plate to the first card: its badges' half and air
        A = nt.a if nt else None; Bp = nt.b if nt else None
        lead = 0 if (strip or A) else max(0, ov + S.pad_s / 4 - S.pad_s)   # nothing over the cards: the first card's badges clear the head's rule
        bases = []; fixed = lead
        if A: fixed += A.h; bases.append(pa if strip else g1)
        if strip: fixed += sh; bases.append(gc)
        bases += [gc] * (n - 1)
        if Bp: fixed += Bp.h + pa; bases.append(pa)             # the tools' plate directly over the tools; the cards' last gap stands over it
        else: bases.append(S.pad_min)
        need = fixed + sum(hs) + more + sum(bases) + th + c_m; room = (y1 - (P.y + h_m + S.pad_s)) + (dy if rise else 0)
        return NS(air=air, strip=strip, a=a, rise=rise, role=role, pa=pa, hp=hp, hs=hs, ov=ov, th=th, ths=ths, gc=gc, bases=bases, lead=lead, need=need, room=room, spare=room - need, ch=c_m, hh=h_m)
    # fourth list 22 (b) and P2C-56 (e), the upright's order, per hand: the pictures to 48; the gaps to their least
    # (inside every step); the air under the badges to its least; the strip not drawn; a lesson plate's air to 4
    # (P2C-2); then the panel risen. Room that returns goes to the pictures first (P2-39)
    lad0 = [(None, v, False) for v in wells] if ((nt and nt.a) or not form) else [(s_, a_, False) for s_, a_ in _ladder(S, [sf], wells)]
    lads = [lad0] + ([[(None, v, True) for v in wells]] if dy > TOL else [])
    stages = [(ld, q) for ld in lads for q in ((None, PLATE_AIR) if nt else (None,))]
    rest = [m_ for m_ in (None, 'hold', 'banish') if m_ != mode]
    def run(k):
        ld, q = stages[k]
        return _settle(ld, lambda air, strip, a, rise: at(air, strip, a, rise, None, q),
                       [lambda air, strip, a, rise, m_=m_: at(air, strip, a, rise, None, q, m_) for m_ in rest])
    for k in range(len(stages)):
        r = run(k)
        if r.holds: break
    if one is not None and not r.holds:
        # PROPOSAL (P2-39's last step taken to the upright phone; accepted in PART2-CORRECTIONS-1 for all three names):
        # a one-open hand still over at the order's last step takes `name` in place of `name_l`
        least = lambda role: min(at(False, r.strip, r.a, r.rise, role, r.pa, m_).spare for m_ in (None, 'hold', 'banish'))
        if least('name') > least(None) + TOL:
            r2 = at(True, r.strip, r.a, r.rise, 'name', r.pa); r = r2 if r2.spare >= -TOL else at(False, r.strip, r.a, r.rise, 'name', r.pa)
    if CAPTION_YIELDS and cap and steps[mode][0]:
        rc = at(True, r.strip, r.a, r.rise, r.role, r.pa, mode, True)
        if rc.spare < -TOL: rc = at(False, r.strip, r.a, r.rise, r.role, r.pa, mode, True)
        if rc.spare >= -TOL: rc.holds = getattr(r, 'holds', False); r = rc
        else: cap = None            # the caption is not drawn for this hand: its strip and pictures stand as they arrived
    air, strip, a, hp, hs, ov, th, ths, gc, bases, lead = r.air, r.strip, r.a, r.hp, r.hs, r.ov, r.th, r.ths, r.gc, r.bases, r.lead
    need = r.need; spare = r.spare; ch, hh = r.ch, r.hh
    y0 = P.y + hh + S.pad_s                 # the room of the hand; a pick step's caption stands at its top
    if r.rise:
        y0 -= dy; P = Box.ltrb(B.x, P.y - dy, B.x1, B.y1); p.panel = P
        p.gave.append(f'the HUD: the panel stands {dy:g} pt higher, its crest at the design box\'s top (P2C-56 (e))')
    p.rise = r.rise
    if nt and r.pa < S.pad_min: p.gave.append(f'the air beside the lesson plate{"s" if (nt.a and nt.b) else ""} at {r.pa:g} pt (P2C-2)')
    _gave(S, p, helpers, strip, _drawn(hp, a), sf, air, lesson=bool(nt and nt.a)); p.need, p.room = need, r.room
    if r.role: p.gave.append('the names in `name`, not `name_l` (PROPOSAL, after P2-39)')
    p.faces, p.kw, p.tools_hs, p.one, p.pane = hp.faces, hp.kw, ths, one, None
    p.tools = Box(x, y1 - th, W, th)
    p.caption = (Box(x, P.y + hd.h, W, ch - S.pad_s / 2), cap) if (cap and not host) else None; p.caption_in_plate = False
    y = y0 + ch
    if spare < -TOL:
        # a miss (correction 11: a screen that offers a choice does not scroll): reported with its numbers. The cards
        # are laid at their sizes in a window cut at the tools, so the picture shows what does not hold
        p.misses.append(f'the hand needs {need:g} pt and the panel gives {y1 - y0:g} pt{" risen" if r.rise else ""} with {("the two lesson plates, " if (nt.a and nt.b) else "the lesson plate, ") if nt else ""}'
                        f'{"the strip not drawn and " if (not strip and not (nt and nt.a)) else ""}the pictures at {a:g} pt: {-spare:g} pt over (point 22 (b), P2C-56 (e))')
        gs = bases
    else: gs = _share(spare, bases)
    gi = iter(gs)
    p.strip = None
    if nt and nt.a:
        if cap and host and cap.h(S, W) <= nt.a.h + TOL: p.caption = (Box(x, y, W, nt.a.h), cap); p.caption_in_plate = True
        else: p.notices.append(NS(box=Box(x, y, W, nt.a.h), words=nt.a.words))
        y += nt.a.h + next(gi)
    if strip: p.strip = NS(box=Box(x, y, W, sh), fit=sf, items=items, ready=ready, panel=False, form=sform, lw=slw); y += sh + next(gi)
    y += lead
    if nt and nt.b: p.notices.append(NS(box=Box(x, p.tools.y - r.pa - nt.b.h, W, nt.b.h), words=nt.b.words))
    p.cards = []
    for i, h in enumerate(hs):
        p.cards.append(Box(x, y, W, h)); y += h + (next(gi) if i < n - 1 else 0)
    if p.misses:
        top = p.cards[0].y - max(ov, _corner(S) / 2) - 1; p.scroll = Box.ltrb(x, top, x + W, p.tools.y - S.pad_min)
    return p


# P2C-12 and PART2-CORRECTIONS-1 section C (5): the strip's form is fixed per shape and Text size by the count over
# every legal hand, never per hand: 6 is two rows of six, 12 one row of twelve, 0 not drawn. The count is _count()
# below (`python3 -m screens.level_up` prints it and says where this table differs); COUNT-14.md has its numbers.
STRIP = {('upright_phone', 1.0): 12, ('upright_phone', 1.25): 12, ('upright_phone', 1.5): 12,       # the phones: one row of twelve, given up by a hand at the end of its order (22 (b), P2-39)
         ('sideways_phone', 1.0): 12, ('sideways_phone', 1.25): 12, ('sideways_phone', 1.5): 12,
         ('ipad', 1.0): 12, ('ipad', 1.25): 0, ('ipad', 1.5): 0,
         ('computer', 1.0): 12, ('computer', 1.25): 0, ('computer', 1.5): 0}
STRIP_FIRST = {}     # P2-41, P2C-2: no strip on a first hand, on any shape (PROPOSAL on the iPad and the computer: the build is one weapon and the two lesson plates take the room)
def _strip_form(S, st):
    if '_strip' in st: return st['_strip']          # the count asks each form in turn
    return (STRIP_FIRST if 'a' in _lesson(S, st) else STRIP).get((S.name, S.text_scale), 0)


def _ladder(S, strips, wells):
    """What a hand gives up, in order (RULINGS-3 T1 (3), correction 14 (h), point 22 (b)): the gaps go to their
    least inside every step; the strip takes its lower form where the shape has one; the pictures go down to
    S.art_min; the strip is not drawn for that hand. The helper lines are not in the order (22 (a)). (strip, well)."""
    out = []
    for k, s in enumerate(strips):
        for a in (wells if k == len(strips) - 1 else wells[:1]): out.append((s, a))
    return out + [(None, a) for a in wells]         # the strip gone, the room it leaves goes back to the pictures first (PROPOSAL, after P2-39's `when room returns`)


def _settle(lad, at, others=()):
    """The step of the order a hand stands at. lad: _ladder()'s steps; at(air, strip, well) gives an NS with .spare
    for the state being laid. others: the same call for the hand's other states (arrival and the two pick steps,
    each with its own head and caption). The hand settles, when it arrives, on the first step that holds in every
    one of its states, so a picture, the strip or the rise never comes or goes on a press (22 (c): decided when
    the hand arrives). Point 24 (c): the air under the badges is the first thing given up, and it is 8 pt where
    this state holds with it (P2-40: `air back to 8 first`), so it is asked again at the step the hand settles
    on. .holds: the step holds in every state. The pictures are then the size the state that asks the least draws
    (a card's picture is as large as its words let it be, and a pick mark can move a card's words), so no picture
    changes size on a press either."""
    for k, s in enumerate(lad):
        f = at(False, *s); fs = [f]; ok = f.spare >= -TOL
        if ok:
            for o in others:
                q = o(False, *s); fs.append(q)
                if q.spare < -TOL: ok = False; break
        if ok: break
    r = at(True, *lad[k])
    if r.spare < -TOL: r = f
    r.holds = ok
    if ok and others:
        qs = [r]                # each state as it stands: with the air of 8 where it holds it
        for o, f_ in zip(others, fs[1:]):
            q = o(True, *lad[k]); qs.append(q if q.spare >= -TOL else f_)
        for what in ('hp', 'ho'):
            kws = [k_ for q in qs if getattr(q, what, None) is not None for k_ in getattr(q, what).kw if 'art_size' in k_]
            if not kws: continue
            least = min(k_['art_size'] for k_ in kws)
            for k_ in getattr(r, what).kw:
                if 'art_size' in k_: k_['art_size'] = least
    return r


def _drawn(hp, a):
    """The picture size a hand is drawn at: the order's step, or what its cards' words let it be where that is more."""
    v = [k_['art_size'] for k_ in hp.kw if 'art_size' in k_]
    return max(a, min(v)) if v else a


def _gave(S, p, helpers, strip, a, first, air=True, lesson=False):
    p.helpers, p.strip_on, p.well, p.air = helpers, strip is not None, a, air
    if not air: p.gave.append('the air under the badges at 2 pt, not 8')
    if strip is None and lesson: pass                            # P2-41, P2C-2: a first hand has no strip by rule; nothing is given up
    elif strip is None: p.gave.append('the build strip')
    elif strip != first: p.gave.append('the build strip in one row of twelve, not two rows of six')
    if a < S.card_well: p.gave.append(f'the pictures at {a:g} pt, not {S.card_well:g}')


WIDE_BLOCK = {'ipad': 1.0, 'computer': 0.735}       # the cards' block, as a share of the page's and of the screen's width (painted UI58-2_m1: the page; UI58-1_m1: 1050 of 1429 px)
RISE_WIDE = True    # PROPOSAL: the iPad and the computer take the upright phone's last step too (P2C-56 (e)); by the count only a lesson hand at 150% comes to it
WIDE_TOOLS = {'ipad': 1.0, 'computer': 1.0}         # the tool row, as a share of the block (painted UI58-1_m1: 850 of 1050 px, with helper lines at 20 px; at the computer's 26 px floor the lines need the block's width to stand on two rows)
def _plan_wide(S, st, hand):
    """iPad and computer (correction 15 (3)): the small plate with the seal and the counter pill at its right end,
    under the HUD's clock; the build in an iron panel of its own under the plate; the cards side by side, one
    height; the tools in one row at the page's foot with their helper lines. The head, the strip and the tools
    stand at the same places in every hand; the cards stand in the middle of the room between them."""
    mode = st.get('mode'); B = S.page; n = len(hand.cards); which = _lesson(S, st)
    words_, counter, among = _head_words(hand, mode)
    bw = r05(min(B.w, S.box.w * WIDE_BLOCK[S.name] * S.text_scale)); x = r05(B.cx - bw / 2)       # the block grows with the Text size, up to the page
    tw = r05(bw * WIDE_TOOLS[S.name]); tx = r05(B.cx - tw / 2)
    def head_h(m_):
        ws_, cn_, am_ = _head_words(hand, m_); h_ = w.head_h(S, bw, ws_, form='plate', small=True, counter=cn_, among=am_)
        return h_.over + h_.h
    hhs = {m_: head_h(m_) for m_ in (None, 'hold', 'banish')}      # each state's own head: the title's plate, a pick prompt's
    top = _hud_foot(S, hand.hud, ('clock',)) + S.pad_s / 2
    hh = hhs[mode]
    pl = _tool_plan(S, tw, [list(TOOLS)])
    if pl is None: raise LayoutError(f'the tools do not hold in {tw:g} pt at any step (G2R-10): report to the lead')
    items = _strip_items(hand.build); ready = _strip_ready(hand.build)
    def strip(cols):
        fit, form_, lw = _strip_lay(S, bw - 2 * S.panel_in, cols, ready, split=SLOTS if cols > SLOTS else None, want=w.build_strip_w(S, cols, large=True))
        sw = fit.w + 2 * S.panel_in
        kw = dict(fit=fit) if cols > SLOTS else {}
        # P2C-147 (d): with the word once beside the strip the panel is that much wider and no word stands over a slot
        return NS(cols=cols, kw=kw, w=sw + lw, h=w.strip_panel_h(S, sw, items, cols, ready=ready if form_ == 'over' else (), **kw), form=form_, lw=lw)
    s6, s12 = strip(SLOTS), strip(2 * SLOTS)
    W = math.floor(2 * (bw - (n - 1) * S.pad) / n) / 2
    nt = _notices(S, bw, wide=True, which=which) if which else None    # P2C-2: a lesson plate under the head (under its strip), one directly over the tools
    p = NS(shape='wide', panel=None, head=dict(small=True, counter=counter, among=among), head_words=words_, pl=pl, misses=[], gave=[],
           scroll=None, l1=None, l2=None, notices=[], strip=None)
    y0 = top + hh; y1 = B.y1; helpers = _helpers(S); tops = [top]
    sp0 = {6: s6, 12: s12}.get(_strip_form(S, st))          # P2C-12: two rows of six as painted, one row of twelve or none by the count at that Text size
    one = _open_at(S, st, n); HW = math.floor(bw - S.pad) / 2
    def at(air, sp, a, pa=None, level=None, m=mode):
        mode = m; ho = lh = gl = None; pa = S.pad_min if pa is None else pa
        if one is None:
            hp = _hand_plan(S, W, hand, a, 'tall', mode=mode, air=_air(S, air), level=level); ch = max(hp.hs); ov = hp.over
        else:
            # point 22 (d), two halves: left the choices closed, one under the other, never moving; right the choice
            # in focus whole, as the tall card. The block is as high as the list or the heaviest choice opened
            hp = _hand_plan(S, HW, hand, a, 'across', mode=mode, air=_air(S, air), shut=True)
            ho = _hand_plan(S, HW, hand, a, 'tall', mode=mode, air=_air(S, air))
            for v in _wells(S):                     # the open card's picture is as large as its name's block lets it be at no cost in height
                if v <= a: break
                hv = _hand_plan(S, HW, hand, v, 'tall', mode=mode, air=_air(S, air))
                if max(hv.hs) <= max(ho.hs) + TOL: ho = hv; break
            gl = max(S.pad_min, hp.over + S.pad_s / 4); lh = sum(hp.hs) + gl * (n - 1)
            ch = max(lh, max(ho.hs)); ov = max(hp.over, ho.over)
        th, ths = _tools_h(S, tw, hand, mode, pl, helpers)
        bases = ([S.pad_min] if sp else []) + [S.pad_min + ov, S.pad_min]         # head to strip is nought: the strip's panel hangs under the plate, as painted
        need = (sp.h if sp else 0) + ch + sum(bases) + th + (sum(q.h + pa for q in (nt.a, nt.b) if q) if nt else 0)
        room_ = y1 - (tops[0] + hhs[mode])
        return NS(air=air, sp=sp, a=a, pa=pa, hp=hp, ho=ho, lh=lh, gl=gl, ch=ch, ov=ov, th=th, ths=ths, bases=bases, need=need, room=room_, spare=room_ - need)
    wells = _wells(S)
    rest = [m_ for m_ in (None, 'hold', 'banish') if m_ != mode]
    def settle(lad, pa=None, level=None):
        # point 22 (c): what a hand gives up is decided when it arrives, never on a press: the order is settled on the
        # first step that holds on arrival and in both pick steps (each with its own head and its pick marks)
        return _settle(lad, lambda air, sp, a: at(air, sp, a, pa, level),
                       [lambda air, sp, a, m_=m_: at(air, sp, a, pa, level, m_) for m_ in rest])
    def order(strip_):
        lad = _ladder(S, [sp0], wells) if strip_ else [(None, v) for v in wells]       # the form is fixed by the count; a hand still over follows the order: its pictures, then the strip not drawn for it
        r = settle(lad)
        if nt and not r.holds: r = settle(lad, PLATE_AIR)      # P2C-2: last, the air beside a plate to 4
        unlevel = False
        if _LEVEL and one is None and n > 1 and (not r.holds or (strip_ and r.sp is None)):
            # PROPOSAL: a hand that loses its strip or misses with the cards' shared head and foot height (P2C-33) gives
            # that up first: each card hugs its own words again, the rules no longer level
            r2 = settle(lad, r.pa, False)
            least = lambda q, lv: min(at(False, q.sp, q.a, q.pa, lv, m_).spare for m_ in (None, 'hold', 'banish'))
            if r2.holds and (not r.holds or r2.sp is not None): r = r2; unlevel = True
            elif not r.holds and least(r2, False) > least(r, None) + TOL: r = r2; unlevel = True        # a hand that misses either way stands at its least
        return r, unlevel
    r, unlevel = order(bool(sp0 and not (nt and nt.a)))
    p.rise = False
    if RISE_WIDE and not r.holds and top - B.y > TOL:
        # PROPOSAL (after P2C-56 (e), the upright phone's last step): a hand still over at the end of its order
        # stands risen: its head at the page's top, the HUD not drawn for that hand; the strip does not return
        top = B.y; tops[0] = top; y0 = top + hh; p.rise = True
        r, unlevel = order(False)
    air, sp, a, hp, ho, lh, gl, ch, ov, th, ths, bases, need, spare = r.air, r.sp, r.a, r.hp, r.ho, r.lh, r.gl, r.ch, r.ov, r.th, r.ths, r.bases, r.need, r.spare
    _gave(S, p, helpers, sp, _drawn(hp, a), s6, air, lesson=bool(nt and nt.a)); p.need, p.room = need, y1 - y0
    if p.rise: p.gave.append('the HUD: the hand stands risen to the page\'s top (PROPOSAL, after P2C-56 (e))')
    if nt and r.pa < S.pad_min: p.gave.append(f'the air beside the lesson plate{"s" if (nt.a and nt.b) else ""} at {r.pa:g} pt (P2C-2)')
    if unlevel: p.gave.append('the cards\' shared head and foot height (P2C-33; PROPOSAL: given up before the strip)')
    p.faces, p.kw, p.tools_hs, p.one, p.pane = hp.faces, hp.kw, ths, one, None
    p.head_box = Box(x, top, bw, hh); p.head_narrow = False
    if not sp and not p.rise:
        # P2C-165 (c): no strip is drawn, so the slot rows stay and the head's plate keeps off them
        hw = _head_w(S, hand.hud, top, hh, bw)
        if hw < bw - TOL:
            H0 = w.head_h(S, bw, words_, form='plate', small=True, counter=counter, among=among)
            H1 = w.head_h(S, hw, words_, form='plate', small=True, counter=counter, among=among)
            if H1.pw != H0.pw or H1.size != H0.size or H1.lines != H0.lines:
                p.head_box = Box(r05(B.cx - hw / 2), top, hw, hh); p.head_narrow = True
                d2 = S.steps('display2', shapes.DISPLAY2_PLATE_STEPS)
                steps = (d2.index(H1.size) - d2.index(H0.size)) if (H0.size in d2 and H1.size in d2) else None
                if H1.lines != H0.lines or H1.over + H1.h > hh + TOL or steps is None or steps > 1:
                    p.misses.append(f'the head\'s plate does not clear the HUD\'s slot rows with its side room closed and its words one step down: '
                                    f'in {hw:g} pt its words stand at {H1.size:g} pt on {H1.lines} line(s), in {bw:g} pt at {H0.size:g} pt on {H0.lines} (P2C-165 (c): said to the lead)')
    p.tools = Box(tx, y1 - th, tw, th)
    y = y0
    if sp:
        p.strip = NS(box=Box(r05(B.cx - sp.w / 2), y, sp.w, sp.h), items=items, ready=ready, cols=sp.cols, kw=sp.kw, panel=True, form=sp.form, lw=sp.lw); y += sp.h
    if spare < -TOL:
        p.misses.append(f'the hand needs {need:g} pt and the room under the head gives {y1 - y0:g} pt with {"the strip not drawn and " if not sp else ""}'
                        f'the pictures at {a:g} pt: {-spare:g} pt over (point 22)')
        g1 = bases[-2]
    else: g1 = bases[-2] + min(spare / 2, GAP_MOST - S.pad_min + (spare - 2 * (GAP_MOST - S.pad_min)) / 2 if spare > 2 * (GAP_MOST - S.pad_min) else spare / 2)
    if nt and nt.a: p.notices.append(NS(box=Box(r05(B.cx - nt.a.w / 2), y + r.pa, nt.a.w, nt.a.h), words=nt.a.words)); y += nt.a.h + r.pa
    if nt and nt.b: p.notices.append(NS(box=Box(r05(B.cx - nt.b.w / 2), p.tools.y - r.pa - nt.b.h, nt.b.w, nt.b.h), words=nt.b.words))
    p.caption = None; p.caption_in_plate = False
    cy = math.floor(2 * (y + g1)) / 2
    if one is None:
        x0 = r05(B.cx - (n * W + (n - 1) * S.pad) / 2)
        p.cards = [Box(x0 + i * (W + S.pad), cy, W, ch) for i in range(n)]
        if p.misses: p.scroll = Box.ltrb(x0, cy - max(ov, _corner(S) / 2) - 1, x0 + n * W + (n - 1) * S.pad, p.tools.y - S.pad_min)
    else:
        gs = _share(ch - lh, [gl] * (n - 1) + [0])[:-1] if n > 1 else []; yy = cy; p.cards = []
        for i, h in enumerate(hp.hs):
            p.cards.append(Box(x, yy, HW, h)); yy += h + (gs[i] if i < n - 1 else 0)
        p.pane = NS(kind='card', box=Box(x + bw - HW, cy, HW, min(ch, p.tools.y - S.pad_min - cy)), face=ho.faces[one], kw=ho.kw[one])
        if p.misses: p.scroll = Box.ltrb(x, cy - max(ov, _corner(S) / 2) - 1, x + HW, p.tools.y - S.pad_min)
    return p


def _prompts_hold(S, tw):
    """The rail also holds the two pick prompts, each on two lines at the size the head gives them (correction 15
    (4)): the library's head says two lines at its last size whatever the width, so the rail asks the wrap itself."""
    ps = [K(f'run.card.pick_{m}') for m in ('hold', 'banish')]
    for i, k in enumerate(ps):
        size = w.head_h(S, tw, k, form='bare', small=True, seal=False, rule=False, among=[ps[1 - i]]).size
        if measure.lines(words(k).text, 'title', size, tw) > 2: return False
    return True


_RAIL = {}
def _rail_w(S):
    """The sideways phone's rail (point 20 (g)): as narrow as its widest tool ask (the four tools one under the
    other at the tool's own size with the widest cap each can show) and the two pick prompts on two lines; the same on every device and in every hand.
    The head's word is narrower than that at a `display2` step."""
    if S.text_scale not in _RAIL:
        tw = S.tool_h * 2
        while tw < S.box.w / 3:
            pl = _tool_plan(S, tw, [[t] for t in TOOLS])
            if pl is not None and len(pl.rows) == len(TOOLS) and pl.touch == (True, 0) and pl.capped[1] == 0 and _prompts_hold(S, tw): break
            tw += 0.5
        _RAIL[S.text_scale] = tw
    return _RAIL[S.text_scale]


LIST_W = {1.25: 330, 1.5: 320}      # point 22 (d), the lead's word of 11:54 PM on COUNT-14.md: the sideways list's width at 125% and 150%
def _is_heal(c): return c['kind'] == 'supplies' and c['art'] == 'pickup_heal'


def _card_health(S, hand, card):
    """P2C-192 (a) as ruled again (the lead, Dec 1, 7:39 PM MT): in a hand that stands risen the HUD is not drawn, so
    the `Heal` card carries the health itself: the HUD's own health plate, the piece the sideways rail draws, at the
    right end of the card's name line, its middle on the name's middle, inside the card's padding. The name keeps
    its place and gives the plate its room and S.pad_s. -> (the plate's elements, None) or (None, why it does not
    hold): no smaller plate is made here."""
    nm = next((k for k in card.get('children') or [] if k.get('text_key') == 'run.card.fallback_heal_name'), None)
    if nm is None: return None, 'the card has no name line'
    hw, hh = hud.health_plate_size(S); o = card.b; nb = nm['box']
    if S.name == 'upright_phone':       # "at the rail's size" (the ruling): the upright HUD's own plate is 73.5 pt wide, the rail's 108 pt; both 21 pt high
        hw = hud.health_plate_size(shapes.get('sideways_phone', S.text_scale))[0]
    x = card.inner.x1 - hw; y = r05(o.y + nb[1] + nb[3] / 2 - hh / 2); room = x - S.pad_s - (o.x + nb[0])
    need = width_of(S, K('run.card.fallback_heal_name'), 'name_l', nm.get('style')) * nm['size'] / S.type_size('name_l')
    if need > room + TOL or y < card.inner.y - TOL or y + hh > card.inner.y1 + TOL:
        return None, (f'the Heal card\'s name line does not hold the health plate ({hw:g} by {hh:g} pt) beside the name: the name needs {need:.1f} pt '
                      f'and {room:g} pt are left (P2C-192 (a))')
    nm['box'] = [nb[0], nb[1], r05(room), nb[3]]
    card.health_room = (round(need, 1), room)
    return hud.health_plate(S, hand.hud, x, y, width=hw), None


def _health(S, hand, box):
    """P2-38: the HUD's own health plate at the HUD's size (dk.hud's piece: the bar and its numerals), at that box."""
    return hud.health_plate(S, hand.hud, box.x, box.y)


def _plan_sideways(S, st, hand):
    """P2-38 (it amends 20 (g), 22 (d) and 22 (g)): while the hand stands nothing of the HUD is drawn, at every Text
    size; the hand takes the design box from its top, 357 pt. A rail at the right: the word at its top in
    `display2` at the largest step that holds on one line, the counter pill under the word, the HUD's own health
    plate centred under the counter, the four tools one under the other at the rail's foot; no helper lines. Head,
    health and tools stand at the same places in every hand and at every step of it. The rows take the rest: the
    build in one row of twelve over them, three rows open where every legal hand holds so (100%); at 125% and 150%
    two halves: the choices closed in a list at the left, never moving; between the list and the rail one pane as
    high as the hand with the stat and foot lines of the choice in focus. What gives way is P2-39's order. The first
    hand (P2-41): no strip; in its place the one notice plate with both lessons."""
    mode = st.get('mode'); B = S.box; n = len(hand.cards); which = _lesson(S, st)
    words_, counter, among = _head_words(hand, mode); one = _open_at(S, st, n)
    top = B.y
    tw = _rail_w(S); pl = _tool_plan(S, tw, [[t] for t in TOOLS])
    if pl is None: raise LayoutError(f'the tools do not hold on a rail {tw:g} pt wide at any step (point 23): report to the lead')
    W = B.w - tw - S.pad; x = B.x; rx = B.x1 - tw; y1 = B.y1
    hk = dict(form='bare', small=True, seal=_SEAL, rule=False, among=among)
    if _UNDER and counter is not None: hk.update(counter=counter, counter_at='under')
    hd = w.head_h(S, tw, words_, **hk); ch = w.counter_h(S) if (counter is not None and not _UNDER) else 0
    # the health plate stands under the tallest head of the hand's steps (the word with its counter; a pick prompt
    # on two lines), so it does not move when a pick step opens
    tk = dict(form='bare', small=True, seal=_SEAL, rule=False)
    c0 = K('run.card.queue', **{'from': 1, 'to': 3})
    full = w.head_h(S, tw, K('run.card.title'), **dict(tk, **({'counter': c0, 'counter_at': 'under'} if _UNDER else {}))).h + (0 if _UNDER else S.pad_s / 2 + w.counter_h(S))
    pk = [K(f'run.card.pick_{m_}') for m_ in ('hold', 'banish')]
    picks = max(w.head_h(S, tw, k, **dict(tk, among=[q for q in pk if q is not k])).h for k in pk)
    hg = NS(w=hud.health_plate_size(S)[0], h=hud.health_plate_size(S)[1]); rt = top + S.pad_s / 2          # the word stands half of S.pad_s under the box's top
    hy = rt + max(full, picks, hd.h + (S.pad_s / 2 + ch if ch else 0)) + S.pad_s
    th, ths = _tools_h(S, tw, hand, mode, pl, False)
    rail = (hy - top) + hg.h + S.pad_min + th
    items = _strip_items(hand.build); ready = _strip_ready(hand.build)
    sf, sform, slw = _strip_lay(S, W, 2 * SLOTS, ready, split=SLOTS); sh = w.build_strip_h(S, W - slw, items, 2 * SLOTS, fit=sf, ready=ready if sform == 'over' else ())
    p = NS(shape='sideways', panel=None, head=hk, head_words=words_, head_size=getattr(hd, 'size', None), pl=pl, misses=[], gave=[], scroll=None,
           l1=None, l2=None, notices=[], strip=None, band=False, one=one, pane=None)
    nt = _notice(S, W, side=True, which=which) if which else None
    caps = {m_: _caption(S, m_) for m_ in (None, 'hold', 'banish')}
    hosts = {m_: bool(nt is not None and c_ and c_.h(S, W) <= nt.h + TOL) for m_, c_ in caps.items()}       # PROPOSAL: a pick step's caption stands in the lesson plate's room, the plate not drawn while the step is open
    cphs = {m_: (c_.h(S, W) + S.pad_s / 2 if (c_ and not hosts[m_]) else 0) for m_, c_ in caps.items()}
    cap, host, cph = caps[mode], hosts[mode], cphs[mode]
    # point 22 (c): what a hand gives up is decided when it arrives, never on a press: the order is settled on the
    # first step that holds on arrival and in both pick steps (each with its own caption and marks).
    # The strip stands at the box's top, and a ready slot's frame and star stand 2 pt over their slot
    # (w.build_strip): the strip starts that far down, so nothing leaves the design box
    rds = {m_: (2 if (ready and not c_) else 0) for m_, c_ in caps.items()}
    LW = min(LIST_W.get(S.text_scale, 330), W - S.pad_s - 100) if one is not None else W; PW = W - LW - S.pad_s
    def at(air, strip, a, role=None, m=mode, capd=not CAPTION_YIELDS):
        full = ph = None; cp, rd_ = (cphs[m], rds[m]) if (capd or hosts[m]) else (0, 2 if ready else 0)
        if one is None:
            hp = _hand_plan(S, W, hand, a, mode=m, air=_air(S, air))
        else:
            hp = _hand_plan(S, LW, hand, a, 'across', mode=m, air=_air(S, air), shut=True, name_role=role)
            full = [_face(S, c) for c in hand.cards]; ph = max(_pane_h(S, PW, f) for f in full)
        hs, ov = hp.hs, hp.over
        gc = max(S.pad_min, ov + S.pad_s / 4)                   # row to row: the badges' half and a quarter of S.pad_s clear of it
        lead = 0 if (strip or nt) else ov + S.pad_s / 4         # nothing over the rows: the first row's badges stay inside the box
        rows = sum(hs) + gc * (n - 1)
        if one is not None: rows = max(rows, ph)
        over = (nt.h + gc) if nt else (rd_ + sh + gc) if strip else lead
        need = over + rows + cp
        return NS(air=air, strip=strip, a=a, role=role, hp=hp, full=full, ph=ph, hs=hs, ov=ov, gc=gc, lead=lead, rows=rows, need=need, spare=(y1 - top) - need, cph=cp, rd=rd_)
    lad = [(None, v) for v in _wells(S)] if (nt or not _strip_form(S, st)) else _ladder(S, [sf], _wells(S))      # P2-39's order; P2-41: no strip on the first hand
    rest = [m_ for m_ in (None, 'hold', 'banish') if m_ != mode]
    r = _settle(lad, at, [lambda air, strip, a, m_=m_: at(air, strip, a, None, m_) for m_ in rest])
    if one is not None and not r.holds:
        # P2-39: a hand still over at the order's last step takes `name` in place of `name_l` on its closed rows
        least = lambda role: min(at(False, r.strip, r.a, role, m_).spare for m_ in (None, 'hold', 'banish'))
        if least('name') > least(None) + TOL:
            r2 = at(True, r.strip, r.a, 'name'); r = r2 if r2.spare >= -TOL else at(False, r.strip, r.a, 'name')
    if CAPTION_YIELDS and cap and not host:
        rc = at(True, r.strip, r.a, r.role, mode, True)
        if rc.spare < -TOL: rc = at(False, r.strip, r.a, r.role, mode, True)
        if rc.spare >= -TOL: rc.holds = getattr(r, 'holds', False); r = rc
        else: cap = None            # the caption is not drawn for this hand: its strip and pictures stand as they arrived
    air, strip, a, hp, full, ph, hs, ov, gc, lead, rows = r.air, r.strip, r.a, r.hp, r.full, r.ph, r.hs, r.ov, r.gc, r.lead, r.rows
    need = r.need; spare = r.spare; cph, rd = r.cph, r.rd
    _gave(S, p, False, strip, _drawn(hp, a), sf, air, lesson=bool(nt)); p.need, p.room = max(need, rail), y1 - top
    if r.role: p.gave.append('the closed rows\' names in `name`, not `name_l` (P2-39)')
    p.faces, p.kw, p.tools_hs = hp.faces, hp.kw, ths
    p.tools = Box(rx, y1 - th, tw, th)
    p.head_box = Box(rx, rt, tw, hd.h)
    p.counter = (Box(rx, rt + hd.h + S.pad_s / 2, tw, ch), counter) if ch else None
    p.health = Box(r05(rx + (tw - hg.w) / 2), hy, hg.w, hg.h)
    if rail > y1 - top + TOL: p.misses.append(f'the rail needs {rail:g} pt (the word, the counter, the health plate, four tools) and the box gives {y1 - top:g} pt')
    if spare < -TOL:
        p.misses.append(f'the rows need {need:g} pt and the box gives {y1 - top:g} pt with {"the notice plate, " if nt else "the strip not drawn and "}the '
                        f'pictures at {a:g} pt: {-spare:g} pt over (P2-39)')
    y = top
    p.caption = (Box(x, y, W, cph - S.pad_s / 2), cap) if (cap and not host) else None; y += cph; p.caption_in_plate = False
    # round 3 read (Dec 2, 2026): what stands over the rows (the lesson plate, a caption in its room, the strip) keeps
    # the same air to the first row's tags as a row keeps to the next row's: the room the box has left is shared by
    # that gap too (it stood at 2 pt under the strip while the rows stood 17 pt apart). Only the box's own spare
    # goes to it: the room a pane is taller than its list by is the list's alone, so the pane loses none of its lines
    over_rows = bool(nt or strip)
    lead_add = math.floor(2 * min(max(0, spare) / n, 2 * gc)) / 2 if over_rows else 0
    if nt and cap and host: p.caption = (Box(x, y, W, nt.h), cap); p.caption_in_plate = True; y += nt.h + gc + lead_add
    elif nt: p.notices = [NS(box=Box(x, y, W, nt.h), words=list(nt.words))]; y += nt.h + gc + lead_add
    elif strip: y += rd; p.strip = NS(box=Box(x, y, W, sh), fit=sf, items=items, ready=ready, panel=False, form=sform, lw=slw); y += sh + gc + lead_add
    else: y += lead
    slack = max(0, rows - (sum(hs) + gc * (n - 1))) + max(0, spare) - lead_add
    # the rows stand down to the box's foot, level with the last tool, where the room left is small: each gap takes
    # its share, up to twice itself more; what is still left lies under the last row
    add = math.floor(2 * min(slack / (n - 1), 2 * gc)) / 2 if n > 1 else 0
    gs = [gc + add] * (n - 1)
    p.cards = []; yy = y
    for i, h in enumerate(hs):
        p.cards.append(Box(x, yy, LW, h)); yy += h + (gs[i] if i < n - 1 else 0)
    if one is not None:
        p.pane = NS(kind='pane', box=Box(x + LW + S.pad_s, y, PW, min(max(yy, y + ph), y1) - y), face=full[one])
        if spare < -TOL: p.scroll = Box.ltrb(x, p.cards[0].y - max(ov, _corner(S) / 2) - 1, x + LW, y1)
    elif spare < -TOL: p.scroll = Box.ltrb(x, p.cards[0].y - max(ov, _corner(S) / 2) - 1, x + W, y1)
    return p


_SEAL = 'fit' if "seal='fit'" in (w.head.__doc__ or '') else False         # the bare head's seal='fit' (point 20 (g): the seal where the rail holds it)
_UNDER = 'counter_at' in w.head_h.__code__.co_varnames
# The lead's ruling of 2:57 AM MT, Dec 2, 2026 on the round 3 read (A; PROPOSAL of Project Planner, into P2C-194): the
# pane's first line is the open choice's name, in the name's role, over the stat lines: a glow alone is a colour cue,
# and two rows glow where a card is held. The library adds `name` to w.choice_pane() in stamp 24; the hand passes it
# and counts the pane with it from the minute the library takes it. Until then the pane stands as drawn
_PANE_NAME = 'name' in w.choice_pane.__code__.co_varnames[:w.choice_pane.__code__.co_argcount + w.choice_pane.__code__.co_kwonlyargcount]
def _pane_h(S, width, face):
    if hasattr(w, 'choice_pane_h'):
        return w.choice_pane_h(S, width, face, name=face.get('name')) if _PANE_NAME else w.choice_pane_h(S, width, face)
    return w.choice_card_h(S, width, {k: v for k, v in face.items() if k in ('stats', 'desc', 'foot')}, art=0, form='across').h      # until the library's pane lands: a count only


def _plan(S, st):
    hand = _hand(st)
    if st.get('frame'):
        # The lead's order of 5:00 AM MT, Dec 2, 2026 (rule B5 of the game plan: `Use the equipped cosmetic Card Frame
        # even in a mixed hand`): every card of the hand, and the open pane, in the one cosmetic frame the state names
        hand = NS(**dict(vars(hand), cards=[dict(c, frame=st['frame']) for c in hand.cards]))
    if '_cards' in st: hand = NS(**dict(vars(hand), cards=list(st['_cards'])))        # the count's hands
    lay = _plan_upright if S.name == 'upright_phone' else _plan_sideways if S.name == 'sideways_phone' else _plan_wide
    p = lay(S, st, hand); p.waits = False
    if _lesson(S, st) == 'b':
        # P2C-76 (d): the tools' lesson waits for a hand that holds it. The plate is laid if the hand with it holds
        # the room after the whole order (P2C-56 (e)), on arrival and in both pick steps, so no press of a tool
        # takes the plate away; else the hand is drawn without the plate and the lesson is not marked as shown
        steps = (None,) if st.get('_arrival') else (None, 'hold', 'banish')
        if p.misses or any(lay(S, dict(st, mode=m_), hand).misses for m_ in steps if m_ != st.get('mode')):
            p = lay(S, dict(st, _lesson=''), hand); p.waits = True
    return hand, p


def _shape(S, st):
    """The shape a state is laid for: its device. A moment's own Text size is the tool's (OWN_SIZE, moments())."""
    dev = st.get('device')
    if dev == 'pad' or (dev == 'keys'): S = S.using(device=dev)
    return S


def lesson_rooms(S, state):
    """P2-41 and P2C-2: the rooms a hand with state['lessons'] keeps free for its lesson plates (P2-5):
    {'plates': [(box, words), ...]}, one entry per plate, each drawn with w.notice(S, box, words). Upright phone,
    iPad, computer: two plates, `Choose a weapon or relic` under the head (under the strip's panel where one
    stands) and the tools' lesson directly over the tools. Sideways phone: one plate over the rows, words a list of
    the two lessons. Each box is as high as w.notice_h() of its words at its width. No strip is drawn on the
    phones' first hand and no tool captions; the hand draws nothing in a plate's box.
    P2C-56 (f): state['lessons'] True or 1 is the first hand, 2 the second. Where the shape and Text size carry one
    lesson a hand (LESSON_ONE) the first hand gives the first plate alone and the second hand the tools' plate
    alone (sideways: the one plate with the one sentence); elsewhere the first hand gives both and the second
    hand none (an empty list).
    P2C-76 (d): the tools' lesson waits for a hand that holds it. A hand with state['lessons'] 2 that does not hold
    the plate after the whole order is drawn without it and gives an empty list here: the lesson is not shown and
    not marked as shown, and state['lessons'] 2 is asked again on the next hand. lesson_waits() says it too."""
    if not state.get('lessons'): raise LayoutError('lesson_rooms: the state has no lessons (state[\'lessons\'] is not set)')
    S = _shape(S, state); _, p = _plan(S, state)
    return {'plates': [(q.box, q.words) for q in p.notices]}


def lesson_waits(S, state):
    """P2C-76 (d): True where the hand with state['lessons'] 2 is drawn without the tools' plate because it does
    not hold it (the lesson waits for the next hand that does)."""
    S = _shape(S, state); _, p = _plan(S, state)
    return bool(p.waits)


def cards_block(S, state):
    """The box the hand's cards stand in, for what is laid over them (the Banish prompt: correction 15 (7))."""
    S = _shape(S, state); _, p = _plan(S, state)
    bs = list(p.cards) + ([p.pane.box] if p.pane is not None else [])
    return Box.ltrb(min(c.x for c in bs), min(c.y for c in bs), max(c.x1 for c in bs), max(c.y1 for c in bs))


# ------------------------------------------------------------------ the moments
COSMETIC = (('riveted_iron', 'Riveted Iron'), ('carved_oak', 'Carved Oak'), ('gold_filigree', 'Gold Filigree'),
            ('castle_stone', 'Castle Stone'), ('stitched_leather', 'Stitched Leather'), ('antler_bone', 'Antler Bone'))
OWN_SIZE = {'hand_text_125': 1.25, 'hand_text_150': 1.5, 'hand_risen_heal': 1.5}      # the moments that state their own Text size


def moments():
    A = 'Run, sample A at 07:42, a level gained'
    r = lambda sheet: _REF % (sheet, '852x1846')
    M = [
     ('hand_standard', A, {'hand': 'A'}, 'Greatsword Rank 2 to 3 (Mutation), Knight\'s Lance Rank 4 to 5 (Evolve Ready), Whetstone New; 1 of 3; Reroll 2, Hold 1, Banish 1, Skip +18 XP', r('UI58-3_m1 take 2')),
     ('hand_tools_used_up', A + ', Hold and Banish spent', {'hand': 'A', 'tools': {'hold': 0, 'banish': 0}}, 'Hold 0 and Banish 0 look empty and read Used this run', r('UI58-3_m2 take 2')),
     ('hand_found_loan', 'Land 1 level 5, the first hand of the run', {'hand': 'found'}, 'Pyre Nova with the Found badge; Skip +1 XP (R19). PROPOSAL fixture: the two other cards are the first hand\'s', r('UI58-3_m3 take 2')),
     ('hand_fallback_only', A + ', no legal item left', {'hand': 'fallback'}, 'Heal and Gold; the four tools dimmed with their counts; No choices to redraw under Reroll. PROPOSAL fixture: a full build', r('UI58-3_m4')),
     ('hand_short_two_items_heal', A + ', two legal items left', {'hand': 'short2'}, 'PROPOSAL fixture: Knight\'s Lance, Whetstone and Heal', None),
     ('hand_short_one_item_heal_gold', A + ', one legal item left', {'hand': 'short1'}, 'PROPOSAL fixture: Knight\'s Lance, Heal and Gold', None),
     ('hand_pick_hold', A + ', Hold pressed', {'hand': 'A', 'mode': 'hold'}, 'Choose a card to hold. in the title\'s place; Hold reads Cancel; the other tools dim; each card carries the Hold icon (R16)', None),
     ('hand_held_card', A + ', Hold, a card picked', {'hand': 'A', 'held': 1, 'tools': {'hold': 0}}, 'Knight\'s Lance carries the Held badge; Hold 0, Used this run', None),
     ('hand_pick_banish', A + ', Banish pressed', {'hand': 'A', 'mode': 'banish'}, 'Choose a card to banish. in the title\'s place; Banish reads Cancel; each card carries the Banish icon (R16)', None),
     ('hand_reroll_dim_with_items', A + ', every shown card fixed', {'hand': 'fixed', 'held': 0}, 'PROPOSAL fixture: Knight\'s Lance held, Heal and Gold; Reroll 2 dimmed with No choices to redraw', None),
     ('hand_focus_first_card', A + ', a controller paired', {'hand': 'A', 'device': 'pad', 'focus': 0}, 'the focus ring on the first card; controller caps X, LB, Y, RB on the tools', _REF % ('UI66-3_m1_c', '1844x853')),
     ('hand_key_caps', A + ', keyboard or controller used last', {'hand': 'A', 'device': 'caps', 'focus': 0}, 'computer and iPad: keys R, H, B, S and 1, 2, 3; phones: controller caps X, LB, Y, RB', None),
     ('hand_text_125', A + ', Text size 125%', {'hand': 'A'}, 'the hand at Text size 125%', None),
     ('hand_text_150', A + ', Text size 150%', {'hand': 'A'}, 'the hand at Text size 150% (R20: no scrolling)', None),
     ('hand_risen_heal', A + ', two legal items left, Text size 150%', {'hand': 'risen_heal'}, 'PROPOSAL fixture: Cinder Hatchets Rank 4 to 5, Knight\'s Lance Rank 2 to 3 with its mutation line, and Heal. Upright phone: the hand stands risen, the HUD is not drawn, and the Heal card carries the health plate at the right end of its name line (P2C-192 (a) as ruled again, Dec 1, 7:39 PM MT). The other three shapes: not risen, no plate on the card', None),
    ]
    # the six cosmetic Card Frames (the lead's order of 5:00 AM MT, Dec 2, 2026): `hand_standard` with every card in one
    # cosmetic frame, the kit's ids `card.frame.cosmetic.1` to `.6` in this order (STATED by the lead, by sight on the
    # kit's six pieces). No composed picture showed one before
    for k_, (id_, words_) in enumerate(COSMETIC, 1):
        M.append((f'hand_in_{id_}', A + f', the {words_} Card Frame equipped', {'hand': 'A', 'frame': f'card.frame.cosmetic.{k_}'},
                  f'the hand of hand_standard with every card, and the open pane where one stands, in the cosmetic Card Frame {words_} (rule B5: the equipped frame even in a mixed hand)', None))
    if os.environ.get('DK_LOOK'):
        # not in the list: built only when DK_LOOK is set, so that P2C-56 (e) can be looked at. No listed moment's
        # hand comes to the order's last step; the heaviest legal hand of the count does on the upright phone at 100%
        M.append(('look_heaviest_hand', A + ', two weapons reach rank 3 (not a listed moment)', {'hand': 'heavy'},
                  'PROPOSAL fixture: Greatsword and Knight\'s Lance Rank 2 to 3, each with a mutation line, Cinder Hatchets Rank 4 to 5. Upright phone at 100%: the strip is not drawn and the panel stands risen, the HUD not drawn (P2C-56 (e))', None))
    # a moment that states its own Text size carries the tool's key on its top level (make.py, live Dec 1, 8:45 PM MT):
    # it is built and drawn once, in the run of that size, and `build` gets the shape at that size
    return [dict({'id': i, 'entry': e, 'state': s, 'note': n}, **({'ref': rf} if rf else {}), **({'text_scale': OWN_SIZE[i]} if i in OWN_SIZE else {}))
            for i, e, s, n, rf in M]


def build(S, m):
    st = dict(m.get('state') or {})
    if st.get('device') == 'caps': st['device'] = 'pad' if S.is_phone else 'keys'; st['both_caps'] = True       # both families, over the four shapes
    S = _shape(S, st)
    hand, p = _plan(S, st); mode = st.get('mode'); p.strip_build = hand.build
    scr = Screen(S, f'{TITLE}, {m["id"]}', ID, ref=m.get('ref'))
    banner = chrome.title_banner(S, p.head_words, p.head_box, **p.head) if p.shape == 'wide' else None
    for e_ in (banner or []):            # P2C-170 (b) (2): a small piece marked `bleed` in a layout of blocks goes with its block, and the file says so
        if e_.get('bleed') and not e_.get('note'):
            e_['note'] = ('bleed: the head\'s crest rises over the plate\'s top edge and goes with the head\'s block (P2C-170 (b) (2)). '
                          'The hand is one block over the HUD; the HUD\'s pieces keep the HUD\'s own pins (P2C-151 (c))')
    strip_els = _strip_els(S, p.strip) if p.strip is not None else None
    # P2C-165 (c): where the slot rows are drawn (no strip, the hand not risen) nothing of the head lies on them
    p.on_slots = _on_slots(S, hand.hud, list(banner or [])) if p.shape == 'wide' and p.strip is None and not getattr(p, 'rise', False) else []
    if p.on_slots:
        p.misses.append('the head lies on the HUD\'s slot rows with its side room closed and its words one step down (P2C-165 (c): said to the lead): '
                        + '; '.join(f'`{n_}` by {dx:g} pt across and {dy:g} pt down' for n_, dx, dy in p.on_slots))
    if strip_els is not None and _finals(hand.build): _mark_finals(strip_els, _finals(hand.build))
    scr.add(_hud(S, hand.hud, p))                           # the HUD under the dim, the dim, the readouts over it (point 35)
    if p.panel is not None: scr.add(w.panel(S, p.panel, **p.head))                      # the upright phone: the head on the panel's top edge
    elif p.shape == 'wide': scr.add(banner)                                             # the small plate, the counter at its right end
    else:                                                                               # the sideways rail: the word, the counter pill under it
        scr.add(w.head(S, p.head_box, p.head_words, **p.head))
        if p.counter: scr.add(w.pill(S, p.counter[0], p.counter[1], align='center', name='head counter'))
        scr.add(_health(S, hand, p.health))                                             # P2-38: the HUD's own health plate under the counter
    if strip_els is not None: scr.add(strip_els)
    if p.caption: scr.add(p.caption[1].make(S, p.caption[0], align='center', valign='center' if p.caption_in_plate else 'top', name='pick step caption'))
    lst = None
    if p.scroll is not None:
        # a miss: the cards at their own sizes and places in a window cut at the tools. The window keeps a focus
        # ring's reach free on every side (w.Scroll(ring=True)), so it stands that much outside the cards' block
        # where the design box has the room; where it has not (the sideways rows start at the box's edge) the
        # window is the block and a ring is cut by it
        sb = p.scroll; rr = w.ring_reach(S); DB = S.box
        roomy = sb.x - rr >= DB.x - TOL and sb.x1 + rr <= DB.x1 + TOL and sb.y - rr >= DB.y - TOL
        lst = w.Scroll(S, Box.ltrb(sb.x - rr, sb.y - rr, sb.x1 + rr, sb.y1) if roomy else sb, bar=False, ring=roomy,
                       name='the cards (a miss: cut at the tools)')
    focus = st.get('focus', 0 if S.shows_focus else None) if S.shows_focus else None
    for i, (c, f, b) in enumerate(zip(hand.cards, p.faces, p.cards)):
        can = _can_pick(c); marks = _card_marks(S, c, i, mode)
        state = 'dimmed' if (mode and not can) else 'selected' if (p.pane is not None and i == p.one) else 'held' if 'held' in c['flags'] else None
        if lst is not None: b = Box(b.x - p.scroll.x, b.y - p.scroll.y, b.w, b.h)
        card = w.choice_card(S, b, state=state, focus=focus == i, **p.kw[i], **f)
        mk = _marks(S, card, marks)
        miss = []
        if mk is None: miss.append(f'card {i + 1}: its picture does not hold its {len(marks)} mark(s) (the key cap, P2C-156 (c); the pick step\'s icon, R16 (3))'); mk = []
        if not card.rides: miss.append(f'card {i + 1}: its tags do not hold in one row on its rim at Text size 100% (P2C-153 (a)); they are not drawn')
        if miss: card.miss = '; '.join(miss)
        if mk: nest(card, mk)              # on the card's picture
        if getattr(p, 'rise', False) and _is_heal(c):      # P2C-192 (a): a risen hand draws no HUD: the Heal card shows the health
            hp_, why = _card_health(S, hand, card)
            if hp_ is None: card.miss = '; '.join(filter(None, [getattr(card, 'miss', None), why]))
            else: nest(card, hp_); p.card_health = True
        (lst or scr).add(card)
    if lst is not None:
        lst.miss = None; scr.add(lst)
    if p.pane is not None and p.pane.kind == 'card':            # the iPad's right half: the choice in focus whole
        scr.add(w.choice_card(S, p.pane.box, state='selected', **p.pane.kw, **p.pane.face))
    elif p.pane is not None:                                    # the sideways phone's pane: its stat and foot lines
        f = p.pane.face
        scr.add(w.choice_pane(S, p.pane.box, stats=f.get('stats'), desc=f.get('desc'), foot=f.get('foot'), **(dict(frame=f['frame']) if f.get('frame') else {}),
                              **(dict(name=f.get('name')) if _PANE_NAME else {})))
    tl = _tools(S, p.tools, hand, mode, p.pl, p.tools_hs)
    if p.misses: tl[0].miss = f'MISS at Text size {S.text_scale:g} on {S.name}: ' + '; '.join(p.misses)
    scr.add(tl)
    _say(scr, S, p, st)
    return scr.layout()


# P2C-165 (c): the build is shown once under a hand. Where a hand draws the build strip, the HUD's two slot rows are
# not drawn, on the iPad and the computer as on the upright phone (correction 14 (a)); the sideways phone draws no HUD
# under a hand (P2-38). Where no strip is drawn (the iPad and the computer at 125% and 150%; a hand that gave its
# strip up; a first hand with its lesson) the slot rows stay, since they are then the only place the build is seen,
# and the head's plate keeps off them (_head_w()). MEASURED before the ruling, at 100%: on the computer the strip's
# panel lay on relic slot 6 by 18 px across and 32.5 px down; on the iPad a pick prompt's plate (472 and 500 pt wide)
# lay on slot 6 of both rows by 15.5 and 29.5 pt.
SLOT_AIR = 0.5      # of S.pad_s: what the head's plate keeps clear of the slot rows at each side (PROPOSAL: 4 pt on the iPad)
def _head_w(S, state, top, hh, bw):
    """The width of the head's room where the HUD's slot rows are drawn beside it: the room between the slot rows and
    their mirror about the page's middle, less SLOT_AIR at each side; bw where the rows do not reach the head's
    height. The library's head closes its side room down to the reach of its caps first and then steps its words
    down (w.head(), form='plate'), which is the order P2C-165 (c) gives."""
    R = hud.rooms(S, state).get('slots')
    if R is None or R.y1 <= top + TOL or R.y >= top + hh - TOL or R.x1 >= S.page.cx: return bw
    return min(bw, r05(2 * (S.page.cx - R.x1 - SLOT_AIR * S.pad_s)))


def _on_slots(S, state, els):
    """The head's plate and the strip's panel where they lie on the room of the HUD's two slot rows: (name, px or pt
    of lap across, of lap down) for each, or []."""
    R = hud.rooms(S, state).get('slots'); out = []
    if R is None: return out
    for e in els:
        if not isinstance(e, dict) or e.get('name') not in ('title banner plate', 'title banner counter'): continue
        b = e.get('box'); b = b if isinstance(b, Box) else Box(*b)
        dx = min(b.x1, R.x1) - max(b.x, R.x); dy = min(b.y1, R.y1) - max(b.y, R.y)
        if dx > TOL and dy > TOL: out.append((e['name'], r05(dx), r05(dy)))
    return out


def _mark_finals(els, finals):
    """P2C-166 (d): the slot of a final form shows the final form's own icon and no rank pips; the mark that says a
    slot is final (the kit's slot.hud.final, the HUD's piece) is not drawn by the library's build strip: a STAND-IN here."""
    tags = tuple(f'slot {i + 1}, ' for i in finals)
    def walk(e):
        if not isinstance(e, dict): return
        n = str(e.get('name', ''))
        if e.get('part') == 'slot' and any(t in n for t in tags):
            e['note'] = ('STAND-IN: slot.hud.final, the slot with its rim in the gold of card.frame.evolved (P2C-179 (a), (g)). The kit holds the '
                         'piece and the HUD draws it (dk/hud.py); the library\'s build strip (w.build_strip) has no hook for a final slot, so '
                         'here the ordinary slot shows the final form\'s own icon and no rank pips (P2C-166 (b))')
        for k in e.get('children') or []: walk(k)
    for e in els: walk(e)


def _hud(S, state, p):
    """The run's HUD under the hand: the field and what lies under the dim, the dim over play, the readouts over
    the dim (point 35). The state carries `run_panel: level_up` (dk/HUD-STATE.md 11.1): on the upright phone the
    kills, both slot rows and the boss's block are not drawn (correction 14 (a)); on the sideways phone nothing of
    the HUD is drawn at any Text size (P2-38): the field and the dim only, and health stands on the hand's rail."""
    if getattr(p, 'rise', False): state = dict(state, hide=('all',))       # P2C-56 (e): a hand whose panel stands risen: the HUD is not drawn, the field and the dim only (dk/HUD-STATE.md 18)
    elif p.shape == 'wide' and p.strip is not None:         # P2C-165 (c): the build is shown once: the strip carries it
        state = dict(state, hide=tuple(sorted(set(state.get('hide') or ()) | {'slots'})))
    out = hud.hud(S, state)
    if not hasattr(out, 'under'): return chrome.hud(S, state, dim='play')
    return list(out.under) + [w.dim(S, 'play')] + list(out.over)


def _say(scr, S, p, st):
    size = w.button_sizes(S, 'tool')[p.pl.i]
    how = 'in two rows of two' if len(p.pl.rows) == 2 else 'in one row' if len(p.pl.rows) == 1 else 'one under the other'
    tc = lambda v: f'{w.button_sizes(S, "tool")[v[1]]:g} pt {"with" if v[0] else "without"} their icons'
    scr.propose(f'MEASURED at Text size {S.text_scale:g} on {S.name}: the tools stand {how}; the plates are planned for their widest state '
                f'and are the same on touch, keys and controller (point 23). On touch the words stand at {tc(p.pl.touch)}; with a cap at '
                f'{tc(p.pl.capped)}, planned for the widest cap each can show, one digit of charges and +9,999 XP (N17).')
    scr.propose('Skip\'s number stands in gold under its word, in `small`, as painted. Why: `Skip +9,999 XP` on one line does not hold on a '
                'tool of two across.')
    if not MARK_ON_WELL.get(S.name, False):
        scr.propose('A card\'s free corner is on its top edge at the badges\' right: the quick-pick key cap, and in a pick step the pressed '
                    'tool\'s icon (R16 (3)). Why: the mark is at the same place on every card and never moves the card\'s words.')
    else:
        scr.propose('A card\'s marks stand on its picture. Where keys are in hand the quick-pick key cap stands on the picture\'s upper left '
                    'corner, inside its frame, at a card cap\'s own size, on every card, at every Text size, on all four shapes (P2C-156 (c), '
                    'which amends P2C-104 (c): a number beside a state tag reads as that tag\'s count). In a pick step the pressed tool\'s '
                    'icon stands on the lower right corner (R16 (3); P2C-104 (c), P2C-127 (a)); it is a key cap high, never more than a '
                    'quarter of the picture, and keeps clear of the cap. No card grows or moves on a press, so a hand settles by its '
                    'arrival alone (P2C-104 (a)).')
    if getattr(p, 'card_health', False):
        scr.propose('This hand stands risen, so the HUD is not drawn under it (P2C-56 (e)), and it offers Heal: the Heal card carries the health itself, '
                    'the HUD\'s own health plate as the sideways phone\'s rail draws it, at the right end of the card\'s name line, its middle on the '
                    'name\'s middle, inside the card\'s padding (P2C-192 (a) as ruled again, Dec 1, 7:39 PM MT). Why: the player who is offered Heal must '
                    'see what health is left. It is drawn only in a risen hand; nothing is shrunk to keep a hand down.')
    if p.shape == 'wide' and p.strip is not None:
        scr.propose('The build is shown once under a hand (P2C-165 (c)): this hand draws the build strip, so the HUD\'s two slot rows are not '
                    'drawn under it, on the iPad and the computer as on the upright phone (correction 14 (a)).')
    elif p.shape == 'wide' and not getattr(p, 'rise', False):
        scr.propose('No strip is drawn for this hand, so the HUD\'s two slot rows stay: they are then the only place the build is seen '
                    '(P2C-165 (c)).' + (f' MEASURED at Text size {S.text_scale:g} on {S.name}: the head\'s room is {p.head_box.w:g} pt wide, between '
                    f'the slot rows and their mirror, {SLOT_AIR * S.pad_s:g} pt clear at each side (the air is a PROPOSAL); its plate closes its side room first, '
                    f'then its words take one step.' if getattr(p, 'head_narrow', False) else ''))
    if p.strip is not None and _finals(p.strip_build):
        scr.propose('PROPOSAL fixture (P2C-166 (e)): this hand\'s save holds one final form, the Longbow evolved (Bow of the Long Winter). Its slot shows '
                    'the final form\'s own icon, no rank pips and nothing of READY (P2C-166 (b)). The slot\'s gold rim (P2C-179 (a)) is the kit piece '
                    'slot.hud.final, which the HUD draws; the strip of this hand does not yet (w.build_strip has no hook for it): a STAND-IN here (P2C-179 (g)).')
    scr.propose('A card\'s tags stand in one row on its rim (P2C-153 (a)). On a held card `Held` stands in the place of `New`; the rank line '
                'still reads `New`; no card wears more than three tags (P2C-156 (b)).')
    if p.strip is not None and getattr(p.strip, 'form', None) in ('key', 'mark'):
        scr.propose('PROPOSAL (P2C-147 (d): the lead looks before it stands): a weapon that can evolve is shown in the strip by its gold frame '
                    'and the HUD\'s star on its upper right corner (P2-30)' + (', and the word `READY` stands once, on a plain dark pill with '
                    'the star, at the strip\'s left end.' if p.strip.form == 'key' else '; no word: the row of twelve leaves no room for it.')
                    + ' Why, MEASURED: the library\'s tag over a slot is wider than a slot and its gap here, so two tags side by side would lie '
                    'on each other; the word is `hud_tag`, which does not grow with the Text size.')
    if p.shape == 'sideways':
        scr.propose(f'MEASURED at Text size {S.text_scale:g}: the rail is {_rail_w(S):g} pt wide and its word stands at {p.head_size:g} pt, the largest '
                    '`display2` step that holds on one line there (P2-38). The health plate stands S.pad_s under the tallest head of the '
                    'hand\'s steps, so it does not move when a pick step opens.')
        if st.get('mode') and S.text_scale >= 1.5:
            scr.propose('PROPOSAL: at Text size 150% a pick step draws no caption on the sideways phone either (P2-40 rules it for the '
                        'upright phone). Why: the caption would cost the hand its strip and move the rows when the step opens.')
    if st.get('mode'):
        scr.propose('Pick step: the prompt stands in the head\'s place in mixed case with no counter (correction 15 (4)); the two prompts '
                    'share one size and the title keeps its own. Why: the title is on every hand, the prompt in one step of it; a '
                    'title set as small as the longer prompt needs would be smaller than painted on every hand.')
    if st.get('both_caps'):
        scr.propose('Key caps: keyboard keys on the computer and the iPad, controller caps on the phones. Why: each shape shows '
                    'the input a player most likely holds there; both sets are drawn.')
    if p.gave:
        scr.propose(f'MEASURED at Text size {S.text_scale:g} on {S.name}: given up in the order of correction 14 (h): ' + '; '.join(p.gave)
                    + f' (the hand needs {p.need:g} pt of {p.room:g}).')
    if S.is_phone and S.text_scale < 1.5:
        scr.propose('Point 22 (c): what a hand gives up is decided when it arrives, so the strip, the pictures and the rise are the '
                    'same before and after Hold or Banish is pressed; only the air under the badges may go from 8 to 2 pt in the '
                    'step. A card that cannot be picked keeps no corner free, so it stands in the step as it arrived.'
                    + (' P2C-104 (a): nothing gives way to a pick step\'s caption: the step draws it where the hand holds it as it '
                       'stands, the air closed to its least first, and does not draw it where it does not hold.' if CAPTION_YIELDS else
                       ' The hand settles on the first step of the order that holds its pick steps with their captions too.'))
        if st.get('mode') and CAPTION_YIELDS and p.caption is None and _caption(S, st.get('mode')) is not None:
            scr.propose(f'MEASURED at Text size {S.text_scale:g} on {S.name}: this hand does not hold the caption of its pick step, so the '
                        'caption is not drawn (P2C-104 (a)).')
    if p.caption_in_plate:
        scr.propose('PROPOSAL: on a hand with a lesson plate over its cards the pick step\'s caption stands in that plate\'s room, and the plate '
                    'is not drawn while the step is open. Why: no row moves on the press, and the plate\'s sentence is not what the step asks.')
    if getattr(p, 'waits', False):
        scr.propose(f'MEASURED at Text size {S.text_scale:g} on {S.name}: this hand does not hold the tools\' lesson plate after the whole '
                    'order, so it is drawn without it; the lesson waits for the next hand that holds it and is not marked as shown (P2C-76 (d)).')
    if p.misses:
        scr.propose(f'MISS reported at Text size {S.text_scale:g} on {S.name}: ' + '; '.join(p.misses) + '.')


# ------------------------------------------------------------------ the count (PART2-CORRECTIONS-1 section C (1) and (5))
_POOL = []
# The mount's lines by element, stage 1 and stage 2 (GAME-PLAN-systems.md section 7, `The six lines`; the catalogue
# has the names, not which stage each is). Stage 3 comes with an evolution, never on a Level up card.
_ST1 = {'fire': 'mutation_fire_ember_hooves', 'storm': 'mutation_storm_static_charge', 'steel': 'mutation_steel_forged_plate',
        'blight': 'mutation_blight_blight_veins', 'frost': 'mutation_frost_frost_breath', 'holy': 'mutation_holy_halo'}
_ST2 = {'fire': 'mutation_fire_blazing_hooves', 'storm': 'mutation_storm_stormcrest', 'steel': 'mutation_steel_war_barding',
        'blight': 'mutation_blight_plague_hide', 'frost': 'mutation_frost_rime_horns', 'holy': 'mutation_holy_wings_of_light'}
# The lead's rulings of Dec 1, 2026, 7:59 PM and 8:21 PM MT (PROPOSAL of Project Planner; round 3): the mount's line
# takes the horseshoe of the card's `Mutation` badge, as tall as the line, and no picture of the stage (the player
# rides one mount in a run, so its portrait tells nothing there, and a painting does not read at a line's height).
# The mark takes the line's ink, not the gold: its shape is the link to the badge. That is the kit's
# `icon.horseshoe.ink` (release 5). The library's line carries the mark (w.L(icon=): it grows with the Text size)
# and centres a wrapped line and its mark as one group (w.card_foot, stamp 23, D2).
_MOUNT_MARK = 'icon.horseshoe.ink'
def _mut(stage): return ([], w.L(K('run.card.mutation_line', stage=N(stage)), 'fine', tone='bold', lines=2, icon=_MOUNT_MARK))
# The weapons' elements and the four starters (GAME-PLAN-systems.md section 5, the table of 18 weapons, lines 143 to
# 160; the catalogue has the names, not the elements)
_ELEMENT = {'greatsword': 'steel', 'knight_lance': 'holy', 'spiked_flail': 'blight', 'longbow': 'frost', 'fireball': 'fire',
            'cinder_hatchets': 'fire', 'pyre_nova': 'fire', 'frost_horn': 'frost', 'rime_glaive': 'frost', 'iron_bulwark': 'steel',
            'iron_snares': 'steel', 'thunder_bell': 'storm', 'rune_stones': 'storm', 'storm_falcons': 'storm', 'censer': 'holy',
            'saints_ray': 'holy', 'blight_curse': 'blight', 'plague_mire': 'blight'}
_STARTERS = ('greatsword', 'knight_lance', 'spiked_flail', 'longbow')
# each weapon's relic (the same table, its `Relic` column); a relic evolves one weapon or two
_RELIC = {'greatsword': 'whetstone', 'knight_lance': 'gilded_spurs', 'spiked_flail': 'whetstone', 'longbow': 'fletching', 'fireball': 'grimoire',
          'cinder_hatchets': 'quiver', 'pyre_nova': 'hourglass', 'frost_horn': 'grimoire', 'rime_glaive': 'lodestone', 'iron_bulwark': 'barding',
          'iron_snares': 'reliquary', 'thunder_bell': 'hourglass', 'rune_stones': 'fletching', 'storm_falcons': 'quiver', 'censer': 'trolls_heart',
          'saints_ray': 'scholars_crown', 'blight_curse': 'gamblers_bones', 'plague_mire': 'reliquary'}


def _legal_cards():
    """Every card a hand may offer, by exact rule A1: the base weapons at each rank and the relics, new and
    ranked; nothing fused or evolved. The widest case of each: a weapon with an evolve line, and again with its
    element's mutation line over it where the rules give one (P2C-56 (d); GAME-PLAN-systems.md lines 316 to 319:
    stage 1 on a new weapon whose element is not carried, stage 2 at rank 3 where no weapon of the element stands
    higher); each weapon's evolve line names its own relic; a relic with its longest stat fills and the evolve
    line of the one weapon or the two it evolves.
    [(item id, card, mutation: 0 none, 1 stage 1, 2 stage 2)]."""
    if _POOL: return _POOL
    keys = set(strings.keys()); ids = strings.names.of('item')
    for i in ids:
        if f'card.weapon.{i}.desc' in keys:
            e = _ELEMENT[i]; rl = 'relic_' + _RELIC[i]
            ev = ([(rl, False)], K('run.card.partner_evolve', relic=N(rl)))
            _POOL.append((i, _item('weapon', i, (0, 1), e, desc=K(f'card.weapon.{i}.desc'), flags=['new'], foot=[ev]), 0))
            _POOL.append((i, _item('weapon', i, (0, 1), e, desc=K(f'card.weapon.{i}.desc'), flags=['new', 'mutation'], foot=[_mut(_ST1[e]), ev]), 1))
            for r in range(2, RANKS + 1):
                if f'card.weapon.{i}.rank{r}' in keys:
                    tg = _tags(f'card.weapon.{i}.rank{r}')
                    _POOL.append((i, _item('weapon', i, (r - 1, r), e, tags=tg, foot=[ev]), 0))
                    if r == 3: _POOL.append((i, _item('weapon', i, (r - 1, r), e, tags=tg, flags=['mutation'], foot=[_mut(_ST2[e]), ev]), 2))
        elif i.startswith('relic_'):
            tags = []
            for k in sorted(k for k in keys if k.startswith(f'card.relic.{i[6:]}.') and not k.endswith('.desc')):
                try: tags.append(K(k, **{q: 9 for q in ('pct', 'n', 's', 'deg', 'amount')}))
                except Exception: pass
            ws = [x for x in _RELIC if _RELIC[x] == i[6:]]
            if len(ws) == 2: two = ([(x, False) for x in ws], K('run.card.partner_evolves_two', base_weapon_a=N(ws[0]), base_weapon_b=N(ws[1])))
            elif len(ws) == 1: two = ([(ws[0], False)], K('run.card.partner_evolves_one', base_weapon=N(ws[0])))
            else: raise LayoutError(f'the count: no weapon is evolved by {i}')
            _POOL.append((i, _item('relic', i, (0, 1), desc=K(f'card.relic.{i[6:]}.desc'), tags=tags, flags=['new'], foot=[two]), 0))
            _POOL.append((i, _item('relic', i, (1, 2), tags=tags, foot=[two]), 0))
    return _POOL


def _fits(cs, weapons, relics):
    """Whether the build (weapon id: rank, relic id: rank) may be offered these cards [(id, card, mutation)], each
    with the mutation line the rules give it and no other."""
    top = {}
    for i, r in weapons.items(): top[_ELEMENT[i]] = max(top.get(_ELEMENT[i], 0), r)
    for i, c, mu in cs:
        f, t = c['rank']
        if c['kind'] != 'weapon':
            if relics.get(i, 0) != f: return False
            continue
        if weapons.get(i, 0) != f: return False
        h = top.get(c['element'], 0)
        if mu != (1 if (f == 0 and h == 0) else 2 if (t == 3 and h < 3) else 0): return False
    return True


def _legal(cs, hand):
    """Whether some build may be offered the three cards. hand 1, a first hand: one starter at rank 1. hand 2, a
    second hand: that starter at rank 2; or at rank 1 beside one new weapon or relic; or alone (the first hand
    skipped). hand 0, any hand: no card may say against another (a mutation line needs its element not carried,
    or not past rank 2; a card without one needs the other)."""
    ids = [i for i, _, _ in cs]
    if hand == 1: return any(_fits(cs, {s_: 1}, {}) for s_ in _STARTERS)
    if hand == 2:
        for s_ in _STARTERS:
            if _fits(cs, {s_: 2}, {}) or _fits(cs, {s_: 1}, {}): return True
            for x in _ELEMENT:
                if x != s_ and _fits(cs, {s_: 1, x: 1}, {}): return True
            for i, c, _ in cs:
                if c['kind'] == 'relic' and _fits(cs, {s_: 1}, {i: 1}): return True
            if _fits(cs, {s_: 1}, {'relic_other': 1}): return True
        return False
    ws = [(c, mu) for _, c, mu in cs if c['kind'] == 'weapon']
    for k, (c, mu) in enumerate(ws):
        f, t = c['rank']; same = [(d, m) for j, (d, m) in enumerate(ws) if j != k and d['element'] == c['element']]
        if mu == 1 and any(d['rank'][0] > 0 or (d['rank'][0] == 0 and not m) for d, m in same): return False      # stage 1: no weapon of the element is carried
        if mu == 2 and any(d['rank'][0] >= 3 or (d['rank'][1] == 3 and not m) or (d['rank'][0] == 0 and m) for d, m in same): return False     # stage 2: none of the element stands at rank 3 or higher
    return True


def _heavy(S, muts=3, top=3, hand=0):
    """The hands the count tries on a shape: every three of the heaviest cards of each sort (weapon or relic; with
    a mutation line or without; new or ranking up) by each measure the shape lays them in (open, closed, the
    sideways pane), no item twice, at most `muts` mutation lines in a hand, and only the hands some build may be
    offered (_legal). hand: 0 any hand; 1 a first hand; 2 a second hand."""
    import itertools
    pool = _legal_cards(); a = S.art_min; air = _air(S, False); B = S.box
    if hand == 1: pool = [(i, c, mu) for i, c, mu in pool if mu != 2 and c['rank'][0] <= (1 if c['kind'] == 'weapon' else 0)]
    elif hand == 2: pool = [(i, c, mu) for i, c, mu in pool if c['rank'][1] <= (3 if c['kind'] == 'weapon' else 2)]
    if S.name == 'upright_phone': ms = [dict(W=B.w - 2 * S.panel_in)]
    elif S.name == 'sideways_phone':
        W = B.w - _rail_w(S) - S.pad; LW = LIST_W.get(S.text_scale, 330)
        ms = [dict(W=W)] if not _one_open(S) else [dict(W=LW, form='across', shut=True), dict(pane=W - LW - S.pad_s)]
    else:
        bw = r05(min(S.page.w, B.w * WIDE_BLOCK[S.name] * S.text_scale)); HW = math.floor(bw - S.pad) / 2
        ms = [dict(W=math.floor(2 * (bw - 2 * S.pad) / 3) / 2, form='tall')] if not _one_open(S) else [dict(W=HW, form='tall'), dict(W=HW, form='across', shut=True)]
    if S.name == 'upright_phone' and _one_open(S): ms.append(dict(W=ms[0]['W'], shut=True))
    def high(m, c): return _pane_h(S, m['pane'], _face(S, c)) if 'pane' in m else _hand_plan(S, m['W'], NS(cards=[c]), a, m.get('form', FORM), air=air, shut=m.get('shut', False)).hs[0]
    pick = {}
    for m in ms:
        hs = {}
        for k, (i, c, mu) in enumerate(pool):
            h = high(m, c)
            q = (i, c['kind'], bool(mu), c['rank'][0] > 0)
            if h > hs.get(q, (0, 0))[0]: hs[q] = (h, k)
        for g in {q[1:] for q in hs}:
            for _, (h, k) in sorted(((q, v) for q, v in hs.items() if q[1:] == g), key=lambda t: -t[1][0])[:top if not g[1] else min(top, muts)]: pick[k] = pool[k]
    out = []
    for tri in itertools.combinations(sorted(pick), 3):
        cs = [pick[k] for k in tri]
        if len({c[0] for c in cs}) != 3 or sum(bool(c[2]) for c in cs) > muts or not _legal(cs, hand): continue
        out.append([c[1] for c in cs])
    return out


def _count(shape, scale, hand=0, muts=3, lesson=None, strips=None, arrival=False, pick=False):
    """The count over every legal hand of a shape at a Text size, whichever choice is open. hand: as _heavy();
    lesson: '' or 'ab', 'a', 'b' (the plates the hand carries); strips: the strip forms asked in turn (6 two rows
    of six, 12 one row, 0 none; default the table's). {form: NS(miss, of, need, room, strip_off, rise, unlevel, over)}:
    hands that miss of hands tried, the heaviest need and its room, how many lose the strip, stand risen, give up
    the level; over: the most a hand that misses is over by; wait: hands drawn without the tools' plate because
    they do not hold it (P2C-76 (d); arrival=True: judged on arrival only, not in the two pick steps).
    pick=True: each hand is also laid in its two pick steps (Hold pressed, Banish pressed): pick_miss, hands that
    miss in a step; pick_move, hands whose strip, picture size, rise, names' role, wait or tools' box differ
    between arrival and a step (both must be nought: what a hand gives up is settled when it arrives); no_cap,
    hands that do not draw the caption in a pick step where the shape and Text size draw one (P2C-104 (a))."""
    S = _shape(shapes.get(shape, scale), {})
    st0 = {'_lesson': lesson or ''}
    if arrival: st0['_arrival'] = True
    if strips is None: strips = [_strip_form(S, st0)]
    hands = _heavy(S, muts, hand=hand); res = {}
    for f in strips:
        r = NS(miss=0, of=0, need=0, room=0, strip_off=0, rise=0, unlevel=0, over=0, wait=0, pick_miss=0, pick_move=0, no_cap=0)
        due = _caption(S, 'hold') is not None
        sig = lambda q: (q.strip_on, q.well, bool(getattr(q, 'rise', False)), any('`name`' in g for g in q.gave), bool(q.waits), any('P2C-33' in g for g in q.gave),
                         tuple(k_.get('art_size') for k_ in q.kw), (q.pane.kw.get('art_size') if (getattr(q, 'pane', None) and getattr(q.pane, 'kw', None)) else None),
                         tuple(round(v, 1) for v in (q.tools.x, q.tools.y, q.tools.w, q.tools.h)))
        for cs in hands:
            for o in (range(3) if _one_open(S) else (0,)):
                st = dict(st0, _cards=cs, _strip=f, open=o); _, p = _plan(S, st)
                if pick:
                    qs = [_plan(S, dict(st, mode=m_))[1] for m_ in ('hold', 'banish')]
                    r.pick_miss += any(q.misses for q in qs); r.pick_move += any(sig(q) != sig(p) for q in qs)
                    r.no_cap += due and any(q.caption is None for q in qs)
                r.of += 1; r.miss += bool(p.misses); r.wait += bool(getattr(p, 'waits', False))
                if p.need - p.room > r.over: r.over = p.need - p.room
                if p.need > r.need: r.need = p.need; r.room = p.room
                r.strip_off += bool(f) and not getattr(p, 'strip_on', False)
                r.rise += bool(getattr(p, 'rise', False)); r.unlevel += any('P2C-33' in g for g in p.gave)
        res[f] = r
    return res


if __name__ == '__main__':
    import sys
    pick = '--pick' in sys.argv; names = [a for a in sys.argv[1:] if a != '--pick']
    for shape in names or shapes.NAMES:
        for scale in (1.0, 1.25, 1.5):
            S = shapes.get(shape, scale)
            rows = [('any hand', dict(hand=0, lesson='', strips=[12] if S.is_phone else [6, 12, 0])),
                    ('first hand, both plates', dict(hand=1, lesson='ab')),
                    ('first hand, first plate alone', dict(hand=1, lesson='a')),
                    ('second hand, tools plate alone', dict(hand=2, lesson='b'))]
            for label, kw in rows:
                for f, r in _count(shape, scale, pick=pick, **kw).items():
                    print(f'{shape} {scale:g} | {label} | strip {f} | {r.miss} of {r.of} miss | heaviest {r.need:g} of {r.room:g}' + (f' (over by {r.over:g})' if r.miss else '')
                          + f' | strip lost {r.strip_off} | risen {r.rise} | level given up {r.unlevel} | wait {r.wait}'
                          + (f' | pick steps: {r.pick_miss} miss, {r.pick_move} change on the press' if pick else ''), flush=True)
