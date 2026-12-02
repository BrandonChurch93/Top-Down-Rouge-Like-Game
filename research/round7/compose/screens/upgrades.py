"""Upgrades, the forge (SCREENS-menus.md lines 19-20, 464, 469, 470, 478, 499; RULINGS-6 M60, rule WL;
RULINGS-G2 G2R-13 Part 1, G2R-13a, Part 2: P2-6, P2-17, P2-20, P2-44, P2-54, SHARED N11, part2/menus_c.md UQ1 to UQ8;
P2C-118, P2C-121, P2C-126, P2C-138, P2C-147 (i), (l), (o), (p), P2C-155).
A view that fills the screen. Phones and iPad: the header, an iron panel over the forge art, one list of ten ranked
rows and three single purchases, and the selected thing's parchment card with the pair REFUND and BUY at its foot.
Computer (P2C-118 (a), (h); P2C-121; P2C-155): no bar; Back and the wallet in the top corners, the title on the
panel's head; the ranks at the left, one line each, with REFUND under them; the card at the right. The count decides
the form (pc_plan): where ten plates of one line hold in the column, all ten stand in view and the three singles
stand in their bank under the card (ten_plan); else the ranks stand at the standard row's height, the singles join
the list under their head and the list scrolls. The panel is as wide as the ten in view ask and keeps its right
edge clear of the widest wallet, up to 40 px left of the centre (pc_panel, P2C-155); where the form would ask more
(a larger Text size), the panel is centred and the list scrolls.
iPad (P2C-118 (b)): the pair stacked, BUY over REFUND, each at its full step.
Run:  nice python3 make.py upgrades --text-scale all --no-render
"""
import math, os, re
from types import SimpleNamespace
from dk import chrome, measure, shapes, strings, widgets as w
from dk.box import Box
from dk.chrome import Screen
from dk.el import K, amount, el, icon_id, nest, num, style_for

ID = 'upgrades'
TITLE = 'Upgrades'
SHEETS = ['UI72-1', 'UI72-2', 'UI72-3', 'UI72-4', 'UI37-1']       # the list's entries, then its earlier sheet

# ------------------------------------------------------------------ the plan's own numbers, named with their source
RANKS = 5                           # STATED BALANCE.md line 97: ten kinds with five ranks each
WALLET_MOST = 999999                # STATED GAME-PLAN-text.md's placeholder table: the widest {amount} is 999,999 (the lint's --longest reads the same)

# Fixtures (SCREENS-menus.md). A wallet is the save's own number; ranks are what the save holds.
WALLET_A = 1997                     # STATED line 464: Save A, every kind at rank 1
WALLET_B = 4825                     # STATED line 457: Save B before the refund (the Refund prompt's parent)
WALLET_B_STORY = 13021              # STATED line 469: Save B after refund, Pickup range to 5 and Chest redraw
WALLET_FIRST = 461                  # STATED line 470: the first defeat banks 461 with no upgrades

KINDS = ['up_damage', 'up_health', 'up_armour', 'up_healing', 'up_attack_speed', 'up_area', 'up_mount_speed',
         'up_pickup', 'up_xp', 'up_gold']                                  # STATED GAME-PLAN-text.md lines 421-430: the order
SINGLES = ['single_revive', 'single_extra_reroll', 'single_chest_redraw']  # STATED the same file, lines 448-450
VALUE_KEY = {'up_armour': 'value_armour', 'up_healing': 'value_healing'}   # the rest read `value_pct`
# Icons, all the kit's own, loaded: the ten stat icons (P2C-138) and the three single purchases' (P2C-175 (c): the
# winged heart, the pair of cards, the chest). No stand-in and no note on any of the thirteen.
ICON = {'up_damage': 'stat.damage', 'up_health': 'stat.health', 'up_armour': 'stat.armour', 'up_healing': 'stat.healing',
        'up_attack_speed': 'stat.attack_speed', 'up_area': 'stat.area', 'up_mount_speed': 'stat.mount_speed',
        'up_pickup': 'stat.pickup', 'up_xp': 'stat.xp', 'up_gold': 'stat.gold',
        'single_revive': 'single.winged_heart', 'single_extra_reroll': 'single.card_pair', 'single_chest_redraw': 'single.chest'}


def _balance():
    """Prices and worths, read from BALANCE.md's own rows by id (never typed here): the Upgrades table (prices of
    rank 1 to 5), the levers table (worth of a rank, single prices, `revive_health`)."""
    text = open(os.path.join(strings.REPO, 'game-plan', 'BALANCE.md'), encoding='utf-8').read().split('\n')
    cells = lambda ln: [c.strip() for c in ln.strip().strip('|').split('|')]
    nums = lambda s: [float(x.replace(',', '')) for x in re.findall(r'\d[\d,]*\.?\d*', s)]
    prices, worth, single, revive = {}, {}, {}, None
    for ln in text:
        if not ln.startswith('|'): continue
        c = cells(ln); ids = re.findall(r'`([a-z_]+)`', c[0])
        if len(ids) == 1 and ids[0] in KINDS and len(c) >= 6 and '/' in c[4]:
            prices[ids[0]] = [int(v) for v in nums(c[4])]
        elif ids == KINDS: worth = dict(zip(KINDS, nums(c[1])))
        elif ids == SINGLES: single = dict(zip(SINGLES, [int(v) for v in nums(c[1])]))
        elif ids[:1] == ['revive_health']: revive = nums(c[1])[0]
    if set(prices) != set(KINDS) or any(len(p) != RANKS for p in prices.values()) or len(worth) != len(KINDS) \
            or len(single) != len(SINGLES) or revive is None:
        raise ValueError('BALANCE.md: the Upgrades rows were not found as this module reads them')
    return prices, worth, single, revive


PRICES, WORTH, SINGLE_PRICE, REVIVE_HEALTH = _balance()


def _ranks(n, **more): return dict({k: n for k in KINDS}, **more)


def moments():
    a = {'wallet': WALLET_A, 'ranks': _ranks(1), 'owned': []}
    first = {'wallet': WALLET_FIRST, 'ranks': _ranks(0), 'owned': []}
    return [
        {'id': 'forge_save_a', 'entry': 'Main menu, Upgrades', 'state': dict(a, selected='up_pickup', scroll='selected'),
         'note': 'Save A: wallet 1,997, every kind at rank 1. Pickup range selected: +10% now, +20% next, 1,600, BUY shown'},
        {'id': 'maxed_and_owned', 'entry': 'Save B after refund, Pickup range bought to rank 5, Chest redraw bought',
         'state': {'wallet': WALLET_B_STORY, 'ranks': _ranks(0, up_pickup=RANKS), 'owned': ['single_chest_redraw'],
                   'selected': 'up_pickup', 'scroll': 'end'},
         'note': 'Pickup range 5 of 5: All ranks bought, +50%, BUY disabled (LR130). Chest redraw shows Owned'},
        {'id': 'short_gold', 'entry': 'Save A, tap MIGHT', 'state': dict(a, selected='up_damage', scroll='top'),
         'note': 'Rank 2 of Damage costs 2,800 and the wallet holds 1,997: BUY is dead and still reads its price; Need 803 more gold. stands over it (SHARED N11, which re-rules M62)'},
        {'id': 'refund_none', 'entry': 'First defeat, Upgrades, nothing bought', 'state': dict(first, selected='up_health', scroll='top'),
         'note': 'Wallet 461, no ranks: REFUND is dead; No upgrades to refund. stands over it'},
        {'id': 'first_defeat_buy', 'entry': 'Defeat (first), Upgrades', 'state': dict(first, selected='up_damage', scroll='top'),
         'note': 'Wallet 461, every kind at rank 0. Rank 1 of Damage costs 280: BUY shown'},
        {'id': 'single_selected', 'entry': 'Save A, tap REVIVE', 'state': dict(a, selected='single_revive', scroll='end'),
         'note': 'Revive selected: its line with 50% health, the note on single purchases, 15,000; 13,003 short'},
        {'id': 'list_scrolled', 'entry': 'Save B after refund, Pickup range bought to rank 5, Chest redraw bought, drag the list up',
         'state': {'wallet': WALLET_B_STORY, 'ranks': _ranks(0, up_pickup=RANKS), 'owned': ['single_chest_redraw'],
                   'selected': 'up_gold', 'scroll': 'end', 'drag': True},
         'note': 'The list at its end: the three single purchases in view under the last ranked rows. Save B (the lead, Dec 1, '
                 '10:02 PM MT), so the end stop shows Owned on Chest redraw'},
        {'id': 'longest_value', 'entry': 'Save A, tap HEALTH REGENERATION', 'state': dict(a, selected='up_healing', scroll='top'),
         'note': 'Health regeneration, rank 2 costs 2,200 and the wallet holds 1,997: BUY is dead, Need 203 more gold. '
                 'The card with its longest figures (`+0.5 a second` by the lint\'s --longest): they hold on every shape'},
        {'id': 'focus_row_buy', 'entry': 'Save A, controller: down to PICKUP RANGE, confirm',
         'state': dict(a, selected='up_pickup', scroll='selected', device='pad', focus='buy'),
         'note': 'A controller: the row that was in focus stays selected and the ring stands on BUY; REFUND is next'},
    ]


# ------------------------------------------------------------------ what a save holds
def single(t): return t in SINGLES


def price(st, t):
    """The next price of a thing, or None when there is nothing left to buy (five ranks, or an owned single)."""
    if single(t): return None if t in st['owned'] else SINGLE_PRICE[t]
    r = st['ranks'][t]
    return None if r >= RANKS else PRICES[t][r]


def refund_total(st):
    """What a refund gives back: every rank's price and every owned single (exact rules I8)."""
    return sum(sum(PRICES[k][:st['ranks'][k]]) for k in KINDS) + sum(SINGLE_PRICE[s] for s in st['owned'])


def value(t, rank):
    """A ranked kind's effect at a rank, in the text file's own form."""
    v = WORTH[t] * rank
    if t in VALUE_KEY: return K(f'menu.upgrades.{VALUE_KEY[t]}', s=f'{v:.1f}')
    return K('menu.upgrades.value_pct', pct=round(v * 100))


def describe(t):
    if t == 'single_revive': return K('menu.upgrades.single_revive_desc', pct=round(REVIVE_HEALTH * 100))
    return K(f'menu.upgrades.{t}_desc')


def line(words, role, tone=None, on='dark', **more):
    """A line of words with its named style given outright, so its width and its line count are measured in the
    face it is drawn in (a toned style is wider than its role's plain one)."""
    return w.L(words, role, style=style_for(role, on, tone), **more)


def ink(words, role, tone=None, **more): return line(words, role, tone, 'parchment', **more)


