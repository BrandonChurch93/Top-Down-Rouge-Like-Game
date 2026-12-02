"""Chest opening: the reveal in four beats, the three peaks, the summary with and without Redraw, the war chest,
the overflow and the controller focus proof (list id chest, 14 moments; SCREENS-run.md Screen 5 and Screen 6;
RULINGS-6 R22 to R25, rule DR; RULINGS-3 T1; RULINGS-G2 G2R-13 Part 1 and Part 2: P2-1, P2-2, P2-6, P2-21, P2-31,
P2-37, P2-55, P2-58; part2/run_panels.md `chest 1` to `chest 12`). It lies over the run's HUD: the field, the dim
layer, the HUD's readouts, then the chest.
Run:  python3 make.py chest --text-scale all

Two more screens build on this module:
  the lessons (R7) call chrome.parent(S, 'chest', {'id': ..., 'state': dict(FIRST_CHEST, beat=..., lesson=<key>)})
  and lay their ribbon in lesson_room(S, state); this module only keeps that room free.

State keys: beat (lands, open, burst, lock_in, peak, summary), items [(id, from, to) or (id, 'overflow', gold)],
gold (the one number, the sum of every source), gold_now (the counter in a counting beat), war (the war chest's
part of gold, or left out), redraw (left out: not owned; (charges, None | 'used' | 'none')), hud (laid over
fixture A), lesson (the string key of a lesson ribbon: its room is kept free), device ('pad' for the focus proof),
dark (ids of evolved or fused weapons: their cards are the dark card, N4), keep_hud (True: nothing of the HUD is
left out on the upright phone; for P2-2's sheet).

Every place that waits on a part, a key or a name is marked STAND-IN (one search finds them all). After the kit
switch (Dec 1, 2026; P2C-147 (p)) five stand, each note naming its part: the bare ribbon of a view of five
(section.strip has rivets), the picture's field (well.art is one fixed shape), the card's rule (divider, `fault` in
the kit), the war chest line's pill (pill.dark; by code in the library's w.gold_block) and the two chests (art,
P2-58). The card's and the list's frame, the wax star, the rank change's strip, the gold block's pill and coin
stack, the spent Redraw's plate and Redraw's light arrows (icon.reroll.light, P2C-170 (a)) are the kit's or the
tool's own and carry no note.
A list at rest (P2C-147 (j), P2C-161 (d)): a cut thing shows a third or more, or nothing, and no bare band stands
under the last whole row: the rows grow to fill their window (_fill), the foot moves by what is left (_rest).
"""
import math

from dk import art, chrome, hud as H, shapes, strings, tiles, widgets as w
from dk.box import Box, r05
from dk.chrome import Screen
from dk.el import K, N, LayoutError, el, num, part, picture, style_for

ID = 'chest'
TITLE = 'Chest opening'
SHEETS = ['UI22', 'UI23', 'UI31', 'UI66']     # Round 5 UI22-1 to -4, UI23-1 to -4, UI31-1 to -3 (m2); Round 6 UI66-1 to -3 (m2)

REF = 'out/chest/ref/'                          # the Round 5 pictures of the moments, read out of the plan repo's objects
R6 = '/home/user/workspace/r6_drafts/references/drafts/round-6/clean/Rouge lite Game - Round 6 '

COUNT_AT = 0.6                 # the counter in the lock-in beat: 90 of 150. STATED SCREENS-run.md Screen 5, moment 4
PAIR_WAS = {'ipad': 454, 'sideways_phone': 345}        # the lead's word of 12:52 AM MT, Dec 2, 2026: the pair's width of round 2 (plates 223 and 168.5), kept beside stamp 23's wider gold block.
#   From his word of 5:10 AM MT (a PROPOSAL of Project Planner) it is the fall-back only: the width the pair keeps is the width it holds centred beside the gold block (counted in
#   _frame, twice the room between the page's middle and the block), wherever Redraw's and Collect's words keep the step of their ladder there (_pair_steps)
CHEST_STEPS = (1.0, 0.9, 0.8, 0.7, 2 / 3)   # P2C-69 (b): the opened chest gives way a tenth of its painted width at a time; the lead's word of 9:31 PM MT,
#   Dec 1, 2026, (2): down to two thirds of its size on the shape; under that it is not drawn
LID = 0                        # the lead's word of 9:31 PM MT, Dec 1, 2026, (2), over P2C-69 (a) and P2C-89 (a): the chest is never drawn half hidden; no
#   card and no note lies over its lid (till then: a third of its height)
CHEST_FIRST = True             # for the lead (written 9:42 PM MT, Dec 1, 2026): P2C-89 (b) lets the picture's field (and with it a peak's arc) give
#   way before the chest gets smaller; the lead's word of 9:31 PM MT says "what the player won comes first" (1) and the chest "is drawn smaller" (2).
#   True, as built on that word: every size of the chest is tried with the cards whole (their arc and their picture's field) first, then
#   P2C-89 (b)'s order. False: P2C-89 (b)'s order alone. Counted both ways for the lead: the same layouts keep the chest.
#   The lead's word of 10:02 PM MT, Dec 1, 2026, (1): it stays True (the painted peaks have the arc and a chest clear of the cards).
#   The lead's word of 10:22 PM MT, Dec 1, 2026, (1): on the peaks only. On a summary P2C-89 (b)'s order stands: the pictures' fields give first,
#   down to two thirds of their painted share; then the chest by tenths
BASE = 1 / 4                   # P2C-69 (a), P2C-89 (a), which stand for the base by the lead's word of 10:02 PM MT, Dec 1, 2026, (2): on the three wide
#   shapes the foot row's buttons may lie over the base by a quarter of the chest's height at the most; the keyhole stays clear, the lock's rim may
#   meet the button's edge (from 9:42 to 10:03 PM MT it was 0.18, the lock's foot read BY EYE by the writer; the lead took that back)
ROW_CLEAR = False              # the lead's ruling of 2:57 AM MT, Dec 2, 2026, on round 3's read, 1 (a PROPOSAL of Project Planner): BASE stands for a
                               # foot row that holds Redraw too, so the chest and the pictures keep their sizes. The chest's corner showed through a spent
                               # Redraw's plate (button.tool.spent): the cure is an opaque plate, the compose tool's part, and it is in the tool's release 6
                               # (parts.json `face` #211F1B, `face_alpha` 1). This module's own backing under the plate (3:09 to 5:00 AM MT, the lead's word
                               # of 3:06 AM MT) is out, as he ruled. True (2:10 to 2:57 AM MT): such a row lay over nothing of the chest

RIBBON, FRAME = 'section.strip', 'card.frame.dark'     # the reward card's and the list's frame is the kit's redrawn card.frame.dark (redraw order 1.2): no stand-in
RD_ICON = 'reroll.light'       # P2C-170 (a): on a tool button the light form of the kit's icon.reroll is the piece, not a stand-in. Redraw's plate is
#   dark with a charge (button.small, iron) and spent (button.tool.spent): both wear the arrows in the plate's light ink (P2C-147 (i))
BARE = {'top': '#3b3631', 'foot': '#26221f', 'line': '#987f52', 'edge': '#0a0806'}
#   STAND-IN (P2C-35 (a)): the colours of a ribbon with no rivets. MEASURED on the kit's section.strip.iron, the plain run
#   between its rivets (2:25 AM MT, Dec 1, 2026): the face from its top to its foot, the bronze line under its top edge, its outline
REASONS = {'used': 'run.chest.redraw_dim_used', 'none': 'run.chest.redraw_dim_none'}


WAR_NOTE = ('STAND-IN: pill.dark. The war chest line\'s pill is drawn by code in the library\'s w.gold_block (P2C-10; K) until the library lays the '
            'redrawn pill.dark there (redraw order 1.10 landed)')


def _gold(e):
    """The gold block's notes read against the kit as loaded (P2C-147 (p)). w.gold_block still says that pill.dark and
    icon.coin stand in for the block's pill and its coin stack; the redrawn pill.dark (redraw order 1.10) and the
    painted coin stack (the order's icon table; the kit's icon.coin is the file icon.coin_stack.png) landed with the kit
    switch, so that note is dropped here. The war chest line's pill is still drawn by code there and its note named no
    part: it names pill.dark. The widget is the library's; its own notes are the library builder's to change."""
    if getattr(e, 'plate', None) is not None and str(e.plate.get('note', '')).startswith('STAND-IN: pill.dark and icon.coin'):
        e.plate.pop('note')
    if getattr(e, 'war', None) is not None and str(e.war.get('note', '')).startswith('STAND-IN: a dark pill drawn by code'):
        e.war['note'] = WAR_NOTE
    return e


def _spent(e):
    """A spent Redraw's plate (P2C-131 (c)). w.button(kind='tool', state='spent') names the tool's own spent plate,
    button.tool.spent, and still gives it the state 'iron' of the plate that stood in for it before the kit switch. The
    spent plate has no such state and the compose tool stops on it (8 layouts at 100%: `summary_redraw_0` and
    `summary_redraw_1_dim` on the four shapes; MEASURED by the tool builder, Dec 1, 2026). Here the plate keeps
    'disabled' alone, as the Level up's spent tool has it. Takes one element or a list of them; gives it back."""
    spent = w.kit_piece('button.tool.spent')
    for x in (e if isinstance(e, list) else [e]):
        st = x.get('state')
        if spent and x.get('part') == spent and isinstance(st, (list, tuple)) and 'iron' in st:
            st = [s for s in st if s != 'iron']
            if st: x['state'] = st[0] if len(st) == 1 else st
            else: x.pop('state')
        _spent(x.get('children', []))
    return e
CHESTS = {'closed': 'standin_chest_front_closed', 'open': 'standin_chest_front_open'}    # STAND-IN art (P2-58): cuts of Round 5 UI22-1 m1 and UI22-3 m6

# ---- the painted figures (P2-31). S.painted(name) holds the sizes; the library builder left these five here
# (1:36 AM MT, Dec 1, 2026: "layouts of one screen, not sizes"; a PROPOSAL before the lead). Each is read BY EYE on a
# gridded sheet of the painting (about 5 pt, 15 px on the computer) unless it says measurer; out/chest/look/DIFF.md
# has the table. Order: upright phone pt, sideways phone pt, iPad pt, computer px.
_NV = {
    'chest_head_top': (103, None, 77, 119),            # y of the seal's top edge. UI22-3, -2, -1 m6. Sideways: the HUD's band (P2-1)
    'chest_fan': (((131, 426), (213, 375), (257, 440)), ((351, 199), (444, 166), (501, 199)),
                  ((391, 367), (534, 326), (656, 377)), ((767, 529), (985, 463), (1173, 562))),      # item centres. UI22 m3
    'chest_peak3': ((0, 0), (0, 0), (20, 6), (33, 7)),  # the outer cards of three in a row: lower by, turned by (degrees). UI23 m2
    'chest_peak5': (None, ((13, 3.5), (33, 8)), None, ((70, 4), (215, 10))),   # five in a row: (inner, outer) lower by, turned by. UI23 m3
    'chest_peak_seal': ((29.5, 13), (29.5, 13), (40, 18), (64, 28)),   # a peak's seal: its height, its lap over the card's top edge.
    #   UI23-3 m1 measurer (29.5, 13); computer 64 px by eye; the sideways phone and the iPad are set to scale, not read (accepted as a size: the sheet's item 35, P2C-143 (c))
}


def _nv(S, name):
    """A painted figure by name: the library's (S.painted), or this module's table for the five it left here (P2C-21 (g); `chest_card_pic` is the library's since its second stamp)."""
    return _NV[name][S.i] if name in _NV else S.painted(name)


def _side(S): return S.is_phone and not S.is_upright


# ---- fixtures. The run under the chest is fixture A (07:42, level 21), with the ranks as they stand before Collect.
THREE = [('knight_lance', 4, 5), ('greatsword', 3, 4), ('relic_gilded_spurs', 1, 2)]       # +150. STATED SCREENS-run.md Screen 5
FIVE = [('longbow', 2, 3), ('knight_lance', 4, 5), ('greatsword', 3, 4), ('relic_gilded_spurs', 1, 2), ('relic_whetstone', 1, 2)]   # +250
ONE = [('greatsword', 3, 4)]                                                               # +60
CARRIED = {'greatsword': 3, 'knight_lance': 4, 'relic_gilded_spurs': 1, 'relic_whetstone': 1}
RELIC_STEP = {'relic_gilded_spurs': ('card.relic.gilded_spurs.mount_speed', 's', '2.5'),   # STATED BALANCE-build.md line 13
              'relic_whetstone': ('card.relic.whetstone.damage', 'pct', '8')}              # STATED BALANCE-build.md line 11
FIRST_CHEST = {'items': [('greatsword', 2, 3), ('longbow', 2, 3), ('fireball', 2, 3)], 'gold': 150,
               'hud': {'clock': '02:06', 'level': 8, 'weapons': [('greatsword', 2), ('longbow', 2), ('fireball', 2)],
                       'relics': [('relic_whetstone', 1), ('relic_barding', 1)], 'ready': []}}
#   the first chest of the lessons: STATED SCREENS-run.md Screen 15 (UI53 m2). No Redraw, no overflow, no war chest.

REVEAL = ('lands', 'open', 'burst', 'lock_in', 'peak')


def moments():
    e = 'A run, the knight rides over a chest: '
    r5 = lambda t: REF + f'Round 5 {t}.webp'
    three = {'items': THREE, 'gold': 150}
    return [
        {'id': 'chest_lands', 'entry': e + 'the first beat', 'state': dict(three, beat='lands'), 'ref': r5('UI22-3_m1'),
         'note': 'the closed chest, the counter at +0, Skip'},
        {'id': 'chest_open', 'entry': e + 'the lid opens', 'state': dict(three, beat='open'), 'ref': r5('UI22-3_m2'),
         'note': 'the open chest (owed art), +0, Skip'},
        {'id': 'chest_burst', 'entry': e + 'the light bursts', 'state': dict(three, beat='burst'), 'ref': r5('UI22-3_m3'),
         'note': 'the three items rise unframed in the beam (owed art), +0, Skip'},
        {'id': 'chest_lock_in', 'entry': e + 'the items lock in', 'state': dict(three, beat='lock_in'), 'ref': r5('UI22-3_m4'),
         'note': 'three framed pictures where the tiles will stand, the counter at +90, Skip'},
        {'id': 'chest_summary_no_redraw', 'entry': e + 'the reveal ends; Redraw is not owned', 'state': dict(three, beat='summary'),
         'ref': r5('UI22-3_m5'), 'note': 'three tiles, +150, Collect; no Redraw'},
        {'id': 'chest_summary_redraw_1', 'entry': e + 'the reveal ends; Redraw owned, one charge',
         'state': dict(three, beat='summary', redraw=(1, None)), 'ref': r5('UI22-3_m6'), 'note': 'Redraw (1) live'},
        {'id': 'chest_summary_redraw_0', 'entry': e + 'the summary after Redraw was pressed',
         'state': dict(three, beat='summary', redraw=(0, 'used')), 'ref': r5('UI22-3_m7'),
         'note': 'Redraw (0) dimmed, its reason under it: Used this run'},
        {'id': 'chest_summary_redraw_1_dim', 'entry': e + 'the summary; one charge, and no other way to give the ranks',
         'state': dict(three, beat='summary', redraw=(1, 'none')), 'ref': r5('UI22-3_m6'),
         'note': 'Redraw (1) dimmed, its reason under it: Nothing to redraw in this chest. Never drawn before'},
        {'id': 'chest_summary_one', 'entry': 'A run, the knight rides over a one-item chest: the reveal ends; Redraw owned, one charge',
         'state': {'items': ONE, 'gold': 60, 'beat': 'summary', 'redraw': (1, None)}, 'ref': r5('UI23-3_m1'),
         'note': 'the summary of a one-item chest: one tile, Rank 3 to 4, +60, Redraw (1) live, Collect (the lead, P2C-193: the summary a player sees most). Never drawn before'},
        {'id': 'chest_peak_one', 'entry': e + 'a one-item chest at its peak', 'state': {'items': ONE, 'gold': 60, 'beat': 'peak'},
         'ref': r5('UI23-3_m1'), 'note': 'one tile, Rank 3 to 4, +60, Skip'},
        {'id': 'chest_peak_three', 'entry': e + 'a three-item chest at its peak', 'state': dict(three, beat='peak'),
         'ref': r5('UI23-3_m2'), 'note': 'three tiles, +150, Skip'},
        {'id': 'chest_peak_five', 'entry': e + 'a five-item chest at its peak', 'state': {'items': FIVE, 'gold': 250, 'beat': 'peak'},
         'ref': r5('UI23-3_m3 take 2'), 'note': 'five tiles, +250, Skip'},
        {'id': 'chest_war_chest', 'entry': 'A run, a Runner is caught and its war chest opened: the summary',
         'state': {'items': FIVE, 'gold': 550, 'war': 300, 'beat': 'summary'}, 'ref': r5('UI23-3_m3 take 2'),
         'note': 'five tiles, one number +550, the line War chest: +300 under it. Never drawn before'},
        {'id': 'chest_overflow', 'entry': e + 'one reward position has no rank to give: the summary',
         'state': {'items': [('knight_lance', 'overflow', 25), ('greatsword', 3, 4), ('relic_gilded_spurs', 1, 2)], 'gold': 175,
                   'beat': 'summary', 'hud': {'weapons': [('greatsword', 3), ('knight_lance', 5)], 'ready': ['knight_lance']}},
         'ref': r5('UI22-3_m5'), 'note': "Knight's Lance stands at rank 5: its tile says No rank to give. Paid in gold: +25. Never drawn before"},
        {'id': 'chest_focus_collect', 'entry': e + 'the summary opens, a controller in the hand',
         'state': dict(three, beat='summary', device='pad'), 'ref': R6 + 'UI66-1_m2_c - Clean - 1672x941.webp',
         'note': 'the focus outline on Collect, on every shape'},
    ]