# ------------------------------------------------------------------ rows
# A ranked row is one line, as painted on all four shapes: the name, the rank in squares, the next price.
# The phones and the iPad carry no icon and no coin; the computer carries the stat's icon at the left and the coin
# before the price (UQ3, P2-44). A stat with every rank bought reads `5/5` where the price was (UQ7, P2-54).
# The computer's name is set at `label`'s size (32 px) in the name's gold face, the other shapes' in `name`
# (P2C-118 (a), P2C-126 (d)).
def coin(S): return 'coin' if S.name == 'computer' else None


def name_role(S):
    """The role a row's name takes its size from: `name`; the computer's rows `label`, 32 px (P2C-118 (a): the
    painted names of `UI72-1` are about 31 px at 1920; the table's 42 was read from cards and tiles, not from this
    list)."""
    return 'label' if S.name == 'computer' else 'name'


def name_of(S, t, lines=2):
    """A row's name, in the role its shape gives it (P2C-118 (a); P2C-121 (c): on the computer the name and the
    price stand at one size, `label`), in the name's own gold face on all four shapes (P2C-126 (d))."""
    if S.name == 'computer':        # P2C-126 (d): the name's gold face at `label`'s size, one voice for the names on every shape
        return w.L(K(f'menu.upgrades.{t}'), 'label', style=style_for('name', 'dark'), lines=lines)
    return w.L(K(f'menu.upgrades.{t}'), name_role(S), lines=lines)


def end_of(S, st, t):
    """What stands at a row's right end: the next price, `Owned` on a bought single, the count on a maxed stat."""
    p = price(st, t)
    if p is not None: return line(amount(p, 'price'), 'number', icon=coin(S))
    return line(K('menu.upgrades.owned') if single(t) else K('menu.upgrades.rank_count', rank=RANKS), 'number')


_ENDW = {}


def end_w(S, things):
    """One column for the right ends of a group of rows, as wide as the widest it can hold in any save: every
    price of every rank, the count, `Owned`. So the pips of ten rows stand on one upright line and nothing moves
    when a rank is bought."""
    k = (S.name, S.text_scale, tuple(things))
    if k not in _ENDW:
        ps = [p for t in things for p in ([SINGLE_PRICE[t]] if single(t) else PRICES[t])]
        ws = [line(amount(p, 'price'), 'number', icon=coin(S)).width(S) for p in set(ps)]
        ws.append(line(K('menu.upgrades.owned') if single(things[0]) else K('menu.upgrades.rank_count', rank=RANKS), 'number').width(S))
        _ENDW[k] = max(ws)
    return _ENDW[k]


# The row pips (P2-44, `upgrades UQ2`): the library's, S.pip_row at a pitch of S.pip_row_pitch (10, 10, 14, 20 at
# 14, 14, 20, 28), live since the library's stamp of 1:33 AM MT, Dec 1.
def row_pips_w(S): return w.pips_w(S, RANKS, row=True)


def row_pips(S, box, filled, name): return w.pips(S, box, filled, RANKS, kind='square', row=True, align='right', name=name)


def icon_slot(S): return S.row_h - S.pad_s          # as the library's rows: a square slot in a row of the least height


def line_row_h(S, name_lines=1):
    """The height of a row that carries its name, its pips and its price on one line: the library's row with no
    line under the name. The computer's, with its name in `label`: the row's floor, or the band and the taller of
    the name's lines and the price's line where that is more (to the half point, as the library's)."""
    if S.name != 'computer': return w.row_plate_h(S, lines=0, name_lines=name_lines)
    return math.ceil(max(S.row_h, 2 * w.row_in(S) + max(S.line_h(name_role(S), name_lines), S.line_h('number'))) * 2 - 0.01) / 2


_RANKP = {}


def rank_plan(S, width):
    """How the ten ranked rows are laid in that width, one way and one height for all ten in any save.
    `line`: the painted row, the name, the pips and the price on one line; it stands where every name's widest
    word holds in the name's room on its two lines. `plate`: the library's row (w.row_plate), the pips over the
    price at the right end, which gives the name the pips' room (T1 (2): the row grows, no word is made smaller).
    Of the two, the one that makes the lower row (more ranks in view); the painted one where they are level."""
    k = (S.name, S.text_scale, width)
    if k in _RANKP: return _RANKP[k]
    icon = S.name == 'computer'; ew = end_w(S, KINDS); pw = row_pips_w(S)
    room = width - 2 * w.row_side(S) - (icon_slot(S) + S.pad_s if icon else 0) - ew - pw - 2 * S.pad
    names = [name_of(S, t) for t in KINDS]; lh = None
    if room > 0 and all(n.word_fits(S, room) and n.need(S, room) <= n.cap(S) for n in names):
        lh = line_row_h(S, max(n.n(S, room) for n in names))
    # the tallest a library row is at any rank (its price's width moves the name's room)
    ph = max(w.row_plate_h(S, width, [plate_spec(S, dict(ranks={t: r for t in KINDS}, owned=[], wallet=0), t) for t in KINDS]) for r in range(RANKS + 1))
    form = 'line' if lh is not None and lh <= ph + 0.01 else 'plate'
    _RANKP[k] = SimpleNamespace(form=form, h=lh if form == 'line' else ph, ew=ew, pw=pw, icon=icon, room=room)
    return _RANKP[k]


def plate_spec(S, st, t, tell=False):
    """What the library's row takes for a thing: the name, the icon on the computer, the pips over the price."""
    return dict(name=name_of(S, t), icon=ICON[t] if S.name == 'computer' else None, right=end_of(S, st, t),
                effect=describe(t) if tell else None, marks=None if single(t) else (st['ranks'][t], RANKS, 'square'))


# The one STAND-IN on a row, written into the layout file where it applies, naming its part (P2C-147 (p)).
# Not a stand-in, so no note in the layout: a row with name, squares and price on one line is laid here on the landed
# `plate.row` with w.pips(row=True), since the library has no one-line row; the picture is the final one.
SEL_NOTE = 'STAND-IN: the selected row is `plate.row` (normal) with its rim and glow drawn by code; the selected take of `plate.row` (kit order 1.12) is not loaded'


def icon_h_in(t, side, share=1.0):
    """The height to draw a thing's icon at in a square slot of that side: `share` of the side, or less where the
    piece is wider than high, so that the piece stands whole in the slot with its own shape (P2C-175 (c): the
    singles' pieces are 48 px wide and 34 to 45 high; three of the ten stat icons are wider than high too)."""
    pw, ph = w.part_size(icon_id(ICON[t]), h=1000)
    return half_down(min(side * share, side * ph / pw))


def noted(e, sel, *notes):
    """The row with its STAND-IN notes joined in the one `note` the layout file carries."""
    ns = [n for n in notes if n] + ([SEL_NOTE] if sel else [])
    if ns: e['note'] = ' | '.join(([e['note']] if e.get('note') else []) + ns)
    return e


def one_label(e):
    """A library row with its price under its name is one label at a window's top. The library lays the squares and
    the price in a group of their own under the name, so its label rule reads a name and a price as two labels and
    the top of a brought place may stand between them: the price then shows with no name over it (seen by count on
    the computer at 150%). The lead, Dec 2, 5:17 AM MT, a PROPOSAL of Project Planner: "at a brought top a row
    shows its name or nothing of its words; a price, a rank or a control never stands there without the name of
    its row." Here the group's pieces are laid on the plate itself, at the same places, so the price is a text
    under the name on one parent and the library's own place() keeps them together (w.label_bands(), (b)).
    Nothing drawn moves: each piece keeps its place on the plate."""
    kids = []
    for c in e.get('children', []):
        if str(c.get('name', '')).endswith(' state') and c.get('children') and set(c) <= {'name', 'box', 'children'}:
            for d in c['children']:
                d['box'] = [d['box'][0] + c['box'][0], d['box'][1] + c['box'][1], d['box'][2], d['box'][3]]; kids.append(d)
        else: kids.append(c)
    e['children'] = kids
    return e


def rank_row(S, st, box, t, ring, plan):
    sel = t == st['selected']; title = K(f'menu.upgrades.{t}').text
    if plan.form == 'plate':
        return noted(one_label(w.row_plate(S, box, state='selected' if sel else None, focus=ring and sel, **plate_spec(S, st, t))), sel)
    inner = box.inset(w.row_side(S), w.row_in(S)); kids = []
    if plan.icon:
        a, inner = inner.cut_left(icon_slot(S), S.pad_s); a = a.centre(icon_slot(S), icon_slot(S))
        kids.append(el(a, f'{title} icon', icon=icon_id(ICON[t]), icon_h=icon_h_in(t, a.h, 0.7)))
    eb, inner = inner.cut_right(plan.ew, S.pad); pb, nb = inner.cut_right(plan.pw, S.pad)
    kids += [name_of(S, t).make(S, nb, align='left', name=f'{title} name'),
             row_pips(S, pb, st['ranks'][t], f'{title} rank squares'),
             end_of(S, st, t).make(S, eb, align='right', name=f'{title} price' if price(st, t) is not None else f'{title} count')]
    return noted(el(box, f'row {title}', role='row', part='plate.row', state='selected' if sel else None, focus=ring and sel, children=kids), sel)


def single_plan(S, width, tell=True):
    """The three single purchases on the phones and the iPad: the name and the price (or `Owned`) on the first
    line, what it does under them in `small` across the row, as painted. One height for the three. Where a name's
    word does not hold beside the price, the library's row. The computer: the library's row with the icon.
    tell=False: the row does not say what the thing does (the computer's list: the card says it, see build_computer)."""
    ew = end_w(S, SINGLES); iw = width - 2 * w.row_side(S); room = iw - ew - S.pad
    names = [name_of(S, t) for t in SINGLES]; descs = [line(describe(t), 'small', lines=3) for t in SINGLES]
    if S.name == 'computer' or room <= 0 or not all(n.word_fits(S, room) and n.need(S, room) <= n.cap(S) for n in names) \
            or not all(d.word_fits(S, iw) and d.need(S, iw) <= d.cap(S) for d in descs):
        owned = dict(ranks={t: 0 for t in KINDS}, owned=list(SINGLES), wallet=0)
        h = max(w.row_plate_h(S, width, [plate_spec(S, s, t, tell=tell) for t in SINGLES]) for s in (owned, dict(owned, owned=[])))
        return SimpleNamespace(form='plate', h=h, ew=ew, tell=tell)
    nh = max([n.h(S, room) for n in names] + [S.line_h('number')]); dh = max(d.h(S, iw) for d in descs)
    h = math.ceil(max(S.row_h, 2 * w.row_in(S) + nh + dh) * 2) / 2
    return SimpleNamespace(form='lines', h=h, ew=ew, nh=nh, dh=dh, room=room, tell=True)


def single_row(S, st, box, t, ring, plan):
    sel = t == st['selected']; title = K(f'menu.upgrades.{t}').text
    if plan.form == 'plate':
        return noted(one_label(w.row_plate(S, box, state='selected' if sel else None, focus=ring and sel, **plate_spec(S, st, t, tell=plan.tell))), sel)
    inner = box.inset(w.row_side(S), w.row_in(S)).centre(h=plan.nh + plan.dh)
    top = inner.top(plan.nh)
    kids = [name_of(S, t).make(S, top.left(plan.room), align='left', name=f'{title} name'),
            end_of(S, st, t).make(S, top.right(plan.ew), align='right', name=f'{title} price' if price(st, t) is not None else f'{title} state'),
            line(describe(t), 'small', lines=3).make(S, inner.bottom(plan.dh), align='left', name=f'{title} effect')]
    return noted(el(box, f'row {title}', role='row', part='plate.row', state='selected' if sel else None, focus=ring and sel, children=kids), sel)


class Plain:
    """Rows laid straight on the panel, where all of them are in view: no bar, so they run to the box's edges."""
    def __init__(self, box): self.b = self.content = box; self.origin = (box.x, box.y); self.els = []

    def add(self, e): self.els.append(e); return e


def singles_head(S, width):
    """The head `SINGLE PURCHASES` inside the list's flow, as (height, maker): the library's `rules` form. Where
    the words do not hold on its one line (the computer at 150%), the same words in the same role on two lines,
    with no rules."""
    title = K('menu.upgrades.singles_heading'); ln = w.L(title, 'section', lines=2)
    if ln.width(S) + 2 <= width:
        return w.strip_h(S), lambda b: list(w.section_head(S, b, title, form='rules'))
    # the library marks its own head `whole` at a window's edge (stamp 24); this one is laid here, so it is marked
    # here: whole or not at all at a foot and at a brought place (the lead, Dec 2, 2:57 and 5:00 AM MT, for P2C-194)
    return ln.h(S, width), lambda b: [w.at_edge(ln.make(S, b, align='center', name=f'head {title.text}'), 'whole')]


def lay_list(S, st, lst, ring, kinds=True, singles=True, tell=True, lift=0, lift_s=0, top=0):
    """The rows, in the list's own space: the ranked kinds, then the head `SINGLE PURCHASES` (the `rules` form: a
    head inside the list's flow) and the three singles. Returns the selected row's box, to scroll to, the height
    of it all, and the box of each thing laid. lift: how much higher each ranked row stands than its plan, so that
    whole rows fill a window that scrolls (window_fit; P2C-161 (d)). lift_s: the same for each single purchase, so
    that the window's top cuts no letters where the list stands at its end (rows_in; P2C-186 (b)). top: how far
    under the content's top the first row starts (the points a window's top has taken from the gap over it)."""
    cw = lst.content.w; y = top; sel = None; laid = []; ox, oy = getattr(lst, 'origin', (0, 0))
    if kinds:
        plan = rank_plan(S, cw)
        for t in KINDS:
            b = Box(ox, oy + y, cw, plan.h + lift); lst.add(rank_row(S, st, b, t, ring, plan)); laid.append(b); y += plan.h + lift + S.gap
            if t == st['selected']: sel = b
    if singles:
        if kinds:
            y += S.pad - S.gap
            hh, make = singles_head(S, cw); b = Box(ox, oy + y, cw, hh); laid.append(b)
            lst.add(make(b)); y += hh + S.gap
        plan = single_plan(S, cw, tell)
        for t in SINGLES:
            b = Box(ox, oy + y, cw, plan.h + lift_s); lst.add(single_row(S, st, b, t, ring, plan)); laid.append(b); y += plan.h + lift_s + S.gap
            if t == st['selected']: sel = b
    return sel, y - S.gap, laid


def list_h(S, st, width, **which):
    """The height the rows need at that width with no bar."""
    return lay_list(S, st, Plain(Box(0, 0, width, 1)), False, **which)[1]


def _letters(e, oy=0):
    """From the top of a thing's first words to the foot of its last, in its list's space, or None where it has no words."""
    b = e['box']; y = oy + b[1]; out = [(y, y + b[3])] if ('text' in e or 'text_key' in e) else []
    out += [x for x in (_letters(k, y) for k in e.get('children', [])) if x]
    return (min(a for a, _ in out), max(z for _, z in out)) if out else None


def top_cut(kids, y):
    """P2C-186 (b), a window's top at y of the list's space: the cut falls in a plate's padding or between two
    things, never through letters, and a head shows whole or not at all. 0 where it falls so; else how far down
    the cut has to go to fall under the words it runs through."""
    for e in kids:
        b = e['box']
        if not b[1] < y < b[1] + b[3]: continue
        x = _letters(e)
        if x and x[0] + 0.01 < y < x[1] - 0.01: return x[1] - y
    return 0


def stand(S, st, lst, sel):
    """Where the list stands. Where it stood: at its end (scroll 'end'), else at its top ('top'; 'selected': the
    screen opens at its top and the row is chosen there). The end stop is read from the window's settled height
    (lst.settle()). A list that was dragged (drag=True; `list_scrolled`) keeps its stop. Else the list is brought to
    the chosen row by the library (lst.place(); the lead's rule for a place brought to a row, Dec 1, 10:22 PM MT,
    amended 10:31 and 10:37 PM MT, for P2C-193, a PROPOSAL of Project Planner): the shortest move to a place at
    which the row is whole in view with the window's own room about it (7 pt, ring and glow alike) and the window's
    top runs through no letters. The foot falls where it falls there."""
    win = lst.window if getattr(lst, '_settled', False) else lst.settle()
    lst.offset = max(0, lst.height() - win.h) if st['scroll'] == 'end' else 0
    if sel is not None and not st.get('drag'): lst.place(sel)
    return lst


END_TRIES = 12
TOP_GIVES = 6               # P2C-186 (b), P2C-183 (b): the few points a window's edge may take from the gap beside it
THIRD_SAID = ('NOT BOTH: the third of P2C-147 (j) does not hold here: after two turns the window\'s foot still rises for a sliver of a line and the row it '
              'cuts shows under a third; the sliver rule governs (the lead, Dec 1, 10:57 PM MT, for P2C-193)')


def end_fit(S, st, box, ring, name, lead, **which):
    """The list in its window, its foot settled by the library (lst.settle(): the sliver rule is w.Scroll's), with
    P2C-186 (b) kept at the list's end: there the window's top cuts no letters and shows the head `SINGLE PURCHASES`
    whole or not at all. Where the cut as it falls runs through words: (1) where TOP_GIVES or less would show the
    words whole, the window's top takes them from the gap over it (the rows stay where they stand at rest); (2) else
    the single purchases' rows grow in height (P2C-161 (d) (2): the rows grow, their height first), each by the
    same, to the half point, until the cut falls in a plate's padding or between two things. The end stop is read
    from the window's settled height. Returns (the list, the chosen row's box, what the top took)."""
    # the list keeps the focus ring's reach free inside its window (ring=True). At the left that room is taken from
    # the panel's edge room, so the rows keep the column's left edge; at the top the window starts on the column's
    # top line and the rows start the reach under it
    r = w.ring_reach(S); grow = 0; up = 0
    for _ in range(END_TRIES):
        lst = w.Scroll(S, Box(box.x - r, box.y - lead - up, box.w + r, box.h + lead + up), ring=True, name=name)
        sel, _, laid = lay_list(S, st, lst, ring, lift_s=grow, top=up, **which)
        win = lst.settle()                                  # from here the rows stand in the window's space, r under where they were laid
        y = max(0, lst.height() - win.h); d = top_cut(lst.kids, y)
        if d < 0.01 or not which.get('singles', True): break
        i = next(k for k, b in enumerate(laid) if b.y + r < y < b.y1 + r); first = len(laid) - len(SINGLES)
        over = y - _letters(next(e for e in lst.kids if e['box'][1] < y < e['box'][1] + e['box'][3] and _letters(e)))[0]
        if not grow and not up and half_up(over) <= min(TOP_GIVES, S.panel_in / 2): up = half_up(over); continue
        grow += max(0.5, half_up(d / (len(laid) - 1 - max(i, first - 1) + (0.5 if i >= first else 0))))
    else:
        raise w.LayoutError(f'{name}: at its end the window\'s top cuts letters, and the single purchases\' rows do not cure it by growing {grow:g} pt each (P2C-186 (b))')
    return lst, sel, up


def third_holds(S, lst, h, lift, **which):
    """P2C-147 (j), P2C-161 (d), at rest in a window `h` high: the ranked row cut by the foot shows a third of its
    height or more, or nothing of it."""
    rh = rank_plan(S, lst.content.w).h + lift
    n, x = divmod(h - w.ring_reach(S), rh + S.gap)
    return n < 1 or x < 0.01 or x >= rh / 3 - 0.01


def rows_in(S, st, box, ring, name, lead=0, lift=0, **which):
    """The rows in a box: straight on the panel when all are in view, else in a list that scrolls (Upgrades is no
    choice screen: at a larger Text size the list scrolls). lead: how far the box was started under its column's
    top already (see build), to make room for a ring. lift: what each ranked row gains (window_fit).
    The order with the third (the lead, Dec 1, 10:57 PM MT, for P2C-193, a PROPOSAL of Project Planner): the sliver
    first, then the third. (1) The window fixes its foot (the library's lst.settle()). (2) Where it rose and the
    row it cuts at rest now shows under a third, the rows grow until whole rows fill the room that remains
    (window_fit in that room). (3) The window is asked once more; where its foot rises again, once more in the
    lower room, two turns at most. (4) Where both still do not hold, the sliver rule governs and the window's note
    says so."""
    if list_h(S, st, box.w, lift=lift, **which) <= box.h + 0.5:
        lst = Plain(box); lay_list(S, st, lst, ring, lift=lift, **which); return lst.els
    said = None
    for turn in range(3):
        lst, sel, up = end_fit(S, st, box, ring, name, lead, lift=lift, **which)
        h = lst.window.h - up                               # the window's height over the rows as they stand at rest
        if not lst.rise or third_holds(S, lst, h, lift, **which): break
        if turn == 2: said = THIRD_SAID; break
        lift, trim = window_fit(S, st, box.w, h, **which)
        box = box.top(h - trim - lead)
    stand(S, st, lst, sel)
    if not said: return lst
    e = lst.element(); e['note'] = (e['note'] + ' | ' if e.get('note') else '') + said
    return e


def scrolls(S, st, box, **which): return list_h(S, st, box.w, **which) > box.h + 0.5