# ------------------------------------------------------------------ the run under the chest
def _hud(S, st, head=None):
    """Fixture A, stopped, with the ranks the chest is about to change still at their old value (the ranks are
    given on Collect: exact rules D7). run_panel 'head': on the sideways phone the clock and the boss's block are
    not drawn (P2-1). Upright phone (P2-2): where the head at its painted place lies over the boss's block at its
    deepest, the block is not drawn either; kills and both slot rows, which it covers too, leave with it (PROPOSAL)."""
    wp, rl = {}, {}
    for i, r in CARRIED.items(): (rl if i.startswith('relic_') else wp)[i] = r
    for it in st['items']:
        if it[1] != 'overflow': (rl if it[0].startswith('relic_') else wp)[it[0]] = it[1]
    own = {'fixture': 'A', 'paused': True, 'weapons': list(wp.items()), 'relics': list(rl.items()), 'ready': [], 'run_panel': 'head'}
    own.update(st.get('hud') or {})
    if S.is_upright and head is not None and not st.get('keep_hud') and _laps(head, H.deepest_boss(S)):
        own['hide'] = ('boss', 'kills', 'slots')
    # iPad (P2C-188 (b), (d) (2)): the head's seal at its painted place covers the foot of the clock, so the clock and its
    # sparks are not drawn while the chest is open; the head keeps its place; the level with the health, and the gold, stay
    if S.name == 'ipad' and head is not None and not st.get('keep_hud') and 'clock' not in own.get('hide', ()):
        own['hide'] = tuple(own.get('hide', ())) + ('clock',)
    return own


def _cards(st):
    """The reward positions that draw a card or a line (P2C-21 (a)): a position that pays overflow gold draws none."""
    return [it for it in st['items'] if it[1] != 'overflow']


def _five(S, st):
    """The list on a phone (P2C-38 (a), P2C-69 (g)): the summary of a chest of five reward positions is one list in
    one frame, a line for each position that gives a rank (a position that pays overflow gold draws no line; the
    overflow note stands under the lines, P2C-60 (e)). Sideways phone at Text size 125% and 150% (P2C-69 (i)): the
    summary of any count takes that list, so that a row stands whole in view."""
    if not (S.is_phone and st['beat'] == 'summary') or st.get('_as_cards'): return False
    if len(st['items']) == 5 or (_side(S) and S.text_scale > 1): return True
    return _forced(S, st)


def _forced(S, st):
    """PROPOSAL (P2C-89's order has no step for it): on a phone at Text size 100%, where a summary's cards do not stand
    whole after everything in the order gave way (the heaviest rank cards, or cards with the overflow note), the summary
    takes the phone's list, as a chest of five does. At 100% the cards do not scroll; the list shows every rank in view."""
    if not (S.is_phone and st['beat'] == 'summary') or st.get('_as_cards') or len(st['items']) == 5 or S.text_scale > 1: return False
    return bool((_frame(S, dict(st, _as_cards=True)).get('plan') or {}).get('miss'))


def _laps(a, b): return a.x < b.x1 and b.x < a.x1 and a.y < b.y1 and b.y < a.y1


def _head(S):
    """TREASURE on the library's head plate with its seal, one form on every moment (`chest 6`, P2-1). Sideways
    phone: in the HUD's band, from the page's top. The other shapes: the seal's top at its painted place."""
    title = K('run.chest.title'); P = S.page
    top = P.y if _side(S) else _nv(S, 'chest_head_top')
    els = chrome.title_banner(S, title, Box(P.x, top, P.w, chrome.title_banner_h(S, title=title, width=P.w)))
    for e_ in els:                       # P2C-170 (b) (2): a small piece marked `bleed` in a layout of blocks goes with its block, and the file says so
        if e_.get('bleed') and not e_.get('note'):
            e_['note'] = ('bleed: the library\'s mark on the head\'s crest, which rises over the plate\'s top edge. It lies inside the '
                          'design box and goes with its block, the chest (P2C-170 (b) (2)); the chest is one block over the HUD, '
                          'and the HUD\'s pieces keep the HUD\'s own pins (P2C-151 (c))')
    return els


# ------------------------------------------------------------------ the card (`chest 1` to `chest 4`)
def _ribbon_h(S, role, lines): return S.line_h(role, lines) + S.pad_s


def _ends(S, h, bare=False):
    """What a name ribbon h pt high keeps free of its words: the rivet at each end and half of S.pad_s of air beside
    it. bare (a view of five, P2C-35 (a)): the ribbon has no rivets, so the air alone."""
    return (0 if bare else sum(w.plate_ends(RIBBON, h, 'iron'))) + S.pad_s


_NEED = {}
def _name_L(iid, role, dark=False, lines=1):
    """A card's name on its ribbon: `name` (`name_l` on the one-card peak) in cream, gold on the dark card of an
    evolved or fused weapon; a role it stepped down to (P2C-21 (d)) in Bold."""
    return w.L(N(iid), role, tone=(None if dark else 'plain') if role in ('name', 'name_l') else 'bold', lines=lines)


def _steps(S, n, big=False):
    """The roles a view's names may take (P2C-21 (d)): `name`; on a view of four or five cards one role smaller at a
    time, down to `small` Bold. A role that is no smaller on this shape is no step."""
    if big: return ['name_l']
    out = ['name']
    for role in {4: ('body', 'small'), 5: ('small',)}.get(n, ()):      # P2C-35 (a): a view of five takes `name` or `small` Bold
        if S.drawn(role) < S.drawn(out[-1]): out.append(role)
    return out


def _changed(iid):
    """An evolved or fused weapon, by the catalogue's own tables (its id, or its row in the fusions' table)."""
    return iid.startswith('evolved_') or 'fusion id' in (strings.names.get(iid).get('row') or {})


def _name_need(S, role, lines, bare=False, base=False):
    """The ribbon's width that holds every item name of the catalogue on that many lines, with the ribbon's ends.
    base (P2C-60 (c)): the names of the base weapons and the relics only, not a transformation's."""
    key = (S.name, S.text_scale, role, lines, bare, base)
    if key not in _NEED:
        most = 0
        for iid in strings.names.of('item'):
            if base and _changed(iid): continue
            L = _name_L(iid, role); hi = L.width(S)
            if lines > 1:
                lo = 0
                while hi - lo > 0.5:
                    mid = (lo + hi) / 2
                    if L.word_fits(S, mid) and L.need(S, mid) <= lines: hi = mid
                    else: lo = mid
            most = max(most, hi)
        _NEED[key] = math.ceil((most + _ends(S, _ribbon_h(S, role, lines), bare)) * 2) / 2
    return _NEED[key]


def _stats(iid, rank):
    """The stat lines a rank gives: [(words, key)]. A weapon: its rank card (GAME-PLAN-text.md). A relic: one step."""
    if iid in RELIC_STEP:
        key, blank, v = RELIC_STEP[iid]; return [(K(key, **{blank: v}), key)]
    return [(K(key, **fills), key) for key, fills, _ in strings.get(f'card.weapon.{iid}.rank{rank}')['parts']]


def _foot_words(it, keep):
    """The words of a card's foot: the rank line, then the stat lines of the new rank (keep: how many; every one
    unless the screen misses). A position that pays overflow gold has no card (P2C-21 (a)): see _note_plan."""
    return [K('run.chest.rank_change', **{'from': it[1], 'to': it[2]})] + [wd for wd, _ in _stats(it[0], it[2])][:keep]


def _foot_lines(S, it, keep, width, dark=False):
    """The foot's lines in `small` Bold at the list's pitch, each on as many lines as its words (at their longest
    values too) take in that width, measured in the face it is drawn in."""
    st = style_for('small', 'dark' if dark else 'parchment', 'bold'); out = []
    for wd in _foot_words(it, keep):
        n = w.L(wd, 'small', style=st).need(S, width)
        out.append(w.L(wd, 'small', style=st, lines=n, pitch=shapes.LIST_PITCH))
    return out


def _grid(S, n, painted, big=False, width=None, peak=False, way=None):
    """How n cards stand (P2C-21): the rows, the card's width, the name's role and lines, the gap.
    Upright phone: one; two; two over one; two over two; a peak of five two, two and one as painted (P2C-35 (e); a
    summary of five on a phone is the list, _list_plan). Sideways phone: one row for any count.
    iPad and computer: one row to three cards; four or five in one row where the names hold it, else three above.
    The card is the painted width or as much wider as the longest name of the catalogue asks on one line; where a
    row does not hold that, every card keeps two lines' room (N10); where two lines do not hold either, a view of
    four steps every name one role smaller, down to `small` Bold (P2C-21 (d)); a view of five takes `small` Bold
    and its ribbons carry no rivets (P2C-35 (a)).
    iPad and computer, one to three cards (P2C-60 (c)): the card is as wide as the widest name of a base weapon or
    a relic asks on one line, never under its painted width, and never narrower than a transformation's name asks
    on two lines; the name's lines are then the set's own (_try: N10).
    A peak of two cards or more (P2C-69 (d)): the painted small card on every shape, cut by that same rule, not the
    grid's share; its cards stand S.gap apart.
    Upright phone at Text size 125% and 150% (P2C-69 (i)): where a name does not hold two lines in a card two
    across, one card to a row, as wide as the page.
    way: the rows to stand in, where the caller tries one way before another (a peak of five on the iPad, P2C-60 (b))."""
    width = S.page.w if width is None else width; small = peak and n > 1; gm = S.pad_min; g0 = S.gap if small else _nv(S, 'chest_card_gap')
    # P2C-69 (d): a peak's small card keeps the ribbon's ends; on a view of five the names step to `small` Bold where the row does not hold, and only then the ribbons go bare (P2C-35 (a))
    bares = [False, True] if (small and n >= 4) else [n == 5]; bare = bares[0]      # a peak of four, too, where its names hold no other way (PROPOSAL)
    base = small or (n <= 3 and not S.is_phone)
    cap = lambda k, g: math.floor((width - (k - 1) * g) / k * 2) / 2
    def fit(per, role, bare, two_ok=True):
        one, two = _name_need(S, role, 1, bare, base), _name_need(S, role, 2, bare)
        if base: one = max(one, two)
        if cap(per, g0) >= one: return min(max(painted, one), cap(per, g0)), 1
        if cap(per, gm) >= one: return one, 1
        if not two_ok: return None
        if cap(per, g0) >= two: return cap(per, g0), 2
        if cap(per, gm) >= two: return cap(per, gm), 2
        return None
    steps = _steps(S, n, big)
    if S.is_upright: ways = [{1: [1], 2: [2], 3: [2, 1], 4: [2, 2], 5: [2, 2, 1] if peak else [3, 2]}.get(n) or [2] * (n // 2) + [1] * (n % 2)]
    elif small and n == 4 and S.name == 'ipad': ways = [[4], [2, 2]]      # when text grows, things stack (PROPOSAL: before the ribbon goes bare)
    elif _side(S) or n <= 3 or small: ways = [[n]]
    else: ways = [[n], [3, n - 3]]
    if way: ways = [list(way)]
    got = None
    if small:
        # a small card: one line before two; the ribbon's ends before a bare ribbon; the painted rows before others; `name` before a smaller role
        tries = [(rows, two_ok, bare, role) for two_ok in (False, True) for bare in bares for rows in ways for role in steps]
    else: tries = [(rows, True, bares[0], role) for rows in ways for role in steps]
    for rows, two_ok, bare, role in tries:
        got = fit(max(rows), role, bare, two_ok)
        if got: break
    stack = False
    if not got and S.is_upright and S.text_scale > 1 and max(rows) > 1:
        # P2C-69 (i): when text grows, things stack: one card to a row, as wide as the page
        rows = [1] * n; role = steps[0]; stack = True
        one = _name_need(S, role, 1, bare, base); got = (width, 1 if one <= width else 2) if _name_need(S, role, 2, bare) <= width else None
    per = max(rows); two = _name_need(S, role, 2, bare)
    W, nl = got or (cap(per, gm), 2)
    gap = g0 if per == 1 else max(gm, min(g0, math.floor((width - per * W) / (per - 1) * 2) / 2))
    return {'W': W, 'nl': nl, 'rows': rows, 'gap': gap, 'short_w': 0 if got else max(0, two - W), 'one': _name_need(S, role, 1, bare, base), 'two': two, 'role': role, 'bare': bare,
            'base': base and bool(got) and nl == 1, 'small': small, 'stack': stack, 'row_gap': S.gap if small else gap}


def _ok(pl): return not (pl['short'] or pl['narrow'] or pl['grid']['short_w'])


def _whole(S, f, sc):
    """The opened chest's box at that share of its painted width where it stands whole there (P2C-69 (a)), else
    None. The gold block never lies over it, nor a lesson's plate; the foot row's buttons lie over its base by
    a quarter of its height at the most (BASE), and on the three wide shapes only.
    ROW_CLEAR (f['redraw_row']; off by the lead's ruling of 2:57 AM MT, Dec 2, 2026): a row that holds Redraw lies
    over nothing of the chest. Round 3's read: the chest's corner showed through a spent Redraw's dashed plate on the
    iPad and the computer (`chest_summary_redraw_0`, `chest_summary_redraw_1_dim`); the ruled cure is an opaque plate."""
    cb = _chest_box(S, 'open', sc, _foot_at(S, f, sc)); row = f['covers'][0]
    if any(_laps(o, cb) for o in f['covers'][1:]): return None
    if f.get('reason_side') and _laps(f['reason'], cb): return None
    if _laps(row, cb) and (S.is_upright or f.get('redraw_row') or cb.y1 - row.y > cb.h * BASE + 0.01): return None
    return cb


def _stand(S, f, T, least=True):
    """The order in which a peak and a summary give way to the opened chest (P2C-89 (b), as the lead's word of
    9:31 PM MT, Dec 1, 2026, amends it): the air; the chest by tenths and then to two thirds of its size while the
    cards stand whole, their arc and their picture's field (CHEST_FIRST: on a peak only, the lead's word of 10:22 PM MT, (1)); the picture's field down to two thirds of its painted share,
    never under S.art_min; the chest by tenths and then to two thirds of its size; on a peak (least=True) the
    picture's field down to S.art_min. Each step only as far as the next larger chest needs. The cards and the
    note stand clear of the chest's lid at every step ((2) of that word: LID is 0).
    least=False, the summary ((1) of that word: what the player won comes first): the chest gives its room to
    the pictures' fields before they fall to S.art_min, so no plan with the chest holds a field at S.art_min
    that could be higher without it. The lead's word of 10:02 PM MT, (3): the summary's fields give for the chest
    down to two thirds of their painted share and no further; the peaks stay (the chest stands while the fields
    hold S.art_min).
    T(lim, cb, share): one laying with the cards over the chest ending at lim at the most. The answer: the plan
    with 'chest' (its share) and 'how', or None where the chest is not drawn."""
    sizes = [(sc, cb) for sc in CHEST_STEPS for cb in [_whole(S, f, sc)] if cb is not None]
    def lim(cb): return math.floor((cb.y + cb.h * LID) * 2) / 2
    def done(pl, sc, cb):
        feet = [c['box'].y1 for c in pl['cards'] if c['row'] == len(pl['rows']) - 1 and c['box'].x < cb.x1 and cb.x < c['box'].x1]
        low = max(feet + ([pl['note_y1']] if pl.get('note_y1') else []), default=cb.y)
        pl['chest'] = sc; pl['how'] = 'lid' if low > cb.y + 0.01 else 'clear'; pl['based'] = _laps(f['covers'][0], cb); return pl
    if CHEST_FIRST and least:
        for sc, cb in sizes:
            pl = T(lim(cb), cb, 1)
            if _ok(pl): return done(pl, sc, cb)
    for sc, cb in sizes:
        pl = T(lim(cb), cb, 2 / 3)
        if _ok(pl) and (least or pl['pic'] > S.art_min or pl['pic'] >= pl['best']): return done(pl, sc, cb)
    if sizes and least:
        sc, cb = sizes[-1]; pl = T(lim(cb), cb, None)
        if _ok(pl): return done(pl, sc, cb)
    return None


def _peak_pic(S, n):
    """The picture's field of a peak's small card at its most (P2C-69 (d): "the painted share"): the painted peak
    card's width times the share the painted summary card gives its picture (chest_card_pic of chest_card_w).
    A reading: the peak cards' own fields are not measured on UI23."""
    pw = _nv(S, {3: 'chest_peak_w3', 5: 'chest_peak_w5'}.get(n, 'chest_peak_w3' if n < 3 else 'chest_peak_w5'))
    return max(S.art_min, r05(pw * S.chest_card_pic / _nv(S, 'chest_card_w')))


def _peak(S, st, f, top_min, low):
    """A peak's cards and its chest (P2C-69 (d), (e), (f)). One card: the summary's card with every stat line. Two
    or more: the painted small card, where the painting puts them. The opened chest stands whole under them. What
    gives way, in order (_stand): the air; the arc and the pictures' field, to two thirds of its painted share;
    the chest down to two thirds of its size; the pictures' field down to S.art_min; then the chest is not drawn;
    at Text size 125% and 150% the cards then scroll (P2C-69 (i)). No card lies over the chest's lid (the lead's
    word of 9:31 PM MT, Dec 1, 2026, (2))."""
    items, dark = _cards(st), st.get('dark') or (); top0 = _nv(S, 'chest_cards_top'); n = len(items); full = 9 if n == 1 else 0
    if not n:
        pl = _none(); pl['chest'] = next((sc for sc in CHEST_STEPS if _whole(S, f, sc)), 0); pl['how'] = 'clear'; return pl
    way = None
    if n == 5 and S.name == 'ipad' and _ok(_try(S, items, top0, top_min, low, True, dark, full, way=(3, 2))): way = (3, 2)    # P2C-60 (b), P2C-69 (d): three over two where it holds, else one row
    T = lambda **k: _try(S, items, top0, top_min, low, True, dark, full, way=way, **k)
    def done(pl, sc, how): pl['chest'] = sc; pl['how'] = how; return pl
    pl = _stand(S, f, lambda lim, cb, share: T(chest=(cb.x, cb.x1, lim, cb.y - S.pad_min), share=None if share == 1 else share, whole=share == 1))
    if pl: return pl
    pl = T()                                             # the chest is not drawn
    if _ok(pl): return done(pl, 0, 'none')
    if n == 1:
        # the peak of one is the summary's card (P2C-69 (f)): where it still does not hold, its name steps from `name_l` to
        # the summary's `name`, then its seal is not drawn; what is left is the summary's own card
        for k in (dict(big=False), dict(big=False, seal=False)):
            p1 = T(**k)
            if _ok(p1): return done(p1, 0, 'plain')
    if S.text_scale > 1 and pl['short']: return done(_scrolled(S, items, dark, top_min, low, True, None), 0, 'scroll')
    return done(_fallback(S, items, top0, top_min, low, True, dark, pl, full), 0, 'miss')


def _none():
    """The plan of a view where no reward position gives a rank: no card."""
    return {'cards': [], 'rows': [], 'miss': None, 'chest': 1.0, 'short': 0, 'narrow': [], 'pic': 0, 'peak': False, 'scroll': None, 'note': None}


def _fallback(S, items, top0, top_min, bottom, peak, dark, first, full):
    """A screen that misses is still drawn, so that it can be ruled on, and stays a MISS (make.py: exit 1). What is
    drawn then, the first that holds: a name over its ribbon's rivets where the card is too narrow for it; the
    picture under S.art_min, down to half of it; no picture; then the stat lines it holds, the last left out first."""
    n = len(items); lap = bool(first['grid']['short_w'] or first['narrow'])
    ways = ([dict()] if lap else []) + [dict(floor=S.art_min / 2), dict(floor=0)] + [dict(floor=0, keep=k) for k in range(3, -1, -1) if full]
    for way in ways:
        pl = _try(S, items, top0, top_min, bottom, peak, dark, way.get('keep', full), way.get('floor', S.art_min), lap)
        if not (pl['short'] or pl['narrow']):
            said = ['the ruled rows'] + (['the names over the ribbons\' rivets'] if lap else [])
            if pl['pic'] < S.art_min: said.append(f'the picture\'s field {pl["pic"]:g} pt high' if pl['pic'] else 'no picture')
            if 'keep' in way: said.append('no stat line' if not way['keep'] else f'the first {way["keep"]} stat line(s) of each card')
            pl['miss'] = _why(S, first, n) + ' Drawn here: ' + ', '.join(said) + '.'
            return pl
    raise LayoutError(_why(S, first, n) + ' Nothing that is left to give makes room: not drawn.')


def _seen(box, covers, nx=40, ny=40):
    """The share of a box that no cover lies over."""
    seen = 0
    for i in range(nx):
        for j in range(ny):
            x, y = box.x + (i + 0.5) * box.w / nx, box.y + (j + 0.5) * box.h / ny
            seen += not any(o.x <= x <= o.x1 and o.y <= y <= o.y1 for o in covers)
    return seen / (nx * ny)


def _note_plan(S, st, most):
    """The overflow note (P2C-60 (e)): `run.chest.overflow` once, in `small`, on the library's note plate: one line
    for every reward position that had no rank to give, the amount their sum. The plate is as wide as its words at
    their widest fill ask on one line, never wider than `most`. None: every position gave a rank."""
    paid = [it[2] for it in st['items'] if it[1] == 'overflow']
    if not paid: return None
    wd = K('run.chest.overflow', amount=num(sum(paid)))
    ww = w.note_w(S, wd, most=most, icon=False, role='small')
    try: h, narrow = w.note_h(S, wd, ww, icon=False, role='small'), []
    except LayoutError: h, narrow = r05(S.line_h('small', 3) + 2 * S.pad_s), [wd.text]
    return {'wd': wd, 'w': ww, 'h': h, 'room': ww - 2 * S.pad_s, 'narrow': narrow}


def _note(S, nt, b):
    """The overflow note: the library's note part with no mark, its words in `small` Bold (the fifth stamp)."""
    if nt['narrow']: return el(b, 'overflow note', role='read', fill=w.NOTE_INK['face'], stroke=w.NOTE_INK['rim'], stroke_w=1)
    return w.note(S, b, nt['wd'], icon=False, role='small', name='overflow note')


def _asked(S, view, kids):
    """The sliver rule is the library's (stamp 23; the lead's order for P2C-193, ruled Dec 1, 2026, 10:57 PM MT):
    how far w.Scroll raises the foot of a window `view` with these things in it (settle(), .rise; 0: none)."""
    lst = w.Scroll(S, view, name='the window asked'); lst.add(*kids); lst.settle()
    return lst.rise


def _order(S, view, third, ask):
    """The sliver first, then the third (dk/README.md, Lists; the lead's order for P2C-193). (1) The window fixes
    its foot: ask(None, view), the rise with the rows as first laid. (2) P2C-161 (d) and P2C-147 (j) in the room
    that remains: third(h) gives (what was laid, the window). (3) The window is asked once more; where its foot
    rises again the third counts once more in the lower room, two turns at most. (4) Where both still do not hold
    the sliver rule governs: the window goes to the library as it stands and the library raises its foot (the
    window's note begins FOOT ROSE). The answer: (what was laid, the window, how far the foot rose before the
    last count, how far the library raises it in the layout)."""
    r0 = ask(None, view); rose = r0
    got, v = third(view.h - r0)
    for turn in range(3):
        r = ask(got, v)
        if not r: return got, v, rose, 0
        if turn == 2: return got, v, rose, r
        rose += r; got, v = third(v.h - r)
    return got, v, rose, 0


def _say_both(scr, S, pl, what):
    """Step (4) of the order, said in a sentence of its own that begins NOT BOTH, as the other screens say it."""
    if pl.get('sliver'):
        scr.propose(f'NOT BOTH (P2C-193 (ab) (4)), {S.name} at Text size {S.text_scale:g}: after two more counts the sliver rule and the third do not both hold at the foot of the {what}\'s window. '
                    f'The sliver rule governs: the library raises the foot {pl["sliver"]:g} pt more (the window\'s note begins FOOT ROSE) and the row it cuts may show less than a third of its height (P2C-161 (d)).')


def _rest(view, spans):
    """P2C-147 (j) with P2C-161 (d), a list at rest: the thing the window's foot cuts shows a third of its height or
    more, or nothing of it, and there is no bare band under the last whole thing. spans: (y, y1) of the things in
    the content's own space, the list at its rest position (offset 0). This is the last step, after the rows have
    grown (_fill): where a cut thing still shows less than a third, the window's foot stands at the foot of the
    last whole thing. Returns the window."""
    cut = [y for y, y1 in spans if y < view.h - 0.01 and y1 > view.h + 0.01 and view.h - y < (y1 - y) / 3]
    if not cut: return view
    y = min(cut); over = [y1 for _, y1 in spans if y1 <= y + 0.01]
    if not over: return view                        # the first thing itself: the caller says the miss
    return Box(view.x, view.y, view.w, r05(max(over)))


def _fill(view_h, spans, rows, grow, gap):
    """P2C-161 (d), what the rows of a scrolling window do where the thing cut by its foot shows less than a third.
    spans: (y, y1) of every thing at rest, top to bottom; rows: how many of them, from the top, are rows that can
    grow (a note under the last row cannot). grow: how much higher each row may stand at the most (None: no
    limit); gap: the gap between two rows as laid.
    (1) of the ruling, rows up to 6% lower so that the cut row shows a third: the rows of the chest's windows
    stand at their least already (a card's picture at S.art_min, a line as high as its words ask or its
    picture, (3)), so there is nothing to lower and (1) gives nothing here. (2): the rows grow, each by the same
    amount, their height first and then their gaps, to twice the gap at the most, until the last whole row ends
    at the window's foot. Returns (how much each row grows, how much each gap grows), or None where nothing is
    cut under a third or no row is whole. What is left after that is _rest's: the foot moves by it."""
    cut = [y for y, y1 in spans if y < view_h - 0.01 and y1 > view_h + 0.01 and view_h - y < (y1 - y) / 3]
    if not cut: return None
    k = min(rows, len([1 for _, y1 in spans if y1 <= min(cut) + 0.01]))
    if not k: return None
    slack = view_h - spans[k - 1][1]
    if slack <= 0: return None
    dh = math.floor(slack / k * 2) / 2
    if grow is not None: dh = max(0, min(dh, grow))
    rest = slack - k * dh
    dg = min(gap, math.floor(rest / (k - 1) * 2) / 2) if k > 1 else 0
    return (dh, dg) if (dh or dg) else None


def _scrolled(S, items, dark, top_min, low, peak, nt, tail=None, note=None):
    """The cards in a scrolling window between the head and the foot row, which do not move (P2C-21 (e); Text size
    125% and 150% only). The overflow note stands under the last row inside the window's content, so its room is
    not taken from the window (P2C-69 (i)). tail(width): the gap over and the height of a thing that stands under
    the last row inside the window (the overflow note), in a content `width` wide.
    At rest (P2C-147 (j), P2C-161 (d)): where the row the window's foot cuts would show less than a third, every
    row grows by its picture's field (to the painted field at the most), then the rows' gaps grow (to twice the
    gap), until whole rows fill the window; the foot moves by what is left. The sliver rule comes first and is the
    library's (_order): the third is counted in the room the window leaves. note(width, y): the element of the
    thing under the last row, for the window to read its lines."""
    P = S.page; n = len(items); full = 9 if (not peak or n == 1) else 0
    view = Box(P.x, top_min, P.w, low - top_min); lst = w.Scroll(S, view, name='the cards')
    def lay(way=None, **k):
        sp = _try(S, items, 0, 0, 0, peak, dark, full, width=lst.content.w, flow=True, way=way, **k)
        if sp['narrow'] or sp['grid']['short_w']: sp = _try(S, items, 0, 0, 0, peak, dark, full, lap=True, width=lst.content.w, flow=True, way=way, **k)
        return sp, max(c['box'].y1 for c in sp['cards'] if c['row'] == 0)
    def spans(p):
        rs = {}
        for c in p['cards']:
            a = rs.setdefault(c['row'], [c['box'].y, c['box'].y1]); a[0] = min(a[0], c['box'].y); a[1] = max(a[1], c['box'].y1)
        out = [tuple(rs[r]) for r in sorted(rs)]
        if tail: tg, th = tail(lst.content.w); out.append((out[-1][1] + tg, out[-1][1] + tg + th))
        return out, len(rs)
    sp, row1 = lay(); lap = sp['lap']; way = None
    if row1 > view.h and n >= 3 and not S.is_phone:
        # the iPad and the computer: where one row of four or five is higher than the window, three stand above (P2C-21 (b)'s own second way), so that a row stands whole in view
        # where three above are still higher than the window (the heaviest rank cards at 150%), two to a row: when text grows, things stack (PROPOSAL)
        for way_ in ((3, n - 3) if n >= 4 else None, (2,) * (n // 2) + (1,) * (n % 2)):
            if not way_ or list(way_) == list(sp['rows']): continue
            sp2, r2 = lay(way_)
            if r2 <= view.h and not sp2['lap']: sp, row1, lap, way = sp2, r2, False, way_; sp['stacked'] = way_[0] == 2; break
    base, base1 = sp, row1; keep_ = {k_: sp[k_] for k_ in ('stacked',) if k_ in sp}
    def third(h):
        s_, r_ = base, base1
        sn, rows_n = spans(s_); grown = _fill(h, sn, rows_n, s_['best'] - s_['pic'], s_['rg']) if r_ <= h else None
        if grown:                                        # P2C-161 (d) (2): the rows grow till whole rows fill the window
            s_, r_ = lay(way, floor=base['pic'] + grown[0], air=base['rg'] + grown[1]); s_.update(keep_); s_['grown'] = grown
        return (s_, r_), _rest(Box(view.x, view.y, view.w, h), spans(s_)[0])
    def ask(got, v):
        s_ = got[0] if got else base; kids = [_card(S, c, s_) for c in s_['cards']]
        if note: kids.append(note(lst.content.w, max(c['box'].y1 for c in s_['cards']) + S.gap))
        return _asked(S, v, kids)
    view0 = view
    if row1 <= view.h: (sp, row1), view, rose, sliver = _order(S, view, third, ask)
    else: rose = sliver = 0                              # no row is whole in view: the miss below says it
    why = []
    if lap: why.append(f'a card is {sp["W"]:g} pt wide and the longest name of the catalogue needs {sp["grid"]["two"]:g} on two lines in `{sp["grid"]["role"]}`: the names are drawn over the ribbons\' rivets')
    if row1 > view.h: why.append(f'the first row of cards is {row1:g} pt high and the window between the head and the foot row is {view.h:g}: no row is whole in view')
    if sp['narrow'] and not sp['grid']['short_w']: why.append(f'one word of {sp["narrow"][0]!r} is wider than its room on the card')
    sp.update(scroll=view, view0=view0, rose=rose, sliver=sliver, content_w=lst.content.w, miss=(f'chest, {n} cards on {S.name} at Text size {S.text_scale:g}, scrolling: ' + '; '.join(why) + ' (P2C-21).') if why else None)
    return sp


def _summary(S, st, f, top_min, low):
    """The summary's cards (P2C-21 (e), in the order of P2C-60 (d) as P2C-69 (a) to (c) amend it). They stand over
    the opened chest, which is drawn only where it stands whole (_whole). What gives way, in order: the air (the
    room between the rows, the rule's room); the picture's field, to two thirds of its painted share and never
    to S.art_min; the chest, a tenth at a time and then to two thirds of its size; then the chest is not drawn
    and the picture's field takes what the room gives (the lead's word of 9:31 PM MT, Dec 1, 2026, (1): what the
    player won comes first; (2): no card and no note lies over the chest's lid); then the picture's field, down
    to S.art_min; then, at Text size 125% and 150% only, the cards
    scroll between the head and the foot row, which do not move.
    The overflow note (P2C-60 (e)) stands centred S.gap under the last row of cards and over the chest; its room
    is taken before anything gives way; in a scrolling window it stands inside the scroll (P2C-69 (i)). Where no
    position gives a rank it stands alone in the cards' place."""
    items, dark = _cards(st), st.get('dark') or (); top0 = _nv(S, 'chest_cards_top'); n = len(items); P = S.page
    nt = _note_plan(S, st, P.w); take = (nt['h'] + S.gap) if nt else 0
    def done(pl, sc, how, y=None):
        pl['chest'] = sc; pl['how'] = how; pl['note'] = None; pl['nt'] = nt
        if nt:
            y = (max(c['box'].y1 for c in pl['cards']) + S.gap) if y is None else y
            pl['note'] = Box(r05(P.cx - nt['w'] / 2), r05(y), nt['w'], nt['h'])
            if nt['narrow'] and not pl.get('miss'):
                pl['miss'] = f'chest, the overflow note on {S.name} at Text size {S.text_scale:g}: {nt["narrow"][0]!r} does not hold its lines in {nt["room"]:g} pt (P2C-60 (e)).'
        return pl
    if not items:
        # no position gives a rank: the note alone in the cards' place, centred between the head and the chest
        pl = _none(); b, sc = low, 0
        for s_ in CHEST_STEPS:
            cb = _whole(S, f, s_)
            if cb is not None and cb.y - S.pad_min - top_min >= nt['h']: b, sc = cb.y - S.pad_min, s_; break
        if b - top_min < nt['h']: pl['miss'] = f'chest, the overflow note on {S.name} at Text size {S.text_scale:g}: it needs {nt["h"]:g} pt and the room between the head and the foot row is {b - top_min:g} (P2C-60 (e)).'
        return done(pl, sc, 'note', top_min + max(0, (b - top_min - nt['h']) / 2))
    # with a note the whole last row and the note end over the chest's limit; with none, only the cards that stand over the chest
    # the cards rise as far as the head lets them till they stand clear of the chest: the air is given before the lid
    def T(lim, cb, share):
        k = dict(share=None if share == 1 else share, whole=share == 1)
        if not nt: return _try(S, items, top0, top_min, low, False, dark, 9, chest=(cb.x, cb.x1, lim, cb.y - S.pad_min), **k)
        p_ = _try(S, items, top0, top_min, low - take, False, dark, 9, chest=(P.x, P.x1, lim - take, cb.y - S.pad_min - take), **k)
        p_['note_y1'] = max(c['box'].y1 for c in p_['cards']) + take; return p_
    pl = _stand(S, f, T, least=False)
    if pl: return done(pl, pl['chest'], pl['how'])
    pl = _try(S, items, top0, top_min, low - take, False, dark, 9)      # the chest is not drawn; the picture takes what the room gives
    if _ok(pl): return done(pl, 0, 'none')
    if n >= 4 and not S.is_phone and len(pl['rows']) == 1 and S.text_scale > 1:
        p2 = _try(S, items, top0, top_min, low - take, False, dark, 9, way=(3, n - 3))      # three above, before the cards scroll
        if _ok(p2): return done(p2, 0, 'none')
    if S.text_scale > 1 and (pl['short'] or pl['grid']['stack']):
        sp = _scrolled(S, items, dark, top_min, low, False, nt, tail=(lambda cw: (S.gap, _note_plan(S, st, cw)['h'])) if nt else None,      # the note is a thing of the list too
                       note=(lambda cw, y: (lambda q: _note(S, q, Box(r05((cw - q['w']) / 2), r05(y), q['w'], q['h'])))(_note_plan(S, st, cw))) if nt else None)
        if nt:
            nt = _note_plan(S, st, sp['content_w'])     # inside the scroll: under the last row, in the content's own space
            done(sp, 0, 'scroll', max(c['box'].y1 for c in sp['cards']) + S.gap)
            sp['note'] = Box(r05((sp['content_w'] - nt['w']) / 2), sp['note'].y, nt['w'], nt['h']); sp['note_in'] = True
            return sp
        return done(sp, 0, 'scroll')
    pl = _fallback(S, items, top0, top_min, low - take, False, dark, pl, 9)
    return done(pl, 0, 'miss')


def _why(S, pl, n):
    why = []
    if pl['short']: why.append(f'in {"one row" if len(pl["rows"]) == 1 else f"{len(pl["rows"])} rows"} the cards need {pl["need"]:g} pt of height and the room between the head '
                               f'and the foot row is {pl["room"]:g} ({pl["short"]:g} short) after the rows\' gaps, the rule, the chest and the picture ({S.art_min:g}) gave way')
    if pl['grid']['short_w']: why.append(f'a card is {pl["W"]:g} pt wide and the longest name of the catalogue needs {pl["grid"]["two"]:g} on two lines in `{pl["grid"]["role"]}`')
    elif pl['narrow']: why.append(f'one word of {pl["narrow"][0]!r} is wider than its room on the card')
    return f'chest, {n} cards on {S.name} at Text size {S.text_scale:g}: ' + '; '.join(why) + ' (RULINGS-3 T1, `chest 10`, P2C-21).'


def _turn_clear(S, it, line, role, nl, dark, name_w, line_w, air):
    """P2C-161 (g): the most a card may be turned, in degrees, before the seen boxes of its name and of its first foot
    line cross as the compose tool reads them (compose.words_cross: a turned text by the upright box around it). Both
    stand centred on the card's own axis, `air` pt apart (the half of S.pad_s under the name in its ribbon and the room
    over the line); turned by t their boxes each grow by their width times sin t, half of it toward the other, so
    they are clear while (the two widths' mean) times tan t is no more than the air. A name or a line that may take
    two lines, and every line at a Text size over 100%, is taken at its room's width, also where its words stand on
    one line: the tool lays such a line as a block as wide as its room (STATED: compose.py, text_html, `wrap = lines > 1
    or (self.ts > 1 and self.grows(el))`) and reads the turned block's seen box down, the ink sideways (MEASURED from
    the measures files of round 1, Dec 1, 2026, 150%, iPad and computer: boxes 258.5 and 285 pt wide for words 228
    and 140.7 pt wide; at 100% the box is as wide as the words). Else the words drawn are read."""
    L = _name_L(it[0], role, dark, nl)
    wide = lambda X, room: room if ((X.lines or 1) > 1 or S.text_scale > 1) else min(room, max(w.width_of(S, X.w, X.role, st) for st in X._sts()))
    return math.degrees(math.atan(air / ((wide(L, name_w) + wide(line, line_w)) / 2)))


def _try(S, items, top0, top_min, bottom, peak, dark, keep, floor=None, lap=False, width=None, flow=False, way=None, chest=None, whole=False, big=True, seal=True, share=None, air=None):
    """One laying of the cards. flow=True: in a scrolling list's own space, from (0, 0), width wide, with all that
    gives way given (the rows' gaps and the rule at S.pad_min, the picture's field at S.art_min).
    chest=(x0, x1, y, clear): the cards of the lowest row that stand over the chest (between x0 and x1) end at y
    or above, the others at `bottom`; the cards rise from their painted top as far as the head lets them till
    those cards end at `clear` (the air is given before the chest's lid). whole=True: the picture's field and the
    arc do not give way.
    A peak of two cards or more lays the painted small card (P2C-69 (d)): the picture, the name's band, one line
    for the rank change with half of S.pad_s over and under it; no rule, no stat line.
    big=False: a peak of one takes the summary's `name`, not `name_l`. seal=False: a peak's card carries no seal.
    air (flow only): the gap between two rows, where the rows of a scrolling list grow to fill their window (P2C-161 (d));
    with it `floor` is the picture's field asked."""
    n = len(items); P = S.page; big = big and peak and n == 1; inn = w.card_in(S, 'dark')
    painted = _nv(S, {1: 'chest_peak_w', 3: 'chest_peak_w3', 5: 'chest_peak_w5'}.get(n, 'chest_card_w') if peak else 'chest_card_w')
    g = _grid(S, n, painted, big, width, peak, way); W, nl, role = g['W'], g['nl'], g['role']; small = g['small']
    if g['base'] and not lap:
        # P2C-60 (c), P2C-69 (d), N10: the card is cut for the base names on one line; where a name of this set (a
        # transformation's) does not hold one line, every card of the set keeps two lines' room
        l1, r1 = (0, 0) if g['bare'] else w.plate_ends(RIBBON, _ribbon_h(S, role, 1), 'iron'); n1 = W - l1 - r1 - S.pad_s
        if any(not _name_L(it[0], role).word_fits(S, n1) or _name_L(it[0], role).need(S, n1) > 1 for it in items): nl = 2
    own = False
    if n == 1 and nl > 1:
        # the lead's ruling of 2:57 AM MT, Dec 2, 2026, on round 3's read, 4 (a PROPOSAL of Project Planner; own words, P2C-71's mark): a lone
        # card takes the lines of its own name; N10 binds cards that stand side by side. Seen on the upright phone at 150% (`chest_peak_one`):
        # the ribbon stood two lines high with `Greatsword` on one. The longest name of the catalogue still takes its two lines (--longest)
        l1, r1 = (0, 0) if (lap or g['bare']) else w.plate_ends(RIBBON, _ribbon_h(S, role, 1), 'iron'); n1 = W - l1 - r1 - S.pad_s
        if _name_L(items[0][0], role).word_fits(S, n1) and _name_L(items[0][0], role).need(S, n1) <= 1: nl = 1; own = True
    rib = _ribbon_h(S, role, nl); fw = W - 2 * inn - S.pad_s
    feet = [_foot_lines(S, it, 0 if small else keep, fw, it[0] in dark) for it in items]; hs = [[L.h(S, fw) for L in Ls] for Ls in feet]
    rows, i = [], 0
    for k in g['rows']: rows.append(list(range(i, i + k))); i += k
    R = len(rows); foot = [max(sum(hs[i]) for i in row) + r05(S.pad_s / 2) for row in rows]
    sh, slap = _nv(S, 'chest_peak_seal'); rise = (sh - slap) if (peak and seal) else 0
    # the arc of a peak that stands in one row (`chest 5`): the outer cards lower and turned
    arc = [(0, 0)] * n
    if peak and R == 1 and not S.is_upright:
        if n == 3: d, t = _nv(S, 'chest_peak3'); arc = [(d, -t), (0, 0), (d, t)]
        elif n == 5 and _nv(S, 'chest_peak5'):
            (d1, t1), (d2, t2) = _nv(S, 'chest_peak5'); arc = [(d2, -t2), (d1, -t1), (0, 0), (d1, t1), (d2, t2)]
    deep = max(d for d, _ in arc)
    fixed = sum(2 * inn + rib + f for f in foot) + R * rise
    best = (_peak_pic(S, n) if small else S.chest_card_pic) if (floor or floor is None) else 0
    floor = best if whole else S.art_min if floor is None else floor
    if share: floor = max(floor, math.ceil(best * share * 2) / 2)      # P2C-89 (b): the picture's field down to that share of its painted share first
    div0 = r05(S.pad_s / 2) if small else S.divider_h; div_min = div0 if small else S.pad_min
    pic, div, rg, drop = best, div0, g['row_gap'], 1.0
    base = lambda: fixed + R * (pic + div) + (R - 1) * rg
    # where each card of the lowest row must end: over the chest at its limit, beside it at the foot row's
    last = rows[-1]; kl = len(last); cx = (width / 2) if flow else P.cx; lims, wants = {}, {}
    for j, i in enumerate(last):
        lim = want = bottom
        if chest and not flow:
            ch0 = 2 * inn + best + rib + div0 + foot[-1]; reach = ch0 * math.sin(math.radians(abs(arc[i][1]))) / 2
            x0 = cx - (kl * W + (kl - 1) * g['gap']) / 2 + j * (W + g['gap'])
            if x0 - reach < chest[1] and chest[0] < x0 + W + reach: lim = min(lim, chest[2]); want = min(lim, chest[3])
        lims[i] = lim; wants[i] = want
    over = lambda: 0 if flow else max(top_min + base() + drop * arc[i][0] - lims[i] for i in last)
    if flow: rg, div, pic = (S.pad_min if air is None else air), div_min, min(best, floor)
    if over() > 0: rg = S.pad_min
    if over() > 0 and deep and not whole:                # the arc flattens before a picture gives way
        drop = max(0.0, min([1.0] + [math.floor((lims[i] - top_min - base()) / arc[i][0] * 100) / 100 for i in last if arc[i][0]]))
    if over() > 0: div = max(div_min, math.floor((div - over() / R) * 2) / 2)
    if over() > 0: pic = max(floor, math.floor((pic - over() / R) * 2) / 2)
    short = max(0, over()); need = base() + drop * deep; room = need if flow else min(lims.values()) - top_min
    y = 0 if flow else top_min if short else max(top_min, min(top0, min(wants[i] - drop * arc[i][0] for i in last) - base()))
    cards = []; eased = eased_box = 1.0
    for r, row in enumerate(rows):
        k = len(row); ch = 2 * inn + pic + rib + div + foot[r]; gp = g['gap']; ts = 1.0
        if drop > 0 and k > 1 and arc[row[0]][1]:
            # a turned outer card's corners reach past its own box: the gap closes till they stand in the design box, then
            # the turn eases (every card of the row by the same share)
            t0 = abs(arc[row[0]][1]); lim = width if flow else 2 * min(P.cx - S.box.x, S.box.x1 - P.cx)      # the design box, not the page: only the frame's corners pass the margin
            reach = lambda deg: (W * math.cos(math.radians(deg)) + ch * math.sin(math.radians(deg)) - W) / 2
            if k * W + (k - 1) * gp + 2 * reach(t0) > lim: gp = max(S.pad_min, math.floor((lim - k * W - 2 * reach(t0)) / (k - 1) * 2) / 2)
            while ts > 0 and k * W + (k - 1) * gp + 2 * reach(t0 * ts) > lim + 0.01: ts = max(0.0, round(ts - 0.05, 2))
            # P2C-161 (g): the tool reads a turned line of words by its seen box (the upright box around the turned line), so a
            # card's name and its first foot line, which turn together and never touch on the card, cross as boxes where the
            # card is turned by more than the air between them over their mean width allows. The turn eases to the largest
            # half degree at which every pair of the row is clear (every card of the row by the same share).
            eased_box = min(eased_box, ts)
            nw_ = W - (0 if (lap or g['bare']) else sum(w.plate_ends(RIBBON, rib, 'iron'))) - S.pad_s
            clear = {i: _turn_clear(S, items[i], feet[i][0], role, nl, items[i][0] in dark, nw_, fw, S.pad_s / 2 + div) for i in row if arc[i][1] and feet[i]}
            for i, c in clear.items():
                if abs(arc[i][1]) * ts > c: ts = min(ts, math.floor(c * 2) / 2 / abs(arc[i][1]))
            while ts > 0 and any(r05(abs(arc[i][1]) * ts * 2) / 2 > c for i, c in clear.items()): ts = max(0.0, ts - 0.01)      # the turn is written to a quarter degree: none rounds past its own limit
            eased = min(eased, ts)
        x0 = cx - (k * W + (k - 1) * gp) / 2
        for j, i in enumerate(row):
            d, t = arc[i]
            cards.append({'box': Box(r05(x0 + j * (W + gp)), r05(y + rise + drop * d), W, r05(ch)), 'it': items[i], 'lines': feet[i], 'hs': hs[i],
                          'turn': r05(t * ts * 2) / 2 if drop > 0 else 0, 'row': r, 'dark': items[i][0] in dark})
        y += rise + ch + rg
    narrow = [L.w.text for Ls in feet for L in Ls if not L.word_fits(S, fw)]
    l, r_ = (0, 0) if (lap or g['bare']) else w.plate_ends(RIBBON, rib, 'iron'); nw = W - l - r_ - S.pad_s
    narrow += [N(it[0]).text for it in items if not _name_L(it[0], role).word_fits(S, nw) or _name_L(it[0], role).need(S, nw) > nl]
    return {'cards': cards, 'grid': g, 'W': W, 'nl': nl, 'rib': rib, 'pic': pic, 'div': div, 'role': role, 'peak': peak, 'short': r05(short), 'room': room,
            'need': need, 'rows': g['rows'], 'best': best, 'narrow': narrow, 'drop': drop, 'rg': rg, 'keep': keep, 'miss': None, 'lap': lap, 'chest': 1.0, 'bare': g['bare'], 'eased': eased, 'eased_box': eased_box,
            'small': small, 'scroll': None, 'note': None, 'seal': bool(peak and seal), 'big': big, 'own': own}


def _pic(S, tb, it, title):
    """A reward's picture in its dark field (a card's top, a line's leading edge)."""
    rim = tiles.wide_rim(S, tb.h); pb = tb.inset(r05(rim + S.pad_s / 2))
    return el(tb, f'{title} picture tile', fill=tiles.WIDE_GROUND, stroke=tiles.WIDE_RIM, stroke_w=rim, cut=tiles.corner(S),
              note='STAND-IN: well.art. The picture\'s field is drawn by code in the colours of the redrawn well.art, as the library\'s wide tile is, until well.art is painted as a nine-slice (redraw order 1.13 landed as one fixed shape; K)',
              children=[picture(pb, art.path(it[0]), name=f'{title} art', fit='contain')])


def _card(S, c, pl):
    """One card (`chest 1`): the stock dark frame; the picture in a dark tile on top; the name on an iron ribbon with a
    rivet each end, as wide as the card; the diamond rule; the foot's lines centred, near-black Bold on parchment
    (N4; an evolved or fused weapon's card stays dark, its name gold). A peak carries the red wax seal on its top edge."""
    b, it, dark = c['box'], c['it'], c['dark']; inn = w.card_in(S, 'dark'); title = N(it[0]).text; on = 'dark' if dark else 'parchment'
    tb = Box(b.x + inn, b.y + inn, b.w - 2 * inn, pl['pic']); rb = Box(b.x, tb.y1, b.w, pl['rib'])
    fb = Box(tb.x, rb.y1, tb.w, b.y1 - inn - rb.y1)
    kids = [] if not pl['pic'] else [_pic(S, tb, it, title)]
    if not dark: kids.append(part(fb, 'floor.parchment', name=f'{title} foot'))
    if not pl['small']: kids.append(part(Box(fb.x, fb.y, fb.w, pl['div']), 'divider', name=f'{title} rule',
                                          note='STAND-IN: divider. The card\'s rule is the kit\'s first divider, whose status in the kit is `fault`, until the redrawn divider lands (redraw order 2.11)'))
    y = fb.y + pl['div']; lw = fb.w - S.pad_s
    for i, (L, h) in enumerate(zip(c['lines'], c['hs'])):
        # P2C-69 (h): a line that keeps two lines' room for its longest value stands at the top of that room at the lines'
        # own pitch; the next line follows the words drawn, and the slack lies at the card's foot
        now = min(L.n(S, lw), max(1, w.lines_of(S, L.w, 'small', lw, L.style)))
        kids.append(L.make(S, Box(fb.x + r05(S.pad_s / 2), r05(y), lw, h), on=on, align='center', valign='top', name=f'{title} line {i + 1}')); y += S.line_h('small', now, L.pitch or 1.2)
    if pl['bare']:
        kids.append(el(rb, f'{title} ribbon', fill=f'linear-gradient(180deg, {BARE["top"]}, {BARE["foot"]})', stroke=BARE['edge'], stroke_w=1,
                       children=[el(Box(rb.x + 1, rb.y + 1, rb.w - 2, 1), f'{title} ribbon line', fill=BARE['line'])],
                       note='STAND-IN: section.strip. The name\'s ribbon of a view of five is drawn by code with no rivets and plain cut ends (P2C-35 (a)); the kit\'s section.strip has rivets and its iron take is not redrawn'))
    else: kids.append(part(rb, RIBBON, state='iron', name=f'{title} ribbon'))
    l, r = (0, 0) if (pl['lap'] or pl['bare']) else w.plate_ends(RIBBON, rb.h, 'iron'); air = S.pad_s / 2
    nb = Box(rb.x + l + air, rb.y, rb.w - l - r - 2 * air, rb.h).centre(h=S.line_h(pl['role'], pl['nl']))
    kids.append(_name_L(it[0], pl['role'], dark, pl['nl']).make(S, nb, align='center', name=f'{title} name'))
    if pl['peak'] and pl.get('seal', True):
        sh, lap = _nv(S, 'chest_peak_seal'); sw = w.seal_w(sh)
        kids.append(w.seal(S, Box(r05(b.cx - sw / 2), b.y - (sh - lap), sw, sh), name=f'{title} seal'))      # the kit's seal with its wax star (seal.star.wax, redraw order 1.6)
    e = el(b, f'{title} card', part=FRAME, role='read', children=kids)
    if c['turn']: e['rotate'] = c['turn']
    return e


# ------------------------------------------------------------------ the list of five on a phone (P2C-35, P2C-38)
def _pill_w(S):
    """The pale pill of the rank change: one width for every line, the widest rank change there is."""
    key = ('pill', S.name, S.text_scale)
    if key not in _NEED:
        _NEED[key] = math.ceil(max(w.parchment_strip_w(S, K('run.chest.rank_change', **{'from': a, 'to': b})) for a in range(1, 6) for b in range(a, 6)) * 2) / 2
    return _NEED[key]


def _line_plan(S, it, tw, dark):
    """One line's words in a room tw wide: the name with the rank change on the pale pill at the line's end, under
    it the stat tags in `small`, side by side where they hold, an upright hairline between two. Where a word of the
    name is wider than its room beside the pill (a larger Text size) the pill stands under the name."""
    words_ = _foot_words(it, 9); pw = _pill_w(S); ph = w.parchment_strip_h(S, words_[0], pw)
    nw = tw - pw - S.pad_s; nm = _name_L(it[0], 'name', dark); under = not nm.word_fits(S, nw)
    if under: nw = tw
    nl = nm.need(S, nw); nm = _name_L(it[0], 'name', dark, nl); nh = nm.h(S, nw)
    h1 = (nh + S.pad_s / 2 + ph) if under else max(nh, ph)
    tags = [w.L(wd, 'small', pitch=shapes.LIST_PITCH) for wd in words_[1:]]; ws = [math.ceil(L.width(S)) + 1 for L in tags]
    rows, y, i = [], h1, 0
    while i < len(tags):
        row, x = [], 0
        while i < len(tags) and (not row or x + ws[i] <= tw):
            ww = min(ws[i], tw); row.append((tags[i], x, ww)); x += ww + S.pad + 1; i += 1
        hh = max(L.h(S, ww) for L, _, ww in row); rows.append((y, hh, row)); y += hh
    narrow = [L.w.text for L in tags if not L.word_fits(S, tw)] + ([nm.w.text] if not nm.word_fits(S, nw) else [])
    return {'it': it, 'dark': dark, 'nm': nm, 'nw': nw, 'nh': nh, 'under': under, 'pw': pw, 'ph': ph, 'h1': h1, 'rows': rows, 'th': y,
            'h': r05(max(S.art_min, y) + 0.249), 'pill': words_[0], 'narrow': narrow}


def _worst_five(S, tw, n=5):
    """The height of the five (n) tallest lines the catalogue's rank cards make in a room tw wide (P2C-38 (g): exact
    rules D5 lets one item take several positions, so the five tallest are near a chest the rules can pay)."""
    key = ('worst', S.name, S.text_scale, tw, n)
    if key not in _NEED:
        hs = []
        for iid in strings.names.of('item'):
            for r in range(2, w.RANKS + 1):
                try: hs.append(_line_plan(S, (iid, r - 1, r), tw, False)['h'])
                except Exception: pass
        _NEED[key] = sum(sorted(hs, reverse=True)[:n])
    return _NEED[key]


def _list_plan(S, items, dark, box, scroll_ok, nt=None, at_top=False):
    """The view of five on a phone (P2C-38): one panel on the dark card frame, as wide as its room; in it one line
    for each reward position, a hairline between two with half of S.pad_s over and under it. The picture is
    S.art_min square on every line. The panel is as high as its lines ask and stands centred in its room. What
    gives way: the air at the hairlines, to a quarter of S.pad_s a side. Where it may scroll (Text size 125% and
    150%; the first chest's lesson over the panel) and the lines of the chest in hand do not hold the room: the
    panel is as high as its room and the lines scroll in it (PART2-CORRECTIONS-1 section C keeps its form for a
    chest that scrolls). Where the chest in hand holds its room, nothing scrolls and the panel hugs its lines as at
    100% (the lead's ruling of 2:57 AM MT, Dec 2, 2026, 3); pl['worst'] still says what the five tallest lines of the
    catalogue ask.
    nt: the overflow note (P2C-60 (e)): it stands S.gap under the panel, centred on it, and its room is taken
    first; where no position gives a rank it stands alone in the panel's place.
    at_top: the panel stands at the top of its room, not centred (the first chest's lesson in the rail; the lead's
    word of 9:31 PM MT, Dec 1, 2026, (4))."""
    inn = w.card_in(S, 'dark'); p = S.art_min; n = len(items); whole = box
    if nt: box = Box(box.x, box.y, box.w, box.h - nt['h'] - (S.gap if n else 0))
    if not n:
        pl = dict(_none(), list=True, lines=[], panel=None, gave=[], need=0, room=box.h, nt=nt, chest=0)
        pl['note'] = Box(r05(whole.cx - nt['w'] / 2), r05(whole.y + max(0, (whole.h - nt['h']) / 2)), nt['w'], nt['h'])
        if nt['narrow'] or nt['h'] > whole.h: pl['miss'] = f'chest, the overflow note on {S.name} at Text size {S.text_scale:g}: it does not hold its room, {whole.w:g} by {whole.h:g} pt (P2C-60 (e)).'
        return pl
    def lay(width, air):
        tw = width - p - S.gap; ls = [_line_plan(S, it, tw, it[0] in dark) for it in items]
        return ls, sum(l['h'] for l in ls) + (n - 1) * (2 * air + 1)
    air = r05(S.pad_s / 2); ls, hh = lay(box.w - 2 * inn, air); gave = []
    if hh + 2 * inn > box.h: air = r05(S.pad_s / 4); ls, hh = lay(box.w - 2 * inn, air); gave.append('the hairlines\' air')
    pl = {'list': True, 'lines': ls, 'air': air, 'inn': inn, 'pic': p, 'need': hh + 2 * inn, 'room': box.h, 'gave': gave, 'scroll': None, 'miss': None,
          'chest': 0, 'short': r05(max(0, hh + 2 * inn - box.h)), 'narrow': [x for l in ls for x in l['narrow']]}
    why = []; worst = 2 * inn + _worst_five(S, box.w - 2 * inn - p - S.gap, n) + (n - 1) * (2 * r05(S.pad_s / 4) + 1); pl['worst'] = worst
    # the lead's ruling of 2:57 AM MT, Dec 2, 2026, on round 3's read, 3 (a PROPOSAL of Project Planner): where nothing scrolls the panel hugs its
    # lines, on both phones, as at 100%; PART2-CORRECTIONS-1 C keeps its form for a chest that scrolls. Seen at 125% (`chest_war_chest`): the
    # panel stood as high as its room with about 53.5 and 43 pt of it bare under the last line, and nothing scrolled
    if scroll_ok and worst > box.h and pl['short']:
        air = pl['air'] = r05(S.pad_s / 2); pl['gave'] = []
        view = box.inset(inn); lst = w.Scroll(S, view, name='the rewards'); ls, hh = lay(lst.content.w, air)
        def spans_(a):
            out, y_ = [], 0
            for l in ls: out.append((y_, y_ + l['h'])); y_ += l['h'] + 2 * a + 1
            return out
        # a word cut by the window's foot (seen in the picture, 150% on the sideways phone: the last line showed 0.94 of
        # itself and its `g` lost its foot): where the lines miss the window by no more than the hairlines' air can
        # give, the air gives, as it does in a list that does not scroll, and every line stands whole. PROPOSAL.
        if hh > view.h and n > 1:
            a_, low_ = air, r05(S.pad_s / 4)
            while a_ - 0.5 >= low_ and sum(l['h'] for l in ls) + (n - 1) * (2 * a_ + 1) > view.h: a_ -= 0.5
            if sum(l['h'] for l in ls) + (n - 1) * (2 * a_ + 1) <= view.h:
                air = pl['air'] = a_; hh = sum(l['h'] for l in ls) + (n - 1) * (2 * air + 1); pl['gave'] = ['the hairlines\' air']
        h0 = [l['h'] for l in ls]; a0 = air
        def third(h):
            for l, b0 in zip(ls, h0): l['h'] = b0
            a = a0; grown = _fill(h, spans_(a), n, None, 2 * a + 1)      # P2C-161 (d) (2): a line has no painted height, so the lines take what the window leaves
            if grown:
                for l in ls: l['h'] += grown[0]
                a = a + grown[1] / 2
            return (a, grown), _rest(Box(view.x, view.y, view.w, h), spans_(a))      # P2C-147 (j): the panel's foot moves with its window's by what is left
        def ask(got, v):
            return _asked(S, v, _list_kids(S, dict(pl, lines=ls, air=got[0] if got else a0, scroll=v, content_w=lst.content.w)))
        if ls[0]['h'] <= view.h:                        # the sliver first, then the third (_order); the sliver rule is the library's
            (air, grown), v2, pl['rose'], pl['sliver'] = _order(S, view, third, ask); pl['air'] = air
            if grown: pl['grown'] = grown
            hh = sum(l['h'] for l in ls) + (n - 1) * (2 * air + 1)
            if v2.h != view.h: view = v2; pl['rest'] = True
            box = Box(box.x, box.y, box.w, view.h - pl['sliver'] + 2 * inn)      # the panel's foot stands with its window's, the library's rise too
        pl.update(lines=ls, scroll=view, panel=box, content_h=hh, content_w=lst.content.w, narrow=[x for l in ls for x in l['narrow']])
        if ls[0]['h'] > view.h: why.append(f'the first line is {ls[0]["h"]:g} pt high and the window in the panel is {view.h:g}: no line is whole in view')
    else:
        ph = min(pl['need'], box.h); gh_ = ph + ((S.gap + nt['h']) if nt else 0)          # the panel and its note are centred as one group
        pl['panel'] = Box(box.x, whole.y if at_top else r05(whole.y + (whole.h - gh_) / 2), box.w, ph)
        if pl['short']: why.append(f'the {n} lines need {pl["need"]:g} pt of height and their room is {box.h:g} ({pl["short"]:g} short) after the hairlines\' air gave way')
    if pl['narrow']: why.append(f'one word of {pl["narrow"][0]!r} is wider than its room on the line')
    pl['nt'] = nt; pl['note'] = None
    if nt:
        pl['note'] = Box(r05(whole.cx - nt['w'] / 2), r05(pl['panel'].y1 + S.gap), nt['w'], nt['h'])
        if nt['narrow']: why.append(f'the overflow note {nt["narrow"][0]!r} does not hold its lines in {nt["room"]:g} pt')
    if why: pl['miss'] = f'chest, the list of five on {S.name} at Text size {S.text_scale:g}: ' + '; '.join(why) + ' (P2C-38).'
    return pl


def _list_kids(S, pl):
    """The list's lines and their hairlines, in the content's own space where the list scrolls."""
    inn, p, air = pl['inn'], pl['pic'], pl['air']; scroll = pl['scroll'] is not None
    x0, y, width = (0, 0, pl['content_w']) if scroll else (pl['panel'].x + inn, pl['panel'].y + inn, pl['panel'].w - 2 * inn)
    kids = []
    for i, l in enumerate(pl['lines']):
        it = l['it']; title = N(it[0]).text; tag = f'{title}, line {i + 1}'
        if i: kids.append(w.rule(S, Box(x0, r05(y), width, 2 * air + 1), name=f'hairline {i}')); y += 2 * air + 1
        lb = Box(x0, r05(y), width, l['h']); tx = lb.x + p + S.gap; tw = lb.w - p - S.gap; ty = r05(lb.y + (lb.h - l['th']) / 2)
        ks = [_pic(S, Box(lb.x, r05(lb.y + (lb.h - p) / 2), p, p), it, tag)]
        ks.append(l['nm'].make(S, Box(tx, r05(ty + (0 if l['under'] else (l['h1'] - l['nh']) / 2)), l['nw'], l['nh']), align='left', name=f'{tag} name'))
        py = (ty + l['nh'] + S.pad_s / 2) if l['under'] else ty + (l['h1'] - l['ph']) / 2
        ks.append(w.parchment_strip(S, Box(tx if l['under'] else tx + tw - l['pw'], r05(py), l['pw'], l['ph']), l['pill'], name=f'{tag} rank'))
        for ry, rh, row in l['rows']:
            for j, (L, x, ww) in enumerate(row):
                if j: ks.append(w.rule(S, Box(tx + x - r05(S.pad / 2) - 1, r05(ty + ry + rh / 4), 1, r05(rh / 2)), across=False, name=f'{tag} tag line'))
                ks.append(L.make(S, Box(tx + x, r05(ty + ry), ww, rh), align='left', name=f'{tag} {L.w.label()}'))
        kids.append(el(lb, tag, role='read', children=ks)); y += l['h']
    return kids


def _list(S, pl):
    """The list's elements: the panel, and in it (or in its scrolling window) the lines and their hairlines. Where
    the list scrolls the panel's height is read from the window as the library settled it (settle(), .window)."""
    if not pl['lines']: return []
    inn = pl['inn']; scroll = pl['scroll'] is not None; kids = _list_kids(S, pl); pb = pl['panel']
    if scroll:
        lst = w.Scroll(S, pl['scroll'], name='the rewards'); lst.add(*kids); win = lst.settle()
        pb = Box(pb.x, pb.y, pb.w, win.h + 2 * inn)
    panel = el(pb, 'the rewards', part=FRAME, role='read', children=[] if scroll else kids)      # P2C-38 (a): one frame, the kit's card.frame.dark; the rank change is the kit's strip.parchment
    if pl['miss']: panel.miss = pl['miss']
    if not scroll: return [panel]
    return [panel, lst]


def _list_chest(S, pl, room, lay, boxes):
    """The opened chest under a summary's list (the lead's word of 10:50 PM MT, Dec 1, 2026, (4), a PROPOSAL of
    Project Planner: the chest is drawn wherever its box stands clear by P2C-89 (b)'s own test, the row form too).
    Where the list holds its room whole (no scroll, no miss), each size of the chest is tried in turn, as under a
    peak's list of one: the list is laid in its room's top down to S.pad_min over the chest; the first size at
    which every line stands whole and the hairlines' air gives nothing more than without the chest is taken (the
    cards and their words go first). boxes(sc): the chest's box at that size where nothing of the foot
    row or the rail lies over it, else None. lay(box): the list's plan in that room. The answer: the plan."""
    if not pl['lines'] or pl['scroll'] or pl['miss']: return pl
    for sc in CHEST_STEPS:
        cb = boxes(sc)
        if cb is None or cb.y - S.pad_min - room.y <= 0: continue
        cand = lay(Box(room.x, room.y, room.w, cb.y - S.pad_min - room.y))
        if not cand['miss'] and not cand['short'] and not cand['scroll'] and cand['gave'] == pl['gave']: cand['chest'] = sc; return cand
    return pl


def _collect_ask(S, st):
    """The width the rail's Collect asks, so that its word is one size in every state of the screen on this shape.
    P2C-123 (b): a summary that is the rail at Text size 100% (the list of five, and a list of fewer that P2C-89 forces) takes the
    plate its word asks at the ladder's first step (191 pt; 30 pt words), at every Text size (P2C-109 (a)).
    P2C-122 (c): a summary that stands in the foot row at 100% and takes the rail at 125% and 150% keeps the size its word has
    at 100% (30 alone; 25.5 beside Redraw, where the pair's room gives no more)."""
    word = K('run.chest.collect'); S1 = shapes.at100(S)
    if _five(S1, st): return w.button_w(S, word, 'main', i=0)
    if S.text_scale == 1: return 0
    f1 = _frame(S1, st); acts = f1['acts']
    if len(acts) == 1: i = w.button_step(S1, f1['row'].w, word, 'main')
    else: i = w.buttons_step(S1, [(f1['row'].w, acts)]).i
    if i is None: return 0
    s100 = w.button_sizes(S1, 'main', w.row_h(S1, acts) if len(acts) == 2 else None)[i]
    here = w.button_sizes(S, 'main')
    j = max([k for k, z in enumerate(here) if z >= s100 - 0.25] or [0])
    return w.button_w(S, word, 'main', i=j)


def _frame_rail(S, st):
    """The sideways phone's view of five (P2C-35 (c), P2C-38): the sideways Level up's rail form. Nothing of the
    HUD is drawn. The rail at the right: TREASURE at its top, the gold block under it, Collect lowest at its foot,
    Redraw over Collect, a spent Redraw's reason over Redraw. The list at the left, in the safe box's height; the
    first chest's lesson over it at Text size 100%, in the rail over Collect at 125% and 150%."""
    B = S.box; f = {'rail': True, 'covers': []}; rd = st.get('redraw'); owned = rd is not None; why = rd[1] if owned else None
    war = st.get('war'); gh = w.gold_block_h(S, war is not None); title = K('run.chest.title')
    tw = max(w.gold_block_w(S, st['gold'], war), w.button_w(S, K('run.chest.collect'), 'main'),
             w.button_w(S, K('run.chest.redraw', n=rd[0] if owned else 1), 'tool', icon=RD_ICON))
    # P2C-122 (c), P2C-123 (b): the rail is as wide as Collect's word asks (see _collect_ask); the list and the first chest's
    # lesson take what is left
    tw = max(tw, _collect_ask(S, st))
    f['rail_w'] = tw; rx = B.x1 - tw; fl = B.y1 - S.dock_pad
    hk = dict(form='bare', small=True, rule=False, seal='fit'); hd = w.head_h(S, tw, title, **hk)
    f['head'] = (Box(rx, B.y + r05(S.pad_s / 2), tw, hd.h), hk)
    f['gold'] = Box(rx, f['head'][0].y1 + S.pad_s, tw, gh)
    f['collect'] = Box(rx, fl - S.main_h, tw, S.main_h); low = f['collect'].y
    if owned:
        f['redraw'] = Box(rx, low - S.gap - S.tool_h, tw, S.tool_h); low = f['redraw'].y
        f['rn'] = max(w.L(K(k), 'small').need(S, tw) for k in REASONS.values()); rh = S.line_h('small', f['rn'])
        f['reason'] = Box(rx, low - r05(S.gap / 2) - rh, tw, rh); low = f['reason'].y       # kept whenever Redraw is owned: nothing moves when the charge is spent
    room = Box(B.x, B.y, B.w - tw - S.pad, B.h)
    if st.get('lesson') and S.text_scale > 1:
        # the lead's word of 9:31 PM MT, Dec 1, 2026, (4): at Text size 125% and 150% the lesson stands in the rail, directly over
        # Collect (over Redraw and its reason where Redraw is owned) and under the gold block, its words broken to the rail's
        # width; the list takes the top of its room. Where the rail does not hold it there, it stands over the list as at 100%.
        try:
            lw = w.notice_w(S, K(st['lesson']), most=tw); lh = w.notice_h(S, K(st['lesson']), lw)
            if f['gold'].y1 + S.pad_min <= low - S.gap - lh:
                f['lesson'] = Box(r05(rx + (tw - lw) / 2), low - S.gap - lh, lw, lh); f['lesson_in_rail'] = True; low = f['lesson'].y
        except LayoutError: pass
    f['rail_short'] = max(0, f['gold'].y1 + S.pad_min - low)
    if st.get('lesson') and 'lesson' not in f:
        lw = w.notice_w(S, K(st['lesson']), most=room.w); lh = w.notice_h(S, K(st['lesson']), lw)
        f['lesson'] = Box(room.x, room.y, lw, lh); room = Box(room.x, room.y + lh + S.gap, room.w, room.h - lh - S.gap)
    f['plan'] = _list_plan(S, _cards(st), st.get('dark') or (), room, S.text_scale > 1 or bool(st.get('lesson')), _note_plan(S, st, room.w), at_top=bool(f.get('lesson_in_rail')))
    over = [f['head'][0], f['gold'], f['collect']] + [f[k] for k in ('redraw', 'reason', 'lesson') if k in f]
    def boxes(sc):
        cb = _chest_box(S, 'open', sc)
        return None if any(_laps(o, cb) for o in over) else cb
    f['plan'] = _list_chest(S, f['plan'], room, lambda b_: _list_plan(S, _cards(st), st.get('dark') or (), b_, False, _note_plan(S, st, room.w), at_top=bool(f.get('lesson_in_rail'))), boxes)
    if f['rail_short']:
        f['plan']['miss'] = (f['plan']['miss'] or f'chest, the list of five on {S.name} at Text size {S.text_scale:g}:') + \
            f' the rail is {f["rail_short"]:g} pt short for its head, the gold block and the buttons (P2C-35 (c)).'
    return f


# ------------------------------------------------------------------ the chest (`chest 10`, `chest 11`, P2-58)
def _foot(S):
    """The chest's foot line: its painted line, and never under the design box (P2C-161 (a), (b): the chest is a
    picture that is read, not ground, so it lies whole inside the box). The sideways phone's painted line, y 375
    BY EYE off m6, is 6 pt under the box's foot (369): there the chest stands on the box's foot."""
    return min(_nv(S, 'chest_foot'), S.box.y1)


def _chest_box(S, which, scale=1.0, foot=None):
    """The chest's one place on the shape: its painted width (or the share of it a peak or a summary leaves it), its
    foot at its painted line, centred. foot: the upright phone's summary, where it stands S.pad_min over the gold
    block (P2C-89 (c))."""
    cw = r05(_nv(S, 'chest_w') * scale); px = art.info(CHESTS[which])['size']; ch = r05(cw * px[1] / px[0])
    return Box(r05(S.page.cx - cw / 2), (_foot(S) if foot is None else foot) - ch, cw, ch)


def _foot_at(S, f, sc):
    """The chest's foot line on this frame at that share of its painted width. The sideways phone's summary (the
    lead's word of 10:22 PM MT, Dec 1, 2026, (3), a PROPOSAL of Project Planner): the foot is lifted to where the
    foot row covers a quarter of the chest's height (BASE), at each size tried, so that the chest stands behind
    Collect as painted, its lid and its lock clear; never under its painted line. Else the frame's one line."""
    if f.get('redraw_row') and not S.is_upright:                      # a row with Redraw lies over nothing of the chest (_whole): it stands on the row's top
        return min(_foot(S) if f.get('chest_foot') is None else f['chest_foot'], f['covers'][0].y)
    if f.get('chest_rise') is None: return f.get('chest_foot')
    return min(_foot(S), f['chest_rise'] + math.floor(_chest_box(S, 'open', sc).h * BASE * 2) / 2)


def _chest(S, which, scale=1.0, foot=None):
    cb = _chest_box(S, which, scale, foot)
    return picture(cb, art.path(CHESTS[which]), name=f'chest, {which}', fit='contain',
                   note=f'STAND-IN: {CHESTS[which]}, a cut of the Round 5 painting (P2-58), until the kit has a front-view chest')


def _pair_steps(S, rd, width):
    """The cure and the step of the ladder Redraw's and Collect's words stand at in a pair `width` wide (the lead's word of 5:10 AM MT, Dec 2,
    2026): w.buttons_step, whose .i is the step the words of the whole group are drawn at. Asked with the charge as it is and with it
    spent, so a pair has one width through both."""
    out = []
    for n in sorted({rd[0], 0}):
        st = w.buttons_step(S, [(width, [(K('run.chest.redraw', n=n), 'tool', {'icon': RD_ICON}), (K('run.chest.collect'), 'main', {})])])
        out.append((str(st), st.i))
    return out


# ------------------------------------------------------------------ the foot row, the gold block, the cards' room
def _frame(S, st):
    """Every box of the screen. Reveal and peaks: Skip at the lower left. Summary: Redraw and Collect as a pair of
    one height (P2-6), Redraw left; the reason line of a spent Redraw: on the upright phone over Redraw in the gold
    block's row (the lead's word of 10:22 PM MT, Dec 1, 2026, (2)); on the sideways phone, the iPad and the computer
    in the foot row at the pair's left (his word of 10:50 PM MT, (2)); under the pair where that place does not
    hold it or a first chest's lesson is drawn (R22). The gold block: upright phone,
    above the foot row at the right on every moment (`chest 7`); wide shapes, at the row's right end."""
    five = _five(S, st)
    if five and _side(S):
        f = _frame_rail(S, st); f['forced'] = _forced(S, st); return f
    P = S.page; f = {'covers': [], 'forced': five and _forced(S, st)}; beat = st['beat']; summary = beat == 'summary'
    rd = st.get('redraw') if summary else None; owned = rd is not None; why = rd[1] if owned else None
    war = st.get('war') if beat in ('peak', 'summary') else None
    gh = w.gold_block_h(S, war is not None); gw = w.gold_block_w(S, st['gold'], war)
    fl = P.y1 - S.dock_pad                                     # the foot line the buttons stand on
    # the reason's room under Redraw: one line, or what the longer reason needs. Kept whenever Redraw is owned, so
    # nothing moves when the charge is spent. Sideways phone: the reason stands in the foot row at Redraw's left,
    # where Skip stood, and takes no height (PROPOSAL: under Redraw the cards of four stat lines miss by 2.5 pt)
    keep = owned and not _side(S)
    over = None
    if owned and S.is_upright:
        # the lead's word of 10:22 PM MT, Dec 1, 2026, (2), a PROPOSAL of Project Planner: on the upright phone the reason of a spent
        # Redraw stands over Redraw, in the gold block's row, from the pair's left edge to S.gap before the gold block, its lines
        # centred on the block's height. Nothing stands under the foot row and nothing moves when the charge is spent: the room is
        # the gold block's row. Where its lines are higher than the gold block (a larger Text size) it keeps its place under the pair
        ow = P.x1 - gw - S.gap - P.x; ls = [w.L(K(k), 'small') for k in REASONS.values()]
        if all(l.word_fits(S, ow) for l in ls):
            on = max(l.need(S, ow) for l in ls)
            if S.line_h('small', on) <= gh: over = (ow, on); keep = False
    if S.is_upright: pair = Box(P.x, P.y, P.w, P.h)
    else:
        rw = w.button_w(S, K('run.chest.redraw', n=rd[0] if owned else 1), 'tool', icon=RD_ICON)
        pw = S.main_max_w + (S.gap + rw if owned else 0)
        if owned and summary:
            # P2C-88: `COLLECT` in capitals asks more. PROPOSAL: the pair is as wide as two equal plates ask with their words at the
            # ladder's first step, where the room between the page's middle and the gold block has it, so that Collect's word
            # stands at one size with Redraw and without it. Where the room does not have it the library's step is taken.
            ask = max(w.button_w(S, K('run.chest.collect'), 'main', False, None, 0, S.main_h),
                      w.button_w(S, K('run.chest.redraw', n=rd[0]), 'tool', False, RD_ICON, 0, S.main_h))
            pw = max(pw, 2 * ask + S.gap)
        # the lead's word of 5:10 AM MT, Dec 2, 2026 (a PROPOSAL of Project Planner; it amends his word of 12:52 AM MT, Open, point 8): the pair
        # of Redraw and Collect stands centred, as wide as the gold block holds it centred beside it (the block is laid for `+9,999` from stamp
        # 24), wherever Redraw's and Collect's words keep the step of the ladder they have at round 2's width (PAIR_WAS: the iPad 454, the
        # sideways phone 345). Why (his): 5 or 6 pt of a plate is not seen, and a pair 5 or 6 pt off the axis of the cards over it is. Where a
        # word would step down, the pair keeps round 2's width and stands off centre, its right edge S.gap before the gold block (12:52 AM MT:
        # it moves left before it shrinks, and shrinks only at the page's left edge), and the layout says so (f['pair_off'])
        right = P.x1 - gw - S.gap; mid = 2 * (right - P.cx); was = PAIR_WAS.get(S.name, 0) if owned and summary else 0
        wide = min(pw, max(mid, was), right - P.x); pw = min(pw, mid, right - P.x)
        if wide > pw and _pair_steps(S, rd, pw) != _pair_steps(S, rd, wide): pw = wide
        pair = Box(r05(min(P.cx - pw / 2, right - pw)), P.y, pw, P.h); f['pair_off'] = r05(P.cx - pw / 2 - pair.x)
    if owned and keep and not S.is_phone and not st.get('lesson'):
        # the lead's word of 10:50 PM MT, Dec 1, 2026, (2), a PROPOSAL of Project Planner: on the iPad and the computer the reason of a
        # spent Redraw takes no height. It stands in the foot row at the pair's left, as on the sideways phone, its lines centred on
        # the row's height. Where a first chest's lesson is drawn the reason stays under the pair (P2C-101 (b): that place is the
        # lesson's); so too where the row's left does not hold its lines in the row's height
        sw_ = pair.x - S.gap - P.x; ls = [w.L(K(k), 'small') for k in REASONS.values()]
        if sw_ > 0 and all(l.word_fits(S, sw_) for l in ls) and S.line_h('small', max(l.need(S, sw_) for l in ls)) <= S.main_h: keep = False
    rn = max(w.L(K(k), 'small').need(S, pair.w) for k in REASONS.values()) if owned else 0
    rh = S.line_h('small', rn) + r05(S.gap / 2) if keep else 0
    base = fl - rh; row_h = S.main_h if summary else S.tool_h
    if summary:
        f['pair'] = Box(pair.x, P.y, pair.w, base - P.y)
        f['acts'] = ([(K('run.chest.redraw', n=rd[0]), 'tool', {'icon': RD_ICON, 'state': 'spent' if why else None})] if owned else []) \
            + [(K('run.chest.collect'), 'main', {'focus': S.shows_focus})]
        row = Box(pair.x, base - row_h, pair.w, row_h)
        if owned and keep: f['reason'] = Box(pair.x, base + r05(S.gap / 2), pair.w, S.line_h('small', rn)); f['rn'] = rn
        elif owned and not over:
            side = Box(P.x, row.y, row.x - S.gap - P.x, row.h); f['rn'] = max(w.L(K(k), 'small').need(S, side.w) for k in REASONS.values())
            f['reason'] = side.centre(h=S.line_h('small', f['rn'])); f['reason_side'] = True
    else:
        f['skip'] = Box(P.x, P.y, P.w, fl - P.y); row = Box(P.x, fl - row_h, chrome.skip_w(S), row_h)
    if S.is_upright and summary:
        gy = row.y - S.gap - gh                              # `chest 7`: above the foot row at the right on every upright summary
    else:
        gy = min(r05(row.cy - gh / 2), fl - gh)
    f['gold'] = Box(P.x, gy, P.w, gh); gb = Box(P.x1 - gw, gy, gw, gh)
    if over: f['rn'] = over[1]; f['reason'] = Box(P.x, gy, over[0], gh).centre(h=S.line_h('small', over[1])); f['reason_over'] = True
    if S.is_upright and summary: f['chest_foot'] = gy - S.pad_min      # P2C-89 (c): the chest stands S.pad_min over the gold block
    if _side(S) and summary: f['chest_rise'] = row.y                   # the lead's word of 10:22 PM MT, (3): the foot row covers a quarter of the chest (_foot_at)
    f['covers'] = [row, gb]; top = min(row.y, gy); f['redraw_row'] = bool(ROW_CLEAR and owned and summary)
    if st.get('lesson'):
        # the lesson's room: directly above Skip on the reveal, directly above Collect on the summary; clear of the gold block
        # (the library's notice plate, P2-5: as wide as its words on one line where the room has it)
        most = P.w if (summary or S.is_upright) else _chest_box(S, 'open').x - S.gap - P.x
        lw = w.notice_w(S, K(st['lesson']), most=most); lh = w.notice_h(S, K(st['lesson']), lw)
        lx = None
        if summary and not S.is_upright and not owned:
            # the sideways phone: in the foot row left of the pair, where Skip stood: it costs the cards no height
            # (the lessons writer's PROPOSAL of 1:42 AM MT, taken). Where the pair leaves no room for it: above Collect.
            # The iPad and the computer (P2C-101 (b)): the same place, at Collect's left as painted, where the row's left holds the
            # plate's words S.gap clear of the button (a plate higher than the row stands on the foot line); the room over Collect is then the chest's again
            try:
                sw = w.notice_w(S, K(st['lesson']), most=row.x - S.gap - P.x); sh_ = w.notice_h(S, K(st['lesson']), sw)
                lw, lh = sw, sh_; lx = row.x - S.gap - lw; ly = r05(row.cy - lh / 2) if lh <= row.h else fl - lh
            except LayoutError: pass
        if lx is not None: pass
        elif five: pass                                      # P2C-35 (d), P2C-38 (h): over the list, under the head (set below)
        elif summary: lx = (P.x1 - lw) if S.is_upright else r05(P.cx - lw / 2); ly = top - S.gap - lh
        else: lx = P.x; ly = row.y - S.gap - lh
        if not five:
            f['lesson'] = Box(lx, ly, lw, lh); top = min(top, ly); f['covers'].append(f['lesson'])
            if not summary and _laps(f['lesson'], _chest_box(S, 'open')):
                # the upright phone's reveal: the lesson's plate over Skip would lie over the chest's lower corner. The chest, and what
                # rises from it, stands S.pad_min over the plate on every beat that names the lesson (PROPOSAL; P2C-35 (d) keeps the plate over Skip)
                f['chest_foot'] = ly - S.pad_min; f['lift'] = _foot(S) - f['chest_foot']
    f['top'] = top; f['row'] = row
    head_y1 = _head(S).b.y1
    if five:
        y0 = head_y1 + S.pad_min
        if st.get('lesson'): f['lesson'] = Box(r05(P.cx - lw / 2), y0, lw, lh); y0 += lh + S.gap
        room = Box(P.x, y0, P.w, top - S.pad_min - y0)
        f['plan'] = _list_plan(S, _cards(st), st.get('dark') or (), room, S.text_scale > 1 or bool(st.get('lesson')), _note_plan(S, st, P.w))
        f['plan'] = _list_chest(S, f['plan'], room, lambda b_: _list_plan(S, _cards(st), st.get('dark') or (), b_, False, _note_plan(S, st, P.w)), lambda sc: _whole(S, f, sc))
        return f
    if beat == 'peak':
        pl = _peak(S, st, f, head_y1 + S.pad_min, top - S.pad_min)
        if _side(S) and S.text_scale > 1 and len(pl['cards']) == 1 and pl['how'] in ('scroll', 'miss'):
            # P2C-69 (i), carried to the peak of one (PROPOSAL): where its card is higher than the window the sideways phone
            # lays the list's one line (P2C-38), as its summary does at these Text sizes; the chest whole under it
            items, dark, y0, lp = _cards(st), st.get('dark') or (), head_y1 + S.pad_min, None
            for sc in CHEST_STEPS:
                cb = _whole(S, f, sc)
                if cb is None: continue
                cand = _list_plan(S, items, dark, Box(P.x, y0, P.w, cb.y - S.pad_min - y0), False)
                if not cand['miss']: cand['chest'] = sc; lp = cand; break
            pl = lp or _list_plan(S, items, dark, Box(P.x, y0, P.w, top - S.pad_min - y0), True)
            pl['how'] = 'list'
        f['plan'] = pl
    if beat == 'summary': f['plan'] = _summary(S, st, f, head_y1 + S.pad_min, top - S.pad_min)
    return f


def lesson_room(S, state):
    """The room this screen keeps free for the lesson ribbon named by state['lesson'] (a string key): exactly
    w.notice_h(S, K(key), room.w) high and as wide as the notice plate asks (w.notice_w), never wider than the room has. Reveal: directly above Skip. Summary: directly above Collect
    on the upright phone; at Collect's left in the foot row on the sideways phone, the iPad and the computer where the row holds it (P2C-101 (b)), else directly
    above Collect; a phone's view of five: over the list (P2C-35 (d), P2C-38 (h)). The sideways phone's list at Text size 125% and 150%
    (the lead's word of 9:31 PM MT, Dec 1, 2026, (4)): in the rail, directly over Collect and under the gold block, as wide as the rail at the most,
    and the list takes the top of its room."""
    st = _state(state)
    if not st.get('lesson'): raise LayoutError('lesson_room: the state names no lesson key')
    if st.get('device'): S = S.using(device=st['device'])
    return _frame(S, st)['lesson']


BEATS = ('lands', 'open', 'burst', 'lock_in', 'peak', 'summary')

def _state(state):
    st = dict({'beat': 'summary', 'items': THREE, 'gold': 150}, **(state or {}))
    if st['beat'] not in BEATS: raise LayoutError(f'beat must be one of {BEATS}, not {st["beat"]!r}')
    return st


def facts(S, state):
    """What the count says for one state on one shape: the cards' plan (for the writer's report)."""
    st = _state(state)
    if st.get('device'): S = S.using(device=st['device'])
    return _frame(S, st).get('plan')


# ------------------------------------------------------------------ the screen
def _say_list(scr, S, f):
    pl = f['plan']
    if pl.get('note'):
        scr.propose('P2C-38 (a), P2C-60 (e): a chest of five reward positions takes the list on a phone whatever the number that gives a rank; a position that pays overflow '
                    'draws no line, and the overflow note stands S.gap under the panel, the two centred as one group. Why: P2C-38 (a) counts the positions; as four cards with '
                    'the note the sideways phone misses by 26 pt at Text size 100% (MEASURED by a count, 4:15 AM MT, Dec 1, 2026), and the list of four lines with the note always holds where five lines hold.')
    if f.get('forced'):
        scr.propose('PROPOSAL (P2C-89 names no step for it): this summary takes the phone\'s list though it has fewer than five reward positions. Its cards do not '
                    'stand whole at Text size 100% after the air, the chest and the picture\'s field gave way, and at 100% the cards do not scroll. '
                    'Why: the list shows every rank in view and no control moves; the other ways are a scroll at 100% or a cut card.')
    if not pl['lines']: return
    if pl.get('chest') and not pl.get('how'):
        scr.propose(f'The lead\'s word of 10:50 PM MT, Dec 1, 2026, (4), a PROPOSAL of Project Planner: the opened chest is drawn under the list at {pl["chest"]:.0%} of its painted width, at its painted place: '
                    'its box stands clear of the list, the foot row and the rail (P2C-89 (b)\'s test). The list stands in its room\'s top down to S.pad_min over the chest, as under a peak\'s list of one.')
    _say_both(scr, S, pl, 'list')
    scr.propose(f'P2C-38: the view of five is one list in one frame, {pl["panel"].w:g} by {pl["panel"].h:g} pt; its lines ask {pl["need"]:g} of {pl["room"]:g} pt'
                + (f'; gave way: {", ".join(pl["gave"])}' if pl['gave'] else '') + ('; the lines scroll in the panel' if pl['scroll'] else '') + '.'
                + (f' The window\'s foot rose {pl["rose"]:g} pt by the library\'s sliver rule (w.Scroll.settle()) before P2C-161 (d) was counted, in the room that remained.' if pl.get('rose') else ''))
    scr.propose('Two tags side by side stand S.pad apart with an upright hairline between them. Why: with air alone two tags read as one sentence.')
    scr.propose('The rank change\'s pale pill is the library\'s parchment strip (`small`, the one ink), one width on every line, on the kit\'s strip.parchment. '
                'Why: seen and accepted as the pale strip (P2C-48 (d)); the strips take the landed strip.parchment (P2C-131 (b)); the kit\'s pill.pale landed steel '
                'grey and is the element\'s plate (P2C-131 (a) 6).')
    if f.get('rail'):
        scr.propose(f'The rail is {f["rail_w"]:g} pt wide, not 158: as wide as the gold block, which is cut for the longest amount. Why: the block is one '
                    'part with one width on every chest; in 158 it does not hold.')


def _build_rail(S, scr, st, f):
    """The sideways phone's view of five (P2C-35 (c), P2C-38): see _frame_rail."""
    if f['plan'].get('chest'): scr.add(_chest(S, 'open', f['plan']['chest']))        # behind the list and the rail (the lead's word of 10:50 PM MT, (4))
    hb, hk = f['head']; scr.add(w.head(S, hb, K('run.chest.title'), **hk))
    for e in _list(S, f['plan']): scr.add(e)
    if f['plan'].get('note'):                               # P2C-60 (e): under the lines, not in the rail
        nte = _note(S, f['plan']['nt'], f['plan']['note'])
        if not f['plan']['lines'] and f['plan']['miss']: nte.miss = f['plan']['miss']
        scr.add(nte)
    scr.add(_gold(w.gold_block(S, f['gold'], st['gold'], st.get('war'), align='center', valign='center')))
    rd = st.get('redraw')
    if rd is not None:
        if rd[1]: scr.add(w.L(K(REASONS[rd[1]]), 'small', lines=f['rn']).make(S, f['reason'], align='center', name='Redraw reason'))
        scr.add(_spent(w.button(S, f['redraw'], K('run.chest.redraw', n=rd[0]), 'tool', icon=RD_ICON, state='spent' if rd[1] else None)))
    scr.add(w.button(S, f['collect'], K('run.chest.collect'), 'main', focus=S.shows_focus))
    _say_list(scr, S, f)
    if st.get('war') is not None:
        scr.propose('War chest fixture: the five-item chest of land 1, 250 and 300, one number +550. Why: the plan names no fixture for this state.')
    return scr.layout()


def build(S, m):
    st = _state(m.get('state'))
    if st.get('device'): S = S.using(device=st['device'])
    beat = st['beat']; summary = beat == 'summary'; P = S.page
    scr = Screen(S, f'{TITLE}, {m["id"]}', ID, ref=m.get('ref'))
    head = _head(S); hud_state = _hud(S, st, head.plate); rail = _five(S, st) and _side(S)
    if rail: hud_state = dict(hud_state, run_panel='level_up')       # P2C-35 (c): nothing of the HUD is drawn (dk/HUD-STATE.md 11.1)
    f = _frame(S, st); names = [N(it[0]).text for it in st['items']]; n = len(names)
    # a card that lies over the HUD's slot rows: the rows are not drawn while the chest is open (P2-2's rule, carried to every shape)
    over_slots = False
    lies = [c['box'] for c in (f.get('plan') or {}).get('cards') or []] + ([f['plan']['panel']] if (f.get('plan') or {}).get('list') and f['plan'].get('panel') else [])
    if not rail and not st.get('keep_hud') and 'slots' not in hud_state.get('hide', ()) and lies:
        sb = H.rooms(S, hud_state)['slots']
        if any(_laps(b_, sb) for b_ in lies):
            hud_state = dict(hud_state, hide=tuple(hud_state.get('hide', ())) + ('slots',)); over_slots = True
    scr.add(chrome.hud(S, hud_state, dim='play'))        # the field, the dim layer over play, the readouts above it
    if rail: return _build_rail(S, scr, st, f)

    # the chest: one place and size per shape, behind the cards and the foot row
    which = 'closed' if beat == 'lands' else 'open'
    shows = f['plan']['chest'] if beat in ('peak', 'summary') else 1.0     # P2C-69 (a): on a peak and a summary the chest is drawn whole or not at all
    if shows: scr.add(_chest(S, which, shows, _foot_at(S, f, shows) if summary else f.get('chest_foot')))
    lift = f.get('lift', 0)
    scr.add(head)

    if beat == 'burst':
        # the items rise unframed in a fan (`chest 5`, `chest 12`): each at its painted place, the outer ones turned outward
        cb = _chest_box(S, 'open', 1.0, f.get('chest_foot')); side = _nv(S, 'chest_fan_item'); turn = _nv(S, 'chest_fan_turn')
        at = [(x_, y_ - lift) for x_, y_ in _nv(S, 'chest_fan')]
        top = min(y for _, y in at) - side / 2; bw = r05(cb.w * 0.8)
        pb = Box(r05(cb.cx - bw / 2), r05(top), bw, cb.y - r05(top)); ph = w.placeholder(S, pb, 'ART light burst')
        # P2C-170 (b) (2): a small piece marked `bleed` in a layout of blocks goes with its block, and the file says so
        ph['note'] = ('bleed: the library\'s mark on a placeholder. The burst\'s place lies whole inside the design box and goes '
                      'with its block, the chest (P2C-170 (b) (2))')
        # its words under the rising items, where nothing covers them (a turned item's corners counted)
        low = max(y for _, y in at) + side / 2 * (math.cos(math.radians(turn)) + math.sin(math.radians(turn)))
        if ph.get('children') and pb.y1 - low >= S.t.fine * 1.2:
            wb = ph['children'][0]['box']; ph['children'][0]['box'] = [wb[0], r05(low - pb.y), wb[2], r05(pb.y1 - low)]
        scr.add(ph)
        for i, (it, nm) in enumerate(zip(st['items'], names)):
            t = i / max(1, n - 1) * (len(at) - 1); a, b = at[int(math.floor(t))], at[int(math.ceil(t))]; u = t - math.floor(t)
            cx, cy = a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u; deg = (2 * i / max(1, n - 1) - 1) * turn if n > 1 else 0
            e = picture(Box(r05(cx - side / 2), r05(cy - side / 2), side, side), art.path(it[0]), name=f'{nm}, rising', fit='contain')
            if deg: e['rotate'] = deg
            scr.add(e)
    elif beat == 'lock_in':
        # each picture locks into a gold-rimmed tile above the chest (`chest 12`: point 29's tile, selected; K: no cut-corner tile)
        t, g = _nv(S, 'chest_lock_tile'), _nv(S, 'chest_lock_gap')
        if n * t + (n - 1) * g > P.w: g = S.pad_min; t = min(t, math.floor((P.w - (n - 1) * g) / n * 2) / 2)
        x0 = P.cx - (n * t + (n - 1) * g) / 2; fy = _nv(S, 'chest_lock_foot') - lift; rise = _nv(S, 'chest_lock_rise')
        for i, (it, nm) in enumerate(zip(st['items'], names)):
            up = rise if (n % 2 and i == n // 2) else 0
            scr.add(tiles.tile(S, Box(r05(x0 + i * (t + g)), fy - t - up, t, t), art.path(it[0]), selected=True, tapped=False, label=nm))
    elif beat in ('peak', 'summary'):
        pl = f['plan']
        if pl.get('list'):
            for e in _list(S, pl): scr.add(e)
            cards = []
        else:
            cards = [_card(S, c, pl) for c in pl['cards']]
            if pl['miss'] and cards: cards[0].miss = pl['miss']
        if pl.get('list'): pass
        elif pl.get('scroll'):
            lst = w.Scroll(S, pl['scroll'], name='the cards'); lst.add(*cards)
            if pl.get('note_in'): lst.add(_note(S, pl['nt'], pl['note']))      # P2C-69 (i): the overflow note inside the scroll, under the last row
            scr.add(lst)
        else: scr.add(*cards)
        if pl.get('note') and not pl.get('note_in'):    # P2C-60 (e): the overflow, once, under the last row of cards and over the chest
            nte = _note(S, pl['nt'], pl['note'])
            if not cards and pl['miss']: nte.miss = pl['miss']
            scr.add(nte)

    # the one gold number (R23): it counts up through the reveal and stands at the sum from the peak on
    amount = 0 if beat in ('lands', 'open', 'burst') else st.get('gold_now', round(st['gold'] * COUNT_AT)) if beat == 'lock_in' else st['gold']
    scr.add(_gold(w.gold_block(S, f['gold'], amount, st.get('war') if beat in ('peak', 'summary') else None, align='right', valign='center')))

    # the buttons. Reveal and peaks: Skip, in focus (R25). Summary: Collect in focus, Redraw where it is owned (P2-37: both tools are iron, no rivets)
    if not summary:
        scr.add(chrome.skip(S, f['skip']))
    else:
        scr.add(_spent(chrome.dock(S, f['pair'], f['acts'])))
        if f.get('pair_off') and st.get('redraw') is not None:
            scr.propose(f'PAIR OFF CENTRE, {S.name} at Text size {S.text_scale:g}: the pair of Redraw and Collect keeps its width of round 2 and stands {f["pair_off"]:g} pt left of the page\'s centre, '
                        'its right edge S.gap before the gold block. Why: at the width the block holds centred a word of the pair would step down its ladder (the lead\'s word of 5:10 AM MT, Dec 2, 2026, a PROPOSAL of Project Planner).')
        rd = st.get('redraw')
        if rd is not None and rd[1]:                    # rule DR, R22: a spent Redraw carries one reason line under it
            scr.add(w.L(K(REASONS[rd[1]]), 'small', lines=f['rn']).make(S, f['reason'], align='right' if f.get('reason_side') else 'left', name='Redraw reason'))      # under the pair it begins at Redraw's left edge on every shape (round 3's read: centred on the pair it stood under the seam of the two plates on the iPad at 150%)

    # ---- what the plan and the rulings left open
    if S.is_upright:
        if 'hide' in hud_state:
            scr.propose('P2-2, upright phone: the head at its painted place (the seal\'s top at y 103) lies over the boss\'s block at its deepest, '
                        'so the block is not drawn while the chest is open (P2-1\'s rule, as ruled). It lies over kills and both slot rows too: '
                        'they are left out with it, as the Level up leaves them out. Why: a readout half under a plate reads as a fault.')
    if over_slots:
        scr.propose('The cards lie over the HUD\'s slot rows here, so both slot rows are not drawn while the chest is open (P2-2\'s rule on the '
                    'upright phone, carried). Why: a row of slots half under a card reads as a fault; the cards show what the slots gain.')
    if st.get('redraw') is not None:
        scr.propose('Sideways phone: the reason line of a spent Redraw stands in the foot row at Redraw\'s left, where Skip stood, not under it (R22). '
                    'Why: under it the cards of four stat lines miss by 2.5 pt at Text size 100%; beside it costs no height.' if _side(S) else
                    'iPad and computer (the lead\'s word of 10:50 PM MT, Dec 1, 2026, (2), a PROPOSAL of Project Planner): the reason line of a spent Redraw stands in the foot row at the pair\'s left, '
                    'as on the sideways phone, its lines centred on the row\'s height; it takes no height. Then a summary with Redraw stands the chest wherever the same summary without it does.' if f.get('reason_side') else
                    'Upright phone (the lead\'s word of 10:22 PM MT, Dec 1, 2026, (2), a PROPOSAL of Project Planner): the reason line of a spent Redraw stands over Redraw, in the gold block\'s row, '
                    'from the pair\'s left edge to S.gap before the gold block, its lines centred on the block\'s height. Nothing stands under the foot row, and nothing moves when the charge is spent.' if f.get('reason_over') else
                    'The room of Redraw\'s reason line is kept whenever Redraw is owned. Why: Collect and the gold block do not move when the charge is spent.'
                    + (' Upright phone: its lines are higher than the gold block at this Text size, so it keeps its place under the pair (the lead\'s word of 10:22 PM MT, Dec 1, 2026, (2)).' if S.is_upright else ''))
    if beat in ('peak', 'summary') and f['plan'].get('list'):
        _say_list(scr, S, f)
        if beat == 'peak':
            scr.propose('PROPOSAL, P2C-69 (i) carried to the peak of one on the sideways phone at Text size 125% and 150%: where its card, with its name in `name` and no seal, is still higher than the '
                        'window, the peak lays the one line of P2C-38\'s list, as its summary does at these sizes, and the chest stands whole under it. Why: a card that scrolls with no row whole in view is a miss; '
                        'the line carries the rank change and every stat line.')
    elif beat in ('peak', 'summary'):
        pl = f['plan']; n = len(pl['cards']); small_peak = bool(pl.get('small'))
        scr.propose('The name\'s ribbon is as wide as the card and laps its frame, as on UI22-3 m6 (the other three shapes paint it inside the '
                    'frame). Why: it gives the name 24 pt more, which keeps every name on one line on the three wide shapes.')
        HOW = {'clear': 'the cards stand clear of it', 'lid': 'the lowest cards lie over its lid', 'note': 'the note stands clear of it'}
        if pl.get('scroll'):
            _say_both(scr, S, pl, 'cards')
            scr.propose(f'P2C-21 (e), P2C-69 (c) and (i): the cards scroll between the head and the foot row here ({pl["scroll"].h:g} pt of window, {pl["need"]:g} of cards); the picture\'s field is {pl["pic"]:g}.'
                        + (f' P2C-147 (j): at rest the window\'s foot would cut a card under a third of its height, so the foot stands {pl["view0"].h - pl["scroll"].h:g} pt higher, in the gap over that card, and nothing of it shows (PROPOSAL: the middle of the gap).' if pl.get('view0') is not None and pl['view0'].h != pl['scroll'].h else '')
                        + (f' The window\'s foot rose {pl["rose"]:g} pt by the library\'s sliver rule (w.Scroll.settle()) before P2C-161 (d) was counted, in the room that remained.' if pl.get('rose') else '')
                        + (' One card to a row, as wide as the window: a name does not hold two lines in a card two across.' if pl['grid'].get('stack') else '')
                        + (' PROPOSAL: two cards to a row here. In one row, and with three above, the first row is higher than the window; two to a row is the first way a row stands whole in view.' if pl.get('stacked') else ''))
        elif n:
            scr.propose(f'P2C-69 (a), (b) and P2C-89 (b), as the lead\'s word of 9:31 PM MT, Dec 1, 2026, amends them (the chest is never half hidden): the opened chest ' + (f'stands whole at {shows:.0%} of its painted width; {HOW.get(pl["how"], "")}'
                        + ('; the foot row\'s buttons lie over its base, by a quarter of its height at the most' if pl.get('based') else '') if shows else 'is not drawn')
                        + (f'; the picture\'s field is {pl["pic"]:g} of {pl["best"]:g}.' if pl['pic'] < pl['best'] else '; the picture\'s field stands whole.')
                        + (' P2C-89 (c): it stands S.pad_min over the gold block here.' if (shows and f.get('chest_foot') is not None) else '')
                        + (' The lead\'s word of 10:22 PM MT, Dec 1, 2026, (3): on the sideways phone\'s summary its foot is lifted to where the foot row covers a quarter of its height.' if (shows and f.get('chest_rise') is not None) else ''))
            if not shows:
                why = [sc for sc in CHEST_STEPS if _whole(S, f, sc)]
                scr.propose('Why the chest is not drawn: ' + ('at no size from 100% to two thirds does it stand whole here: the gold block' + (' or the lesson' if st.get('lesson') else '')
                            + ' would lie over it, or the foot row\'s buttons over ' + ('it (a row that holds Redraw lies over nothing of the chest: ROW_CLEAR)' if f.get('redraw_row') else 'more than a quarter of its height (P2C-69 (a))') + '.' if not why else
                            ('the cards do not hold clear of its lid at two thirds of its size with the picture\'s field over its least: the chest gives its room to what the player won.' if beat == 'summary' else
                             'the cards do not hold clear of its lid at two thirds of its size, even with the picture\'s field at its least (P2C-89 (b)).')))
        if beat == 'peak' and pl.get('how') == 'plain':
            scr.propose('PROPOSAL: the peak of one, where its card does not hold with the chest gone and the picture at its least: the name steps from `name_l` to the summary\'s `name`'
                        + ('' if pl.get('seal') else ', then the seal on its top edge is not drawn') + '. What is left is the summary\'s own card (P2C-69 (f)). Why: counted over every legal chest of one '
                        '(section C), a weapon of four or five stat lines missed on the sideways phone at Text size 100% by 4 and 19.5 pt.')
        if small_peak:
            scr.propose(f'P2C-69 (d): the peak\'s small card is {pl["W"]:g} wide (the widest name of a base weapon or a relic on one line asks {pl["grid"]["one"]:g}); its picture\'s field is {pl["pic"]:g}, '
                        f'{pl["best"]:g} at the most. PROPOSAL, a reading of "the painted share": the painted peak card\'s width times the share the painted summary card gives its picture '
                        '(chest_card_pic of chest_card_w). Why: the peak cards\' own fields are not measured on UI23. The foot is the rank change with half of S.pad_s over and under it, no rule.')
            scr.propose('PROPOSAL: a peak\'s card that stands beside the chest, not over it (the outer cards of an arc), ends at the foot row, not at the chest. Why: UI23 paints the outer cards hanging beside the chest; '
                        'only a card over the chest can hide it. The arc flattens after the lid\'s third is taken and before a picture gives way.')
        if n and pl['grid'].get('base'):
            if not small_peak: scr.propose(f'P2C-60 (c): the card is {pl["W"]:g} wide: the widest name of a base weapon or a relic on one line asks {pl["grid"]["one"]:g}, a transformation\'s on two lines {pl["grid"]["two"]:g}. '
                        'Where a name of the set takes two lines every card of that set keeps two lines\' room (N10). '
                        + ('P2C-69 (f): the peak of one keeps the summary\'s card, at this width.' if beat == 'peak' else ''))
        if pl.get('own'):
            scr.propose(f'The lead\'s ruling of 2:57 AM MT, Dec 2, 2026, on round 3\'s read, 4, a PROPOSAL of Project Planner (own words, P2C-71\'s mark): a lone card takes the lines of its own name. '
                        f'The longest name of the catalogue asks {pl["grid"]["one"]:g} pt on one line in `{pl["role"]}` and the card is {pl["W"]:g} wide, so it takes two lines; this name holds one line, and its ribbon is one line high. '
                        'N10 binds cards that stand side by side.')
        if n >= 4:
            scr.propose(f'P2C-21 (b) to (d), P2C-35 (a) and (e): {n} cards stand ' + ('in one row' if len(pl['rows']) == 1 else ' over '.join(str(k) for k in pl['rows']))
                        + f', {pl["W"]:g} pt each, the names in `{pl["role"]}` on ' + ('one line' if pl['nl'] == 1 else 'two lines') + f' (the longest asks {pl["grid"]["two"]:g} on two lines). '
                        + ('' if (S.is_upright or _side(S) or (small_peak and S.name != 'ipad')) else 'P2C-60 (b): the iPad\'s peak of five stands three over two as painted (UI23-2 m3) where that holds, else in one row. ' if (beat == 'peak' and n == 5 and S.name == 'ipad')
                           else 'iPad and computer: one row with the names stepped down is tried before three over two. Why: (d) names the smaller word as the way out that costs no picture. ')
                        )
    if beat == 'peak' and not f['plan'].get('list') and any(c['turn'] for c in f['plan']['cards']):
        pl = f['plan']; cs = pl['cards']; gp = r05(cs[1]['box'].x - cs[0]['box'].x1)
        if gp < pl['grid']['gap'] or pl['eased_box'] < 1:
            ways = ([f'the gap between the cards closes to {gp:g} pt (from {pl["grid"]["gap"]:g})'] if gp < pl['grid']['gap'] else []) + (['the turn eases'] if pl['eased_box'] < 1 else [])
            scr.propose('The turned outer cards of the arc stand whole in the design box: ' + ' and '.join(ways) + '. Why: a card bears words, and a '
                        'word may not stand in the cut-off edge of a phone; the card keeps its width and its picture.')
        if pl['eased'] < pl['eased_box']:
            scr.propose(f'The outer cards are turned {abs(cs[0]["turn"]):g} degrees, less than painted, every card of the row by the same share (P2C-161 (g)). Why: the '
                        'compose tool reads a turned line of words by the upright box around it, so a card\'s name and its first foot line, which turn together '
                        'and do not touch on the card, cross as boxes (the MISS `words clear of other words`) where the turn is more than the air between them '
                        'over their mean width allows. The painted turn can return if the tool reads a turned line in its card\'s own frame (a PROPOSAL of the chest writer).')
    if beat == 'burst':
        scr.propose('The fan: the three items at their painted places, the outer two turned 8 degrees outward (an estimate read by eye: the '
                    'painted items stand in their own pose). The beam of light is owed art, marked at its true size.')
    if st.get('war') is not None:
        scr.propose('War chest fixture: the five-item chest of land 1, 250 and 300, one number +550. Why: the plan names no fixture for this state.')
    if any(it[1] == 'overflow' for it in st['items']):
        scr.propose('Overflow fixture: Knight\'s Lance at rank 5 has no rank to give and pays 25 gold: 150 and 25, one number +175. Why: the plan names no fixture for this state.')
        if summary:
            scr.propose('P2C-60 (e): the overflow note stands S.gap under the last row of cards, as wide as its words at their widest fill on one line; where no position gives a rank it '
                        'is centred between the head and the chest. A peak draws no note: its position draws no card and the gold counts it. Why: the ruling names the summary; the peak is a beat that passes.')
    if (st.get('redraw') or (0, 0))[1] == 'none':
        scr.propose('Fixture of the dimmed Redraw (1): the three-item chest. Why: the plan names no fixture for this state.')
    return scr.layout()