def window_fit(S, st, width, h, **which):
    """A list that scrolls, at rest (P2C-147 (j), completed by P2C-161 (d)): the row cut by the window's foot shows
    a third of its height or more, or nothing of it, and there is no bare band under the last whole row. Returns
    (lift, trim) for a window `h` high over rows in a column `width` wide; at rest the window shows ranked rows only.
    Where the cut as it falls shows a third or more, or the rows end whole: (0, 0).
    Else, in the ruling's order: (1) lower rows are not open here: a ranked row stands at its role's floor or at what
    its words ask at the Text size, and (3) keeps it there. (2) The rows grow: `lift` is what each ranked row gains
    in height so that whole rows fill the window (to the half point; the gaps stay). `trim` is what is left after
    that, under half a point a row, and the window's foot rises by it.
    The writer's cure on round 3's reading, Dec 2 (the lead, 2:57 AM MT, a PROPOSAL of Project Planner: "your
    cure stands as built (rows grow where whole rows cost each row no more than `S.gap`). It is P2C-161 (d)'s
    second form for this list, not a general rule."): where a third or more shows and the cut runs through the
    row between its paddings (w.row_in(S); the same in every save), the rows grow too, so that whole rows fill the
    window, where that costs each row no more than the gap between two rows (S.gap). Whole rows at rest also make every place brought to a ranked row fall between two
    rows at both edges. Where it would cost more (the computer at 125% and 150%), the cut stays as P2C-193 (aa)
    has it."""
    if list_h(S, st, width, **which) <= h + 0.5: return 0, 0
    cw = w.Scroll(S, Box(0, 0, width + w.ring_reach(S), h), ring=True).content.w       # the rows' width is the library's to say
    rh = rank_plan(S, cw).h
    n, x = divmod(h - w.ring_reach(S), rh + S.gap)      # whole rows in view, and how much of the next one (all of it from rh up)
    if n < 1 or x < 0.01: return 0, 0
    if x >= rh / 3 - 0.01 and not (w.row_in(S) < x < rh - w.row_in(S) and half_down(x / n) <= S.gap): return 0, 0
    lift = half_down(x / n); return lift, half_up(x - n * lift)


# ------------------------------------------------------------------ REFUND and BUY
# UQ1, P2-6: BUY is `main` (gold), REFUND `second` (iron), one pair at `main`'s height, equal widths first, one
# step of the size ladder for the two. N11: the price stands on BUY's plate, `BUY (coin) 7,840`, one centred group
# at the word's size that steps down together.
# The price stands on BUY's plate (SHARED N11): the library's `w.button(price=)`, the word, the coin and the figure
# as one group that steps down together. The plate is laid for the widest price its key may read (G2R-1), so it is
# one width and one step for every thing. Cures by G2R-5 (4): the group steps down; equal widths, else each as wide
# as it asks; then the pair is stacked, BUY above REFUND (P2-44).
def most_price():
    """The dearest thing's price: every plate is planned with it (the library reads the key's widest fill too)."""
    return max([p for ps in PRICES.values() for p in ps] + list(SINGLE_PRICE.values()))


def pair_acts():
    return [(K('menu.upgrades.refund'), 'second'), (K('menu.upgrades.buy'), 'main', {'price': most_price()})]


def pair_plan(S, width, stack=False):
    """REFUND and BUY in a room `width` wide: .side (side by side or stacked), .ws (the two widths, REFUND's
    first), .ph (BUY's plate's height), .i (the step of the size ladder the words stand at side by side). The
    words' one step is the screen's (one size in a group). stack=True: stacked, as the screen has chosen (see
    stacks())."""
    acts = pair_acts(); ph = w.row_h(S, acts); step = w.buttons_step(S, [(width, acts)], steps=('words', 'stack'))
    if step != 'stack' and not stack:
        return SimpleNamespace(side=True, ws=w.buttons_widths(S, width, acts), ph=ph, i=step.i)
    # stacked: each at its own kind's height and the room's width, BUY above REFUND
    B, R = acts[1], acts[0]
    if w.button_step(S, width, B[0], 'main', price=B[2]['price']) is None or w.button_step(S, width, R[0], 'second') is None:
        raise w.LayoutError(f'BUY with its price does not hold on a plate {width:g} pt wide at any step')
    return SimpleNamespace(side=False, ws=[width, width], ph=S.main_h, i=0)


def buy_plate(S, box, st, t, focus):
    """BUY's plate in a thing's state (N11, P2-20): live with its price; short of gold dead, still reading its
    price; every rank bought dead, reading BUY alone."""
    p = price(st, t); dead = p is None or p > st['wallet']
    return w.button(S, box, K('menu.upgrades.buy'), 'main', price=p, state='disabled' if dead else None, focus=focus, name='BUY')


def reasons(st):
    """Why a plate is dead, as (REFUND's line, BUY's line). N11: `Need 803 more gold.` over the dead BUY; P2-20: `All
    ranks bought` over the dead BUY of a maxed stat. An owned single has no plate: `Owned` stands in its place."""
    t = st['selected']; p = price(st, t)
    buy = None if (p is None and single(t)) else K('menu.upgrades.maxed') if p is None else \
        K('menu.upgrades.short', amount=num(p - st['wallet'])) if p > st['wallet'] else None
    return (None if refund_total(st) else K('menu.upgrades.refund_none')), buy


REASONS = ('refund_none', 'maxed')


def reason_h(S, width, on='dark'):
    """The height of the line's room over the pair, kept in every state: one line of `small`, more where the
    longest reason (the widest fill of `Need {amount} more gold.`) needs them in that width."""
    ls = [K(f'menu.upgrades.{k}') for k in REASONS] + [K('menu.upgrades.short', amount=num(WALLET_MOST))]
    return max(line(x, 'small', 'dim', on, lines=2).h(S, width) for x in ls)


def reason_lines(S, room, plates, texts, on='dark'):
    """The reasons in the line's room: each centred over its own plate, moved as little as keeps it inside the
    room. P2C-118 (e): where the room does not hold both side by side, BUY's alone stands (it is about the thing just
    chosen; a dead REFUND with every pip empty says its own why)."""
    made = []
    for pl, x, nm in zip(plates, texts, ('nothing to refund', 'why BUY is dead')):
        if x is None: made.append(None); continue
        ln = line(x, 'small', 'dim', on, lines=2); lw = min(room.w, ln.width(S))
        bx = min(max(pl.cx - lw / 2, room.x), room.x1 - lw)
        made.append((ln, Box(bx, room.y, lw, room.h), nm))
    if made[0] and made[1] and made[0][1].x1 + S.pad > made[1][1].x: made[0] = None
    return [ln.make(S, b, on=on, align='center', name=nm) for ln, b, nm in (m for m in made if m)]


def pair(S, st, box, focus, on='parchment', stack=False):
    """The pair at the foot of the card with the line's room over it. box: the room, as wide as the pair and
    pair_h() high. Side by side: one line's room over the two. Stacked (BUY above REFUND, P2-44): a line's room
    straight over each plate, each kept in every state, so a reason never stands over the other's plate."""
    plan = pair_plan(S, box.w, stack); t = st['selected']; p = price(st, t); rh = reason_h(S, box.w, on); g = S.pad_s / 2
    why = reasons(st)
    if plan.side:
        room = box.top(rh); strip = box.bottom(plan.ph)
        rb = Box(strip.x, strip.y, plan.ws[0], plan.ph); bb = Box(rb.x1 + S.gap, strip.y, plan.ws[1], plan.ph)
        lines = reason_lines(S, room, (rb, bb), why, on)
    else:
        bb = Box(box.x, box.y + rh + g, box.w, plan.ph); rb = box.bottom(S.second_h)
        lines = reason_lines(S, box.top(rh), (bb, bb), (None, why[1]), on) + reason_lines(S, Box(box.x, bb.y1 + g, box.w, rh), (rb, rb), (why[0], None), on)
    out = [w.button(S, rb, K('menu.upgrades.refund'), 'second', state=None if refund_total(st) else 'disabled', focus=focus == 'refund')]
    if p is None and single(t):
        own = line(K('menu.upgrades.owned'), 'small', 'dim', on)       # N11: a thing that cannot be bought has no plate; its place holds the line that says why
        out.append(own.make(S, bb, on=on, align='center', name='owned, in the place of BUY'))
    else:
        out.append(buy_plate(S, bb, st, t, focus == 'buy'))
    return out + lines


def pair_h(S, width, on='parchment', stack=False):
    plan = pair_plan(S, width, stack); rh = reason_h(S, width, on); g = S.pad_s / 2
    return rh + g + plan.ph if plan.side else rh + g + plan.ph + g + rh + g + S.second_h


# ------------------------------------------------------------------ the selected thing's card (parchment)
CARD_PIECE = 'panel.parchment.frame'


def card_in(S):
    """From the card's edge to what it holds: S.pad, or the parchment frame's band and its air where that is more."""
    return max(S.pad, w.frame_in(S, CARD_PIECE))


def facts(S, st, t):
    """The one bold line of a ranked stat: the rank, what it gives now, what the next rank gives. Each fact is a
    group of words by key; an upright hairline stands between two (no sentence is put together from pieces)."""
    r = st['ranks'][t]
    out = [[ink(K('menu.upgrades.rank', rank=r), 'body')], [ink(K('menu.upgrades.now'), 'body'), ink(value(t, r), 'body')]]
    if r < RANKS: out.append([ink(K('menu.upgrades.next'), 'body'), ink(value(t, r + 1), 'body')])
    return out


def _fact_w(S, g): return sum(x.width(S) for x in g) + S.pad_s / 2 * (len(g) - 1)


def _fact_sep(S): return S.pad_s + 1            # between two facts: the upright hairline with half of S.pad_s at each side


def facts_rows(S, groups, iw):
    """The facts on as few lines as hold them: (the lines as lists of groups, the height). `Now` and `Next` are a
    pair (P2C-147 (l)): they stand on one line together, or each on its own line; where the three do not hold on
    one line the rank stands on its own line."""
    wide = lambda row: sum(_fact_w(S, x) for x in row) + _fact_sep(S) * (len(row) - 1)
    if wide(groups) <= iw + 0.01: rows = [list(groups)]
    else:
        pair = groups[1:]; rows = [groups[:1]] + ([pair] if wide(pair) <= iw + 0.01 else [[g] for g in pair])
    return rows, S.line_h('body') * len(rows)


def lay_facts(S, box, rows):
    out = []; lh = S.line_h('body'); y = box.y; n = 0; sep = _fact_sep(S)
    for row in rows:
        total = sum(_fact_w(S, g) for g in row) + sep * (len(row) - 1)
        # every word keeps the room of its longest value (the library's line: G2R-1). The line is centred as it is
        # drawn: the last word's spare room runs on to the right, inside the card, and is not counted in the centring
        last = row[-1][-1]; spare = max(0, last.width(S) - (math.ceil(w.width_of(S, last.w, last.role, last.style)) + 2))
        x = max(box.x, min(box.cx - (total - spare) / 2, box.x1 - total))
        for j, g in enumerate(row):
            if j:
                out.append(w.rule(S, Box(x + (sep - 1) / 2, y + lh * 0.15, 1, lh * 0.7), across=False, name=f'detail fact rule {n}')); x += sep
            for i, ln in enumerate(g):
                n += 1; lw = min(ln.width(S), box.x1 - x)
                out.append(ln.make(S, Box(x, y, lw, lh), on='parchment', name=f'detail fact {n}')); x += lw + (S.pad_s / 2 if i < len(g) - 1 else 0)
        y += lh
    return out


def card_words(S, st, t, iw, give=0):
    """The card's words from its top, as (height, maker): the name in `head` over a hairline, what it does in
    `body`, then the bold line of rank, now and next (a single: the note on single purchases, in `small`).
    give: 1 leaves the hairline out (the card of a shape that cannot grow, at a larger Text size)."""
    on = 'parchment'; rows = []
    name = ink(K(f'menu.upgrades.{t}'), 'head', lines=2)
    rows.append((name.h(S, iw), lambda b: name.make(S, b, on=on, align='center', name='detail name')))
    # the hairline under the name: painted on the sideways phone and the iPad (sw_m1, ip_m1), not on the upright phone (up_m1)
    if not give and not S.is_upright: rows.append((S.pad_s, lambda b: w.rule(S, b.centre(w=min(iw, S.head_rule_w)), name='detail hairline')))
    desc = ink(describe(t), 'body', lines=3)
    rows.append((desc.h(S, iw), lambda b: desc.make(S, b, on=on, align='center', name='detail effect')))
    if single(t):
        note = ink(K('menu.upgrades.single_note'), 'small', lines=2)
        rows.append((note.h(S, iw), lambda b: note.make(S, b, on=on, align='center', name='detail note')))
    else:
        fr, fh = facts_rows(S, facts(S, st, t), iw)
        rows.append((fh, lambda b: lay_facts(S, b, fr)))
    return rows


def saves(st):
    """The save shown, and the same with nothing bought and with everything bought: a card that fits all three
    fits any save, so nothing moves as the player buys."""
    none = dict(st, ranks={t: 0 for t in KINDS}, owned=[])
    full = dict(st, ranks={t: RANKS for t in KINDS}, owned=list(SINGLES))
    return [st, none, full]


def words_h(S, st, iw, give=0):
    """The height the words of the tallest thing need in any save, with the gaps between its lines."""
    gap = S.pad_s / 2
    return max(sum(h for h, _ in rows) + gap * (len(rows) - 1) for s in saves(st) for rows in (card_words(S, s, t, iw, give) for t in KINDS + SINGLES))


def card_need(S, st, width, give=0, stack=False):
    """The height of a card that hugs its content: the words, the diamond rule over the pair, the line's room, the
    pair. give: 1 the hairline goes, 2 the diamond rule goes too."""
    iw = width - 2 * card_in(S)
    return 2 * card_in(S) + words_h(S, st, iw, min(give, 1)) + S.pad_s / 2 + (0 if give > 1 else S.divider_h + S.pad_s / 2) + pair_h(S, iw, stack=stack)


GIVES = (0, 1, 2, 3)


def card_fits(S, st, box, stack=False):
    """How much the card gives up to hold its tallest thing in that box: 0 nothing; 1 the hairline under the name;
    2 the diamond rule over the pair too; 3 the words scroll over the pair, which never moves (P2C-118 (f): the
    order is taken. Upgrades is no choice screen, so a thing may scroll at a larger Text size, and no word is
    made smaller; the pair and its line's room are kept whole)."""
    for g in (0, 1, 2):
        if card_need(S, st, box.w, g, stack) <= box.h + 0.01: return g
    iw = box.w - 2 * card_in(S)
    if 2 * card_in(S) + S.line_h('head') + S.line_h('body', 2) + S.pad_s + pair_h(S, iw, stack=stack) <= box.h + 0.01: return 3
    raise w.LayoutError(f'the selected purchase card: its tallest thing needs {card_need(S, st, box.w, 2):g} pt with its rules left out, '
                        f'the card has {box.h:g} pt, and under three lines would be in view if its words scrolled')


def art_place(S, ab):
    """The forge art's place inside a parchment card: the library's marked box, with its words in parchment ink
    (the library's cream words read 2.7 to 1 over parchment: MEASURED on the first render)."""
    what = f'ART OWED: forge art, {ab.w * S.k:g} x {ab.h * S.k:g} px'
    e = w.placeholder(S, ab, what, words=False); pad = min(S.pad_s, ab.w / 4)
    # two lines where the box holds them: the words name the art's true size and do not grow, so a narrow card wraps them
    nest(e, [el(Box(ab.x + pad, ab.y, ab.w - 2 * pad, ab.h), f'placeholder words {what}', text=what, free=True,
                style=style_for('small', 'parchment'), size=S.t.fine, scales=False, lines=2 if ab.h >= S.t.fine * 2.4 else 1)])
    # P2C-170 (b) (2): a small piece marked `bleed` in a layout of blocks goes with its block, and the file says so
    e['note'] = ('bleed: the library\'s mark on a placeholder. The art\'s place stands whole inside the card, inside the design '
                 'box, and goes with its block, the page (P2C-170 (b) (2))')
    return e


def card(S, st, box, focus, stack=False):
    """The parchment card of the selected thing with the pair at its foot inside its frame (UQ1, UQ6). Where the
    card is taller than its content (the sideways phone, the iPad: the pane is as high as the list beside it), the
    room between the words and the pair is the forge art's place (M60). Where it is shorter than its content at a
    larger Text size, see card_fits()."""
    give = card_fits(S, st, box, stack)
    out = [w.panel(S, box, parchment=True, name='selected purchase')]; inner = box.inset(card_in(S)); gap = S.pad_s / 2
    ph = pair_h(S, inner.w, stack=stack); foot = inner.bottom(ph); top = foot.y - gap
    if give == 3:
        # the words in a window of their own over the pair; the bar's room is the library's
        t = st['selected']; cw = w.Scroll(S, Box(inner.x, inner.y, inner.w, top - inner.y)).content.w
        rows = card_words(S, st, t, cw, 1); roles = ['head', 'body', 'small' if single(t) else 'body']; wh = top - inner.y

        def cut(g, at):
            # the line of words the window's foot runs through, as (its top, its foot), with g between the blocks
            y = 0
            for (h, _), role in zip(rows, roles):
                n = max(1, round(h / S.line_h(role)))
                for i in range(n):
                    if y + i * h / n + 0.01 < at < y + (i + 1) * h / n - 0.01: return y + i * h / n, y + (i + 1) * h / n
                y += h + g
            return None
        # P2C-186 (b): at rest a line of words shows whole or not at all. Where 6 pt or less of the line are lacking,
        # the window's foot gives them from the gap under it; where more, the gaps between the blocks grow, up to
        # twice the gap (P2C-161 (d)), until nothing of the line shows
        g = gap; note = None; give_most = min(6, gap)
        for more in [k / 2 for k in range(int(2 * gap) + 1)]:
            c = cut(gap + more, wh)
            if c is None or c[1] - wh <= give_most + 0.01:
                g = gap + more; wh = wh if c is None else half_up(c[1]); break
        else:
            c = cut(gap, wh)
            note = (f'P2C-186 (b) NOT MET: the window\'s foot cuts a line of words by {c[1] - wh:g} pt of {c[1] - c[0]:g}; the gap under it has '
                    f'{gap:g} pt, and the gaps between the blocks at twice their size do not bring a line\'s edge to the window\'s foot')
        win = w.Scroll(S, Box(inner.x, inner.y, inner.w, wh), name='selected purchase words'); y = 0
        for h, make in rows:
            win.add(make(Box(0, y, win.content.w, h))); y += h + g
        if note: win.kids[0]['note'] = note
        return out + [win] + pair(S, st, foot, focus, stack=stack)
    y = inner.y
    for h, make in card_words(S, st, st['selected'], inner.w, min(give, 1)):
        made = make(Box(inner.x, y, inner.w, h)); out += made if isinstance(made, list) else [made]; y += h + gap
    if give < 2:
        top -= S.divider_h; out.append(w.divider(S, Box(inner.x, top, inner.w, S.divider_h), name='rule over the pair')); top -= gap
    # the forge art's place: what is left between the tallest thing's words and the rule over the pair
    art_top = inner.y + words_h(S, st, inner.w, min(give, 1)) + gap
    if top - art_top >= S.art_min:
        ab = Box(inner.x, art_top, inner.w, top - art_top)
        out.append(art_place(S, ab))
    return out + pair(S, st, foot, focus, stack=stack)


def painted_pane_w(S, total): return math.floor(total * S.painted('upgrade_card_share') * 2) / 2


def stacks(S, st, total, h):
    """Beside the list (the sideways phone, the iPad): True where the pair stands stacked, BUY over REFUND, each
    at its kind's full step (P2C-118 (b): the iPad, as on the upright phone and as FALLEN on the iPad, P2C-100
    (a)). The rule the module keeps: the pair stands stacked where side by side its words would stand under the
    ladder's first step, and the card of the painted share, `h` high, holds the stacked pair with its words in
    view (no more given up than its two rules, P2C-118 (f)). MEASURED by the count: the iPad at the three Text
    sizes; never the sideways phone, whose card is too low (P2C-118 (d): it stands side by side)."""
    base = painted_pane_w(S, total); iw = base - 2 * card_in(S); side = pair_plan(S, iw)
    if side.side and side.i == 0: return False
    return card_need(S, st, base, 2, stack=True) <= h + 0.01


def pane_w(S, st, total, stack=False):
    """The card's width beside the list (the sideways phone, the iPad), of `total` (the two without their gap).
    The painted share; wider, up to half, where that lets the pair stand side by side (G2R-9 point 4: a column is
    as wide as its pair asks before the pair is stacked): first a width that costs the list's rows no height,
    else the first that holds the pair (a stacked pair does not hold the sideways card's height at any Text size:
    374 pt of 252 at 150%, MEASURED by the count). stack=True (see stacks()): the painted share, the pair asks
    no width."""
    at = lambda sh: math.floor(total * sh * 2) / 2; share = S.painted('upgrade_card_share')
    base = at(share); rows = lambda pw: rank_plan(S, w.Scroll(S, Box(0, 0, total - pw + w.ring_reach(S), 100), ring=True).content.w).h
    if stack or pair_plan(S, base - 2 * card_in(S)).side: return base
    wide = [pw for pw in (at(x / 100) for x in range(int(share * 100) + 1, 51)) if pair_plan(S, pw - 2 * card_in(S)).side]
    return next((pw for pw in wide if rows(pw) <= rows(base)), wide[0] if wide else base)


# ------------------------------------------------------------------ the computer's card and bank
def pc_words(S, st, t, iw, note=False):
    """The computer's card under its name pill: what it does; a rule with a diamond; `Now` and `Next`, each over
    its figure, either side of an upright rule (a maxed stat: its figure alone, as painted), under the rank in words. note: a single's card
    carries the note on single purchases (where there is no bank to carry it)."""
    on = 'parchment'; rows = []
    desc = ink(describe(t), 'body', lines=3)
    rows.append((desc.h(S, iw), lambda b: desc.make(S, b, on=on, align='center', name='detail effect')))
    if single(t):
        if note:
            nt = ink(K('menu.upgrades.single_note'), 'small', lines=2)
            rows.append((nt.h(S, iw), lambda b: nt.make(S, b, on=on, align='center', name='detail note')))
        return rows
    rows.append((S.divider_h, lambda b: w.divider(S, b, name='detail rule')))
    r = st['ranks'][t]
    # the rank in words, as painted over Now and Next (Round 5 `UI37-1_m1`) and as the other shapes' cards read it
    rank = ink(K('menu.upgrades.rank', rank=r), 'body')
    rows.append((S.line_h('body'), lambda b: rank.make(S, b, on=on, align='center', name='detail rank')))
    cells = [(ink(K('menu.upgrades.now'), 'small'), ink(value(t, r), 'number'))] + \
            ([(ink(K('menu.upgrades.next'), 'small'), ink(value(t, r + 1), 'number'))] if r < RANKS else [])
    th = S.line_h('small'); vh = S.line_h('number'); cw = (iw - S.pad) / 2

    def compare(b):
        out = []
        for i, (tag, val) in enumerate(cells):
            cb = b if len(cells) == 1 else Box(b.x + i * (cw + S.pad), b.y, cw, b.h)
            n = 'now' if i == 0 else 'next'
            if len(cells) > 1: out.append(tag.make(S, cb.top(th), on=on, align='center', name=f'detail {n} tag'))
            out.append(val.make(S, cb.bottom(vh), on=on, align='center', name=f'detail {n} value'))
        if len(cells) > 1: out.append(w.rule(S, Box(b.cx - 0.5, b.y, 1, b.h), across=False, name='detail rule between now and next'))
        return out

    def stacked(b):
        # `Now` over `Next`, each tag before its figure on one line; the two tags and the two figures in one column each
        out = []; tw, vw = now_next_w(S); x = b.x + (b.w - tw - S.pad_s / 2 - vw) / 2
        for i, (tag, val) in enumerate(cells):
            n = 'now' if i == 0 else 'next'; y = b.y + i * (vh + S.pad_s / 2)
            out += [tag.make(S, Box(x, y, tw, vh), on=on, align='left', name=f'detail {n} tag'),
                    val.make(S, Box(x + tw + S.pad_s / 2, y, vw, vh), on=on, align='left', name=f'detail {n} value')]
        return out
    # The painted form: `Now` and `Next` side by side, each over its figure. Where a figure with its key's longest
    # value does not hold in its half on one line (Health regeneration: `+0.5 a second`), `Next` stands under
    # `Now` (T1 (2): the card grows, no word is made smaller).
    if len(cells) == 1 or all(x.width(S) <= cw + 0.01 for c in cells for x in c): rows.append((th + vh, compare))
    else: rows.append((2 * vh + S.pad_s / 2, stacked))
    return rows


def now_next_w(S):
    """(the wider of the tags `Now` and `Next`, the widest figure of any stat at any rank): the two columns of a
    card whose two figures stand one over the other."""
    return (max(ink(K(f'menu.upgrades.{k}'), 'small').width(S) for k in ('now', 'next')),
            max(ink(value(t, r), 'number').width(S) for t in KINDS for r in (0, RANKS)))


def pc_words_h(S, st, iw, note=False):
    gap = S.pad_s
    return max(sum(h for h, _ in rows) + gap * (len(rows) - 1) for s in saves(st) for rows in (pc_words(S, s, t, iw, note) for t in KINDS + SINGLES))


def pc_buy_w(S, iw): return min(iw, S.main_max_w)


def pc_card_h(S, st, width, note=False):
    """The card's height from its pill's top to its foot, for its tallest thing in any save."""
    iw = width - 2 * card_in(S); over = w.section_pill_h(S) / 2
    return 2 * over + S.pad_s + pc_words_h(S, st, iw, note) + S.pad_s + reason_h(S, iw, 'parchment') + S.pad_s / 2 + S.main_h + card_in(S)


def pc_card(S, st, box, focus, note=False):
    """The computer's card: the name on a pill astride its top edge, the words, and BUY inside the card with the
    line's room straight over it. box: the card's frame (the pill rises half its height over it)."""
    t = st['selected']; p = price(st, t)
    # P2C-147 (o): no corner ornament on the computer's card (the name's pill lies on the top pair; a pair is on or off
    # at every moment and every Text size)
    out = [w.panel(S, box, parchment=True, ornament=False, name='selected purchase')]
    hd = w.section_head(S, box, K(f'menu.upgrades.{t}'), form='pill', rail=True, name='detail name'); out += list(hd)
    inner = box.inset(card_in(S)); y = hd.foot + S.pad_s
    for h, make in pc_words(S, st, t, inner.w, note):
        made = make(Box(inner.x, y, inner.w, h)); out += made if isinstance(made, list) else [made]; y += h + S.pad_s
    bb = inner.bottom(S.main_h).centre(w=pc_buy_w(S, inner.w)); rh = reason_h(S, inner.w, 'parchment')
    room = Box(inner.x, bb.y - S.pad_s / 2 - rh, inner.w, rh)
    # the forge art's place (M60, UQ6): what a card taller than its tallest thing leaves between the words and BUY
    art_top = hd.foot + S.pad_s + pc_words_h(S, st, inner.w, note) + S.pad_s
    if room.y - S.pad_s - art_top >= S.art_min:
        ab = Box(inner.x, art_top, inner.w, room.y - S.pad_s - art_top)
        out.append(art_place(S, ab))
    if p is None and single(t):
        out.append(ink(K('menu.upgrades.owned'), 'small').make(S, bb, on='parchment', align='center', name='owned, in the place of BUY'))
    else:
        out.append(buy_plate(S, bb, st, t, focus == 'buy'))
    return out + reason_lines(S, room, (bb, bb), (None, reasons(st)[1]), 'parchment')


# ------------------------------------------------------------------ the computer with its ten ranks in view (P2C-121)
# P2C-121 (b) to (g): at 100% the ten ranks stand in view at once, ten plates of `plate.row`, one line each; REFUND
# under them with no line's room; the three singles as lined rows in the bank's well under the card. The count
# decides: the form stands where ten plates at the one-line row's floor hold in the column and the card and the
# bank hold beside them. On the loaded `plate.row` (landing 7) a plate asks 52 px and ten hold in height; the width
# is the panel's (pc_panel, P2C-155). Nothing here names a piece or a Text size.
LINE_KIND = 'one_line'      # the tool's name for it (P2C-121 (k)): role `row` with "kind": "one_line" (rules.json, kinds)


def line_floor(S):
    """The floor of a row of one line: the height the tool tests the kind at (rules.json, this shape's kinds:
    52 px on the computer, the computer's chip, P2C-121 (b)), so the layout and the test read one figure."""
    kinds = getattr(shapes, '_R', {}).get('shapes', {}).get(S.name, {}).get('kinds') or {}
    return (kinds.get(LINE_KIND) or {}).get('h', S.chip_h)


def line_in(S):
    """Over and under the line of a one-line row: the piece's band and its air, with no least (P2C-121 (d))."""
    return w.frame_in(S, 'plate.row', least=0)


def half_up(x): return math.ceil(x * 2 - 0.01) / 2


def half_down(x): return math.floor(x * 2 + 0.01) / 2


def line_need(S):
    """The least height of a plate that carries one line at `label`'s size: the floor, or the line and the inset
    twice where that is more."""
    return half_up(max(line_floor(S), S.line_h('label') + 2 * line_in(S)))


def ten_room(S, col_h):
    """The room the ten plates have in a column `col_h` high: REFUND stands under them, one standard gap over it,
    with no line's room (P2C-121 (f))."""
    return col_h - S.second_h - S.gap


def ten_count(S, col_h):
    """(how many plates of the least height hold in the column with the standard gap between them, what ten ask,
    the room): the count the report gives."""
    need = line_need(S); room = ten_room(S, col_h)
    return int((room + S.gap + 0.01) // (need + S.gap)), len(KINDS) * need + (len(KINDS) - 1) * S.gap, room


def end_one(S, st, t):
    """The right end of a one-line row: the price (or `Owned`, or the count) at `label`'s size, in the figure's own
    face and colour (P2C-121 (c): the name and the price stand at one size)."""
    p = price(st, t); face = style_for('number', 'dark')
    if p is not None: return w.L(amount(p, 'price'), 'label', style=face, icon=coin(S))
    return w.L(K('menu.upgrades.owned') if single(t) else K('menu.upgrades.rank_count', rank=RANKS), 'label', style=face)


def end_one_w(S, things):
    """One column for the right ends of a group of one-line rows, as wide as the widest it can hold in any save."""
    ps = {p for t in things for p in ([SINGLE_PRICE[t]] if single(t) else PRICES[t])}
    none = dict(ranks={t: 0 for t in KINDS}, owned=[], wallet=0); full = dict(ranks={t: RANKS for t in KINDS}, owned=list(SINGLES), wallet=0)
    return max([w.L(amount(p, 'price'), 'label', style=style_for('number', 'dark'), icon=coin(S)).width(S) for p in ps] +
               [end_one(S, s_, t).width(S) for s_ in (none, full) for t in things])


def line_icon(S, rh):
    """The side of the icon on a one-line row `rh` high: three quarters of the plate's height, and clear of the
    band (P2C-121 (c): painted about 47 px in a plate of 61)."""
    return half_down(min(0.75 * rh, rh - 2 * line_in(S)))


def ten_row_w(S, rh):
    """The width a rank's one-line plate asks: its sides, the icon, the widest name, the pips, the right end."""
    return 2 * w.row_side(S) + line_icon(S, rh) + S.pad_s + max(name_of(S, t, 1).width(S) for t in KINDS) + S.pad + row_pips_w(S) + S.pad + end_one_w(S, KINDS)


def line_kids(S, st, inner, t, rh, pips):
    """What a one-line row holds, in its room: the icon, the name, the pips of a rank, the right end."""
    title = K(f'menu.upgrades.{t}').text; ih = line_icon(S, rh); ew = end_one_w(S, SINGLES if single(t) else KINDS)
    a, inner = inner.cut_left(ih, S.pad_s); a = a.centre(ih, ih)
    kids = [el(a, f'{title} icon', icon=icon_id(ICON[t]), icon_h=icon_h_in(t, ih))]
    eb, inner = inner.cut_right(ew, S.pad)
    if pips:
        pb, inner = inner.cut_right(row_pips_w(S), S.pad); kids.append(row_pips(S, pb, st['ranks'][t], f'{title} rank squares'))
    kids.append(name_of(S, t, 1).make(S, inner, align='left', name=f'{title} name'))
    kids.append(end_one(S, st, t).make(S, eb, align='right', name=f'{title} price' if price(st, t) is not None else f'{title} count' if pips else f'{title} state'))
    return kids


def ten_row(S, st, box, t, ring):
    """A rank's plate with its ten in view: one line, `plate.row`, as high as the column gives (P2C-121 (b), (e))."""
    sel = t == st['selected']; title = K(f'menu.upgrades.{t}').text
    kids = line_kids(S, st, box.inset(w.row_side(S), line_in(S)), t, box.h, True)
    return noted(el(box, f'row {title}', role='row', kind=LINE_KIND, part='plate.row', state='selected' if sel else None, focus=ring and sel, children=kids), sel)


# The bank of single purchases (P2C-121 (g)): a well of its own under the card, the `pill` head astride its top
# rim, the three singles as lined rows in it, one line each (icon, name, price or `Owned`), and the note on singles
# under them, inside the well, where the column holds it. A lined row has no plate; it keeps half of the rule's
# least gap over and under what is tapped, as the library's lined rows do, so two tapped rows never touch.
def bank_note(): return line(K('menu.upgrades.single_note'), 'fine', 'dim', lines=2)


def lined_h(S):
    """The pitch of a lined row of one line: what is tapped, as high as a plate of one line asks (the chosen row
    wears the plate), and the rule's least gap."""
    return line_need(S) + S.gap


def bank_w_need(S):
    """The width the bank asks: a single's widest line between the well's sides."""
    return 2 * S.pad_s / 2 + 2 * w.row_side(S) + line_icon(S, lined_h(S) - S.gap) + S.pad_s + max(name_of(S, t, 1).width(S) for t in SINGLES) + S.pad + end_one_w(S, SINGLES)


def bank_h(S, width, note=True):
    """The height of the bank's well with its three rows, with or without the note at its foot."""
    edge = S.pad_s / 2; top = max(edge, w.section_pill_h(S) / 2 + S.pad_s); iw = width - 2 * edge - 2 * w.row_side(S)
    return half_up(top + len(SINGLES) * lined_h(S) + ((S.pad_s / 2 + bank_note().h(S, iw)) if note else 0) + edge)


def bank(S, st, box, ring, note=True):
    """The bank, in its box (bank_h() high). What a single does stands in the card when it is chosen."""
    well = w.lined_well(S, box, name='single purchases'); out = [well]
    hd = w.section_head(S, box, K('menu.upgrades.singles_heading'), form='pill', rail=True); out += list(hd)
    inner = well.inner; y = max(inner.y, hd.foot + S.pad_s); ph = lined_h(S)
    for i, t in enumerate(SINGLES):
        b = Box(inner.x, y, inner.w, ph); rb = b.inset(0, S.gap / 2); sel = t == st['selected']; title = K(f'menu.upgrades.{t}').text
        kids = line_kids(S, st, rb.inset(w.row_side(S), 0), t, rb.h, False)
        out.append(noted(el(rb, f'row {title}', role='row', kind=LINE_KIND, part='plate.row' if sel else None,
                            state='selected' if sel else None, focus=ring and sel, children=kids), sel))
        if i < len(SINGLES) - 1: out.append(w.rule(S, Box(inner.x + w.row_side(S), b.y1 - 0.5, inner.w - 2 * w.row_side(S), 1), name=f'{title} line'))
        y += ph
    if note:
        nt = bank_note(); nb = Box(inner.x + w.row_side(S), y + S.pad_s / 2, inner.w - 2 * w.row_side(S), nt.h(S, inner.w - 2 * w.row_side(S)))
        out.append(nt.make(S, nb, align='center', name='note on single purchases'))
    return out


def ten_plan(S, st, inner):
    """The computer with its ten ranks in view (P2C-121 (e)), or None where the count does not hold it: .lw the
    list's width, .rh the one height of the ten plates (they share the column's room evenly, as high as it gives
    and no higher than the standard row), .note whether the bank holds its note. It holds where ten plates of the
    least height stand in the column with the standard gap, the card holds its words in what the list leaves, and
    the card and the bank's three rows stand in the right column."""
    n = len(KINDS); rh = half_down(min(S.row_h, (ten_room(S, inner.h) - (n - 1) * S.gap) / n))
    if rh < line_need(S) - 0.01: return None
    lw = ten_row_w(S, rh); cw = inner.w - S.pad - lw
    if cw < bank_w_need(S) or not pc_card_holds(S, st, cw, inner.h): return None
    for note in (True, False):
        # where the bank does not hold its note, a single's card carries it
        if pc_card_h(S, st, cw, note=not note) + S.pad + w.section_pill_h(S) / 2 + bank_h(S, cw, note) <= inner.h + 0.01:
            return SimpleNamespace(lw=lw, rh=rh, note=note, form='ten')
    return None


# ------------------------------------------------------------------ the computer's two columns (P2C-118 (a), (h))
def pc_row_fixed(S):
    """What a ranked row carries beside its name: its two sides, the icon's slot, the pips, the right end and
    the gaps between them."""
    return 2 * w.row_side(S) + icon_slot(S) + S.pad_s + row_pips_w(S) + end_w(S, KINDS) + 2 * S.pad


def bar_room(S):
    """How much wider than its rows a list that scrolls is (the bar's room; the ring's reach at the left is taken
    from the panel's edge room, see rows_in)."""
    return 1000 - w.Scroll(S, Box(0, 0, 1000, 100), ring=True).content.w - w.ring_reach(S)


def pc_left(S, left):
    """The left column: (REFUND's plate, the room of its line, the rows' box). REFUND stands under the ranks
    (plan line 499; UQ1; P2C-118 (a)): `second`, centred, with the line's room over it."""
    R = K('menu.upgrades.refund'); rw = max(S.main_min_w, w.button_w(S, R, 'second', i=0)); rh = reason_h(S, left.w)
    rb = left.bottom(S.second_h).centre(w=rw); room = Box(left.x, rb.y - S.pad_s / 2 - rh, left.w, rh)
    return rb, room, Box(left.x, left.y, left.w, room.y - S.pad_s - left.y)


_BUY100 = {}


def buy_step_100(S, st):
    """The step of the ladder BUY's word stands at on the computer at Text size 100%, read from that size's own
    plan (never typed here)."""
    if S.name not in _BUY100:
        S1 = shapes.get(S.name, 1); inner = pc_frame(S1, st)[2]; plan = pc_plan(S1, st, inner)
        iw = inner.w - S1.pad - plan.lw - 2 * card_in(S1)
        _BUY100[S.name] = w.button_step(S1, pc_buy_w(S1, iw), K('menu.upgrades.buy'), 'main', price=most_price())
    return _BUY100[S.name]


def pc_card_holds(S, st, width, h):
    """True where a card that wide holds every thing's words whole (no word wider than its room, no line past its
    cap, BUY with the dearest price on its plate) and is no taller than `h` with the singles' note in it."""
    iw = width - 2 * card_in(S)
    if iw <= 0: return False
    fits = lambda ln, room: ln.word_fits(S, room) and ln.need(S, room) <= ln.cap(S)
    ends = 2 * w.plate_pad(S, 'pill.dark', w.section_pill_h(S), S.pad)
    ok = all(math.ceil(w.width_of(S, K(f'menu.upgrades.{t}'), 'section_pill', 'heading')) + ends <= width + 0.01 for t in KINDS + SINGLES)
    ok = ok and all(fits(ink(describe(t), 'body', lines=3), iw) for t in KINDS + SINGLES)
    ok = ok and fits(ink(K('menu.upgrades.single_note'), 'small', lines=2), iw)
    ok = ok and ink(K('menu.upgrades.rank', rank=RANKS), 'body').width(S) <= iw + 0.01
    ok = ok and sum(now_next_w(S)) + S.pad_s / 2 <= iw + 0.01       # `Now` over `Next` holds where the two side by side do not
    ok = ok and all(fits(line(x, 'small', 'dim', 'parchment', lines=2), iw) for x in
                    [K(f'menu.upgrades.{k}') for k in REASONS] + [K('menu.upgrades.short', amount=num(WALLET_MOST))])
    step = w.button_step(S, pc_buy_w(S, iw), K('menu.upgrades.buy'), 'main', price=most_price())
    # P2C-109, P2C-126 (a): no word on a button changes size with the Text size, so BUY keeps the step it has at 100%
    ok = ok and step is not None and (S.text_scale == 1 or step <= buy_step_100(S, st))
    return ok and pc_card_h(S, st, width, note=True) <= h + 0.01


def pc_plan(S, st, inner):
    """How the computer's panel is shared (P2C-118 (a), (h); P2C-121): .lw the list's width, .form how the split
    was found.
    `ten` (ten_plan): the ten ranks in view, the bank under the card; where the count holds it.
    `one line` (today's picture, P2C-121 (h)): the list is as wide as its widest row asks with every name on one
    line at the standard row's height, the singles stand in it under their head, the list scrolls, and the card
    takes the rest. Where the card does not hold its words in the rest (a larger Text size), `shared`: of the
    splits at which the card holds its words, the one that gives the lowest rows (the most ranks in view; the
    row's own plan, rank_plan, finds their form), and of those the widest card, up to half. A list that scrolls
    is as much wider as its bar asks."""
    ten = ten_plan(S, st, inner)
    if ten: return ten
    total = inner.w - S.pad; r = w.ring_reach(S)
    one = pc_row_fixed(S) + max(name_of(S, t).width(S) for t in KINDS)
    for bar in (0, bar_room(S)):
        lw = one + bar; cw = total - lw; h = inner.h - (r if bar else 0)
        if not pc_card_holds(S, st, cw, h): continue
        box = pc_left(S, Box(0, 0, lw, inner.h))[2]
        if scrolls(S, st, Box(0, 0, lw, box.h - (r if bar else 0)), tell=False) == bool(bar):
            return SimpleNamespace(lw=lw, form='one line')
    half = math.floor(total) / 2; best = None; cw = half; h = inner.h - r
    while cw >= total - one - bar_room(S):
        if pc_card_holds(S, st, cw, h):
            rh = rank_plan(S, total - cw - bar_room(S)).h
            if best is None or rh < best[0] - 0.01: best = (rh, total - cw)
        cw -= S.pad_s
    return SimpleNamespace(lw=best[1] if best else half, form='shared')


# ------------------------------------------------------------------ the screen
def proposals(scr, S):
    """The choices of this layout that no ruling names, for the lead to rule. None stands today: P2C-118 (Dec 1,
    8:54 AM MT) took the first seven, P2C-121 (9:18 AM MT) the computer's ten ranks in view, P2C-126 (10:06 AM MT)
    the last five ((c) the four points of the ten-in-view form, (d) the names' gold face, built here, (e) the
    computer's card at a larger Text size and the one rule for the stacked pair)."""
    return


def build(S, m):
    st = m['state']
    if st.get('device'): S = S.using(device=st['device'])
    focus = st.get('focus', 'row') if S.shows_focus else None; ring = focus == 'row'
    scr = Screen(S, f'{TITLE}, {m["id"]}', ID); proposals(scr, S)

    # 1. The forge art, to the picture's edge. Not painted yet: the library's wordless wash stands for it; the
    #    element's name is the order to the painters.
    scr.add(w.backdrop(S, owed=f'the forge (fire, anvil, tool rack), {S.W * S.k:g} x {S.H * S.k:g} px'))
    if S.name == 'computer': return build_computer(S, scr, st, focus, ring)

    # 2. Header: Back, the title with its seal, and the wallet at its right end (rule WL).
    #    P2C-141 (e): nothing but the ground is drawn outside the design box, so the upright phone's seal stands
    #    inside the page and the plate starts under its rise (P2-44 `store 2`'s lap above y 60 is not taken any more).
    head = scr.add(chrome.header(S, K('menu.upgrades.title'), coins=st['wallet']))
    body = head.body

    # 3. The iron panel takes the room under the header.
    scr.add(w.panel(S, body, name='forge panel')); inner = body.inset(S.panel_in)

    if S.is_upright:
        # the list above; the card with its pair at the foot, under the thumb. The card hugs its tallest thing.
        # At a larger Text size the card gives up its hairline, then its diamond rule, while the list over it would
        # show under three whole rows (P2C-118 (c): the upright phone stands as built).
        cw = w.Scroll(S, Box(0, 0, inner.w + w.ring_reach(S), 100), ring=True).content.w
        three = 3 * rank_plan(S, cw).h + 2 * S.gap + w.ring_reach(S)
        give = next((g for g in (0, 1, 2) if inner.h - S.gap - card_need(S, st, inner.w, g) >= three), 2)
        ch = min(card_need(S, st, inner.w, give), inner.h - S.gap - S.row_h)
        lift, trim = window_fit(S, st, inner.w, inner.h - ch - S.gap)      # P2C-161 (d): the rows grow; the card takes what is left
        card_box, above = inner.cut_bottom(ch + trim, S.gap)
        scr.add(card(S, st, card_box, focus))
        scr.add(rows_in(S, st, above, ring, 'upgrades list', lift=lift))
        return scr.layout()

    # 4. The sideways phone and the iPad: the list at the left, the card at the right, as high as the list's frame.
    #    The pair: stacked where the card holds it so (the iPad, P2C-118 (b)), else side by side (the sideways phone).
    stack = stacks(S, st, inner.w - S.pad, inner.h - w.ring_reach(S))
    rows_box, pane = inner.across([None, pane_w(S, st, inner.w - S.pad, stack)], S.pad)
    #    A list that scrolls starts its rows the focus ring's reach under its window's top; the card starts as low,
    #    so the first row and the card's top are on one line.
    lead = w.ring_reach(S) if scrolls(S, st, rows_box) else 0
    #    P2C-186 (b): where the card so lowered would have to scroll its words (a larger Text size on the sideways
    #    phone), it keeps the column's whole height instead, and starts on the window's top line
    low = Box(pane.x, pane.y + lead, pane.w, pane.h - lead)
    rows_box, pane = Box(rows_box.x, rows_box.y + lead, rows_box.w, rows_box.h - lead), (pane if lead and card_fits(S, st, low, stack) == 3 else low)
    scr.add(card(S, st, pane, focus, stack))
    #    P2C-147 (j), P2C-161 (d): where a sliver of the next row would show at rest, the rows grow until whole rows
    #    fill the window; the foot rises only by what is left after that
    lift, trim = window_fit(S, st, rows_box.w, rows_box.h + lead) if lead else (0, 0)
    scr.add(rows_in(S, st, rows_box.top(rows_box.h - trim), ring, 'upgrades list', lead=lead, lift=lift))
    return scr.layout()


LEFT_MOST = 40              # P2C-155 (c): on the computer the panel may stand left of the centre by 40 px at the most


def pc_panel(S, st, bb, far):
    """The computer's panel as (x, width) (P2C-118 (h), P2C-155). Centred between Back and the widest wallet, S.pad
    clear of each, and no wider than the painted share. Where the ten ranks in view do not hold in that width
    (ten_plan) and hold in a wider one, the panel is as wide as the form asks and keeps its right edge S.pad from
    the widest wallet, so it stands left of the centre, by LEFT_MOST at the most (P2C-155 (b), (c)). Where the form
    would ask more, the centred panel, and the list scrolls."""
    pg = S.page; right = far.b.x - S.pad
    pw = min(round(S.W * S.painted('forge_panel_share') * 2) / 2, 2 * (min(pg.cx - bb.x1, right - pg.cx)))
    centred = (pg.cx - pw / 2, pw)

    def holds(width):
        title = K('menu.upgrades.title'); top = pg.y + w.head_h(S, width - 2 * S.panel_in, title).over
        return ten_plan(S, st, w.panel(S, Box(right - width, top, width, pg.y1 - top), head=title, name='forge panel').inner) is not None

    most = half_down(min(2 * (right - pg.cx + LEFT_MOST), right - bb.x1 - S.pad))
    if most <= pw or holds(pw) or not holds(most): return centred
    lo, hi = pw, most                       # the least width that holds the form, to the half pixel
    while hi - lo > 0.5:
        mid = half_down((lo + hi) / 2)
        if holds(mid): hi = mid
        else: lo = mid
    return right - hi, hi


def pc_frame(S, st):
    """The computer's panel for a save: (its box, the head's title, its inner room). The panel does not move when
    the wallet gains a figure: it is laid against the widest wallet the save may show."""
    pg = S.page; title = K('menu.upgrades.title'); bb = Box(pg.x, pg.y, S.iconbox, S.iconbox)
    far = w.wallet(S, Box(pg.x, pg.y, pg.w, w.wallet_h(S)), max(st['wallet'], WALLET_MOST), valign='top')
    px, pw = pc_panel(S, st, bb, far); top = pg.y + w.head_h(S, pw - 2 * S.panel_in, title).over
    box = Box(px, top, pw, pg.y1 - top)
    return box, title, w.panel(S, box, head=title, name='forge panel').inner


def build_computer(S, scr, st, focus, ring):
    """P2-17: no bar. Back as the arrow box and the wallet plate in the two top corners of the page, over the forge;
    `UPGRADES` with its seal and rule on the panel's own head. The panel stands between the two (pc_panel), so the
    hearth and the tool rack show at its sides (plan line 478; MEASURED UI72-1_m1)."""
    pg = S.page; title = K('menu.upgrades.title')
    bb = Box(pg.x, pg.y, S.iconbox, S.iconbox); scr.add(w.back(S, bb))
    room = Box(pg.x, pg.y, pg.w, w.wallet_h(S))
    scr.add(w.wallet(S, room, st['wallet'], valign='top'))
    box, title, _ = pc_frame(S, st)
    p = scr.add(w.panel(S, box, head=title, name='forge panel')); inner = p.inner
    plan = pc_plan(S, st, inner); over = w.section_pill_h(S) / 2; R = K('menu.upgrades.refund')
    left, right = inner.across([plan.lw, None], S.pad)

    if plan.form == 'ten':
        # P2C-121 (b) to (g): the ten plates fill the left column over REFUND (no line's room over it, no reason
        # drawn); the card on top at the right, the bank of single purchases at the column's foot.
        y = left.y
        for t in KINDS:
            scr.add(ten_row(S, st, Box(left.x, y, left.w, plan.rh), t, ring)); y += plan.rh + S.gap
        rb = left.bottom(S.second_h).centre(w=max(S.main_min_w, w.button_w(S, R, 'second', i=0)))
        scr.add(w.button(S, rb, R, 'second', state=None if refund_total(st) else 'disabled', focus=focus == 'refund'))
        bh = bank_h(S, right.w, plan.note); bank_box = right.bottom(bh)
        scr.add(pc_card(S, st, Box(right.x, right.y + over, right.w, bank_box.y - over - S.pad - right.y - over), focus, note=not plan.note))
        scr.add(bank(S, st, bank_box, ring, plan.note))
        return scr.layout()

    # Where the count does not hold the ten in view (the larger Text sizes, P2C-126 (f), P2C-155 (c)): the ranks
    # one line each at the standard row's height (icon, name at `label`'s size, the row pips, coin and price), the
    # singles in the same list under their head (icon, name, price; the card says what one does and carries the
    # singles' note), the list scrolls; REFUND under it with the line's room over it; the card takes the right
    # column's height with the forge art's place in it (UQ6).
    rb, room, rows_box = pc_left(S, left)
    lead = w.ring_reach(S) if scrolls(S, st, rows_box, tell=False) else 0
    rows_box = Box(rows_box.x, rows_box.y + lead, rows_box.w, rows_box.h - lead)
    lift, trim = window_fit(S, st, rows_box.w, rows_box.h + lead, tell=False) if lead else (0, 0)       # P2C-147 (j), P2C-161 (d)
    scr.add(rows_in(S, st, rows_box.top(rows_box.h - trim), ring, 'upgrades list', lead=lead, tell=False, lift=lift))
    scr.add(w.button(S, rb, R, 'second', state=None if refund_total(st) else 'disabled', focus=focus == 'refund'))
    scr.add(reason_lines(S, room, (rb, rb), (reasons(st)[0], None)))

    top = right.y + lead + over
    need = pc_card_h(S, st, right.w, note=True) - over
    if need > right.y1 - top + 0.01:
        raise w.LayoutError(f'the selected purchase card needs {need + over:g} px and the column has {right.y1 - top + over:g}')
    scr.add(pc_card(S, st, Box(right.x, top, right.w, right.y1 - top), focus, note=True))
    return scr.layout()
