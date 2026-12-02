"""Buy confirm, shared (list id `buy_confirm`; SCREENS-menus.md lines 36, 532, 545, 565, 590; RULINGS-6 Part 3: M56
to M58; RULINGS-G2 Part 2: P2-11, P2-44 (`store 8` pick (b), `store 9`, the stacked pair), SHARED S7 and N2, and
the blocks `store 7` to `store 9`). One prompt for every purchase, over the screen that opened it. One order of
reading in every moment: title, price, lines, CANCEL at the left, BUY at the right.
The library's answer (1:33 AM MT Dec 1): this prompt is this module's, laid with the library's parts.
Run:  python3 make.py buy_confirm --text-scale all
Since Part B (P2C-147 (p)) the module writes no `STAND-IN` note of its own, and the prompt's layouts carry none of the
library's on the price pill (`pill.dark` and `icon.coin` are loaded from the redraw). The prompt's rules are the code's
hairline with its diamond: `divider` (2.11) has not landed (parts/parts.json holds the Nov 30 piece, status `fault`).
"""
import math
from dk import chrome, widgets as w
from dk.box import Box, r05
from dk.chrome import Screen
from dk.el import K, N, LayoutError, caps, num, part, style_for, width_of
from screens import store            # the Store's own module: the catalogue's prices are read in one place

ID = 'buy_confirm'
TITLE = 'Buy confirm (shared)'
SHEETS = ['UI80', 'UI73', 'UI72', 'UI45', 'UI38', 'UI37']   # Round 6 UI80-1 to UI80-4, UI73 m2, UI72; Round 5 UI45 m2, UI38 m2, UI37-1 m2

# The plan's own numbers of the two upgrade purchases, named with their source (the catalogue holds no upgrade).
PICKUP_PRICE, PICKUP_NOW, PICKUP_NEXT = 1600, 10, 20    # STATED SCREENS-menus.md line 464: Pickup range rank 2, +10% to +20%, 1,600
REDRAW_PRICE = 6000                                     # STATED SCREENS-menus.md line 469: Chest redraw, 6,000
WALLET_REFUNDED = 13885                                 # STATED line 469: Save B after the free refund of 9,060

R6 = '/tmp/store_ref/UI80-3_m2_t2.webp'                 # the board's reference: Round 6 UI80-3 m2 take 2 (upright phone), read from git

FINAL = 'menu.upgrades.buy_final'            # Weapons and looks cannot be refunded.
REFUND = 'menu.upgrades.buy_refundable'      # You can refund this in Upgrades at any time.


def moments():
    def mo(mid, entry, note, ref=None, **state):
        d = {'id': mid, 'entry': entry, 'state': state, 'note': note}
        if ref: d['ref'] = ref
        return d
    found = dict(item='pyre_nova', body=['menu.store.found_note', FINAL], buy='menu.store.buy', focus='cancel')
    return [
        mo('found_weapon_over_store', 'Store, Weapons tab, Pyre Nova, BUY',
           'Save B: wallet 4,825. BUY PYRE NOVA?, 400, the pool note, cannot be refunded; CANCEL holds the focus (M56)',
           ref=R6, parent=('store', 'tab_weapons'), **found),
        mo('found_weapon_over_loadout', 'Loadout, Found weapons, Pyre Nova, BUY',
           'Save B: wallet 4,825. The same prompt over the Loadout',
           parent=('loadout', 'save_b_found'), **found),
        mo('upgrade_rank', 'Upgrades, PICKUP RANGE, BUY',
           'Save A: wallet 1,997. BUY PICKUP RANGE?, 1,600, +10% now and +20% next, can be refunded; BUY holds the focus (M56)',
           parent=('upgrades', 'forge_save_a'), title='menu.upgrades.up_pickup', price=PICKUP_PRICE,
           body=['menu.upgrades.up_pickup_desc', REFUND], facts=(PICKUP_NOW, PICKUP_NEXT), buy='menu.upgrades.buy', focus='confirm'),
        mo('look', 'Store, Armour tab, Tourney Champion, BUY',
           'Save A: wallet 1,997. BUY TOURNEY CHAMPION?, 700, cannot be refunded; CANCEL holds the focus',
           parent=('store', 'tab_armour'), over={'save': 'A'}, item='armour_tourney_champion', body=[FINAL],
           buy='menu.store.buy', focus='cancel'),
        mo('starter_weapon', 'Loadout, starter tray, Knight\'s Lance, BUY',
           'Save A: wallet 1,997. BUY KNIGHT\'S LANCE?, 200, cannot be refunded; over the Loadout\'s starter tray',
           parent=('loadout', 'save_a'), over={'at': 'knight_lance'}, item='knight_lance', body=[FINAL],
           buy='menu.store.buy', focus='cancel'),
        mo('single_purchase', 'Upgrades after a free refund, CHEST REDRAW, BUY',
           'Save B after the free refund: wallet 13,885. BUY CHEST REDRAW?, 6,000, one purchase, the charge comes with each new run, can be refunded',
           parent=('upgrades', 'single_selected'), over={'wallet': WALLET_REFUNDED, 'ranks': 0, 'selected': 'single_chest_redraw'},
           title='menu.upgrades.single_chest_redraw', price=REDRAW_PRICE,
           body=['menu.upgrades.single_chest_redraw_desc', 'menu.upgrades.single_note', REFUND], buy='menu.upgrades.buy', focus='confirm'),
        mo('focus_trap', 'Store, Weapons tab, Pyre Nova, BUY, with a keyboard or a controller',
           'Save B. The ring is on CANCEL and cannot leave the prompt; Back or CANCEL returns it to the Pyre Nova card',
           parent=('store', 'tab_weapons'), device={'computer': 'keys', 'touch': 'pad'}, **found),
    ]


WIDER = 4            # PROPOSAL: the panel widens that many S.pad at a time where its words do not hold its height


def title_of(st):
    """The title takes the thing's name in capitals (LR327; correction 12): a catalogue name, or the upgrade's own key."""
    return K('menu.upgrades.buy_title', item_caps=caps(N(st['item'])) if st.get('item') else K(st['title']))


def price_pill_h(S):
    """The price pill's height: the gold block's (48, 45, 69, 88: `store 7`)."""
    return w.gold_block_h(S)


def price_pill(S, box, price):
    """The price in its own pill (`store 7`, P2-11; P2C-10): the library's price pill, the coin, the upright line
    and the figure `{price}` in `number_l`, gold, no plus sign, centred in `box`."""
    e = w.price_pill(S, box.centre(min(box.w, w.price_pill_w(S, price)), price_pill_h(S)), price, name='price')
    return [e] if isinstance(e, dict) else list(e)


def pair_h(S): return S.line_h('body') + S.line_h('number_l')


def pair(S, box, now, nxt):
    """Now and Next (`store 9`): the plain pair, each label in `body` Bold over its figure in `number_l`, each
    centred in its half of the panel, an upright gold rule with its diamond between them. No plates, no arrow."""
    out = []; p = S.pip
    halves = box.across([None, None], S.pad)
    for b, key, pct, tone in zip(halves, ('menu.upgrades.now', 'menu.upgrades.next'), (now, nxt), (None, 'gold')):
        lab, fig = b.cut_top(S.line_h('body'), 0)
        out.append(w.L(K(key), 'body', tone='bold').make(S, lab, align='center', name=f'{key.rsplit(".", 1)[1]} label'))
        out.append(w.L(K('menu.upgrades.value_pct', pct=pct), 'number_l', tone=tone).make(S, fig, align='center', name=f'{key.rsplit(".", 1)[1]} figure'))
    out.append(w.rule(S, Box(box.cx - 0.5, box.y, 1, box.h), across=False, name='pair rule'))
    out.append(part(Box(box.cx - p / 2, box.cy - p / 2, p, p), 'pips', state='diamond filled', name='pair diamond'))
    return out


def pair_w(S, now, nxt):
    """The least width the Now and Next pair takes: its two halves as wide as the wider half's words, and the pad
    between them that holds the upright rule."""
    half = max(max(width_of(S, K(key), 'body', style_for('body', tone='bold')),
                   width_of(S, K('menu.upgrades.value_pct', pct=pct), 'number_l', style_for('number_l', tone=tone)))
               for key, pct, tone in (('menu.upgrades.now', now, None), ('menu.upgrades.next', nxt, 'gold')))
    return r05(2 * (half + S.pad_s) + S.pad + 0.249)


def plan(S, st, pw, tile, cols=False):
    """The prompt at `pw` wide with a picture tile `tile` high: (rows, the head's plan or None, the buttons'
    height, side by side or not). rows: (name, height, a function of its box).
    cols=True (the lead, 8:36 PM MT Dec 1, (b); a PROPOSAL of Project Planner): the parts stand in two columns over
    the buttons. Left, what is bought and its price: the picture tile, or the Now and Next pair, with the price
    pill under it. Right, the words: the title where it stands beside the tile today, then the body lines. The
    seal, and the head where it lies across the top, stay; the buttons stay across the foot. The left column is as
    wide as its widest part needs and the words take the rest (a PROPOSAL of the Store layout writer; the ruling
    names no widths); the rule under the price has no place between two columns and is left out."""
    iw = pw - 2 * S.panel_in; title = title_of(st); among = [title_of(m['state']) for m in moments()]
    price = st['price'] if 'price' in st else store.price(st['item'])
    pic = store.art_of(st['item']) if st.get('item') else None
    beside = bool(pic) and bool(S.prompt_buy_w)                 # `store 8` (b): the title at the tile's right on the three wide shapes
    small = S.name == 'sideways_phone'
    head = None if beside else w.head_h(S, iw, title, small=small, word2=True, among=among, rule=not pic)
    rows = []

    def body(width):
        out = []
        for i, k in enumerate(st['body']):
            # P2C-64 (d): a body of two sentences that does not hold one line breaks at the sentence end; the library
            # counts the line a sentence end may take (brk='sentence'; the library builder, 11:31 PM MT Dec 1)
            ln = w.L(K(k), 'body', tone='bold', lines=4, brk='sentence')
            out.append((f'line {i + 1}', ln.h(S, width), lambda rb, ln=ln, i=i: [ln.make(S, rb, align='center', name=f'buy prompt line {i + 1}')]))
        return out
    if cols:
        left = []; tw = w.well_w(S, tile) if pic else 0
        if pic: left.append(('thing', tile, lambda rb: list(w.well(S, rb.centre(tw, tile), pic, name='thing'))))
        elif st.get('facts'): left.append(('now and next', pair_h(S), lambda rb: pair(S, rb, *st['facts'])))
        left.append(('price', price_pill_h(S), lambda rb: price_pill(S, rb, price)))
        lw = max(tw, w.price_pill_w(S, price), pair_w(S, *st['facts']) if not pic and st.get('facts') else 0); rw = iw - lw - S.pad
        right = []
        if beside:
            T = w.head_h(S, rw, title, form='bare', small=True, seal=False, rule=False, among=among)
            right.append(('title', T.h, lambda rb: list(w.head(S, rb, title, form='bare', small=True, seal=False, rule=False, among=among, name='buy prompt title'))))
        right += body(rw)
        hl, hr = (sum(h for _, h, _ in c) + S.pad_s * (len(c) - 1) for c in (left, right)); high = max(hl, hr)

        def lay_cols(rb):
            out = []
            for col, parts, hh in ((rb.left(lw), left, hl), (rb.right(rw), right, hr)):
                y = col.y + r05((high - hh) / 2)                # each column stands in the middle of the row's height
                for _, h, lay in parts: out += list(lay(Box(col.x, y, col.w, h))); y += h + S.pad_s
            return out
        rows.append(('two columns', high, lay_cols))
    elif pic:
        tw = w.well_w(S, tile); col_w = iw - tw - S.pad
        if beside:
            T = w.head_h(S, col_w, title, form='bare', small=True, seal=False, rule=False, among=among)
            col_h = T.h + S.pad_s + price_pill_h(S)
        else: T = None; col_h = price_pill_h(S)
        def lay_row(rb, T=T, tw=tw, col_h=col_h):
            wl = w.well(S, rb.left(tw).centre(h=tile), pic, name='thing'); col = rb.right(rb.w - tw - S.pad).centre(h=col_h)
            out = list(wl)
            if T is not None:
                tb, col = col.cut_top(T.h, S.pad_s)
                out += list(w.head(S, tb, title, form='bare', small=True, seal=False, rule=False, among=among, name='buy prompt title'))
            return out + price_pill(S, col, price)
        rows.append(('thing and price', max(tile, col_h), lay_row))
        rows.append(('rule', S.pip, lambda rb: [w.rule_diamond(S, rb, name='price rule')]))
    else:
        if st.get('facts'): rows.append(('now and next', pair_h(S), lambda rb: pair(S, rb, *st['facts'])))
        rows.append(('price', price_pill_h(S), lambda rb: price_pill(S, rb, price)))
    if not cols: rows += body(iw)
    acts = [(K('menu.common.cancel'), 'second'), (K(st['buy']), 'main')]
    side = w.buttons_step(S, [(iw, acts)]) != 'stack'
    bh = max(S.kind_h('main'), S.second_h) if side else S.kind_h('main') + S.gap + S.second_h
    return rows, head, bh, side, acts, title, among


def crest_of(S, pw):
    """(the seal's rise over the panel's top edge, its foot under that edge) for a panel that has the seal and no
    word across its top."""
    p = w.panel(S, Box(0, 0, pw, S.box.h), crest=seal_of(S))
    return p.crest_over, p.crest_foot


def seal_of(S):
    """`store 8` (b): the seal alone on the panel's top edge; the small seal on the sideways phone, as its head takes."""
    return 'small' if S.name == 'sideways_phone' else True


def height(S, pl, pw):
    rows, head, bh = pl[0], pl[1], pl[2]
    if head is not None: over, top = head.over, max(head.h + S.pad_s, S.panel_in)
    else: over, top = crest_of(S, pw)
    return over, top + sum(h for _, h, _ in rows) + S.pad_s * (len(rows) - 1) + S.pad + bh + S.panel_in


def box_of(S, got):
    """The panel's box in the page's middle for what fit() gave; the seal's rise stays in the design box."""
    pw, _, _, rise, ph, _ = got
    b = S.box.centre(pw, rise + ph)
    return Box(b.x, b.y + rise, pw, ph)


def wallet_fit(S, b, under, wallet, second=None):
    """The ladder of a prompt that moves gold (the lead, 8:42 PM and 8:55 PM MT Dec 1; PROPOSALS of Project
    Planner): the library's one rule, chrome.wallet_fit(). Step 1: the panel stands where it is if it clears the
    wallet by S.pad_s, else it moves down by what clears, its foot in the design box; step 2: the panel in its
    second form (two columns over the buttons), tried the same way; step 3: neither clears, and the wallet stays
    under the dim. Gives .b, .step, .moved, .second, .wallet, .note. The module counts no step of its own (round 3,
    the lead, 11:43 PM MT Dec 1); `wallet` is kept in the call for the callers."""
    return chrome.wallet_fit(S, b, under, second=second)


def fit(S, st, under=None, wallet=None, cols=False, force=False):
    """The prompt's give-way order (PROPOSAL; T1): 1. the ruled width (SHARED S7: 470, 635 pt, 1,060 px; the
    upright phone the library's least) and the ruled tile (`store 7`: 94, 94, 120, 160); 2. the panel wider, to the
    safe box less two pads; 3. the picture tile lower, toward S.art_min. cols=True: the same order with the parts
    in two columns over the buttons (plan(cols=True)). Returns (width, tile, plan, the seal's rise, the panel's
    height, cure), or None where nothing in the order holds (force=True: then the last form tried, the widest
    with the least tile, which does not hold in the design box).
    The wallet enters the fit (the lead, 8:36 PM MT Dec 1, (a); a PROPOSAL of Project Planner): where `wallet` (the
    parent's, above the dim layer) is given, a form holds only if its panel clears the wallet by S.pad_s where it
    stands in the page's middle or moved down with its foot in the design box (step 1 of wallet_fit()); so the
    order runs against the room under the wallet, not against the whole design box. No gap goes under the
    library's own and no word under its Text size."""
    most = S.box.w if not S.prompt_buy_w else S.box.w - 2 * S.pad
    pw = min(most, S.prompt_buy_w or chrome.panel_width(S, title_of(st), word2=True, among=[title_of(m['state']) for m in moments()]))
    widths = [pw]
    while widths[-1] + WIDER * S.pad <= most: widths.append(widths[-1] + WIDER * S.pad)
    tiles = [S.buy_tile]
    while st.get('item') and tiles[-1] - S.gap >= S.art_min: tiles.append(tiles[-1] - S.gap)
    for tile in tiles:
        for x in widths:
            pl = plan(S, st, x, tile, cols); over, ph = height(S, pl, x)
            cure = []
            if x != pw: cure.append(f'the panel is {x:g} wide, not {pw:g}')
            if tile != S.buy_tile: cure.append(f'the picture tile is {tile:g} high, not {S.buy_tile:g}')
            if cols: cure.append('its parts stand in two columns over the buttons, what is bought and its price at the left and the words at '
                                 'the right (the lead, 8:36 PM MT Dec 1, (b)); the rule under the price has no place between two columns '
                                 'and is left out')
            got = (x, tile, pl, over, ph, cure)
            if over + ph > S.box.h + 0.01: continue
            if wallet is None or wallet_fit(S, box_of(S, got), under, wallet).step == 1: return got
    return got if force else None


def ladder(S, st, under, wallet):
    """What the prompt draws: (what fit() gave, the panel's box, the wallet's fit or None).
    No wallet above the dim: the stacked form in the page's middle. A wallet: the stacked form that clears it
    (step 1); else the two columns that clear it (step 2; the lead, 8:36 PM MT Dec 1, (b)); else the wallet stays
    under the dim and the prompt keeps its form in the page's middle (step 3; the lead, 8:42 PM).
    Where the stacked form does not hold in the design box at all (stamp 23, the head's word lower under the crest:
    `upgrade_rank` on the sideways phone at 150%), the two columns are the prompt's form (the lead, 8:55 PM)."""
    def none():
        return LayoutError(f'the Buy prompt does not hold in the design box ({S.box.w:g} by {S.box.h:g}), stacked or in two columns, at its '
                           f'widest with its least tile: report it to the lead')
    plain = fit(S, st)                                          # stacked, in the whole design box
    why = None if plain else 'the stacked form does not hold in the design box'
    if wallet is None:
        got = plain or fit(S, st, cols=True)
        if got is None: raise none()
        if why: got[5][-1] += f'; taken because {why}'
        return got, box_of(S, got), None
    got = fit(S, st, under, wallet) if plain else None          # step 1: the stacked form that clears the wallet
    two = fit(S, st, under, wallet, cols=True) if got is None else None
    first = got or plain or fit(S, st, force=True)
    F = wallet_fit(S, box_of(S, first), under, wallet, second=(lambda: box_of(S, two)) if two else None)
    if F.second:
        two[5][-1] += f'; taken because {why or "the stacked form does not hold under the wallet"}'
        return two, F.b, F
    if plain is None:                                           # no stacked form to draw
        if F.step != 3: raise none()
        two = fit(S, st, cols=True)                             # step 3: the two columns in the page's middle, the wallet under the dim
        if two is None: raise none()
        two[5][-1] += f'; taken because {why}'
        return two, box_of(S, two), F
    return first, F.b, F


def build(S, m):
    st = m['state']
    dev = (st.get('device') or {}).get('touch' if S.is_touch else 'computer')
    if dev: S = S.using(device=dev)                             # the device last used (M25): the ring shows off touch
    over = dict(st.get('over') or {})
    if 'ranks' in over:                                         # Upgrades holds its ranks by kind: every kind at that rank
        from screens import upgrades
        over['ranks'] = {k: over['ranks'] for k in upgrades.KINDS}; over['owned'] = []
    scr = Screen(S, f'{TITLE}, {m["id"]}', ID)
    par = chrome.parent(S, *st['parent'], state=over or None)   # the screen that opened the prompt, whole, under the dim layer
    # SHARED N2: a prompt that moves gold shows the wallet above the dim layer, Back under it: the parent's own
    # wallet, drawn again after the dim layer at its own place (the library's call).
    scr.add(par); scr.add(w.dim(S, 'menu'))
    try: wallet = chrome.wallet_above(par)
    except LayoutError: wallet = None
    if wallet is None: scr.propose('The parent under this prompt gives no wallet by the name `wallet`: none stands above the dim layer (SHARED N2).')

    (pw, tile, pl, rise, ph, cure), b, F = ladder(S, st, par, wallet)
    rows, head, bh, side, acts, title, among = pl
    if head is not None:                                        # the title across the top, under the seal: the library's head
        p = scr.add(w.panel(S, b, head=title, small=S.name == 'sideways_phone', word2=True, among=among,
                            rule=not st.get('item'), name='buy prompt'))
        y = max(p.head.foot + S.pad_s, b.y + S.panel_in)
    else:                                                       # `store 8` (b): the seal alone on the top edge; the title stands at the tile's right
        p = scr.add(w.panel(S, b, crest=seal_of(S), name='buy prompt'))
        y = p.crest_foot
    inner = b.inset(S.panel_in)
    for what, h, lay in rows:
        scr.add(lay(Box(inner.x, y, inner.w, h))); y += h + S.pad_s
    strip = inner.bottom(bh)
    ring = S.shows_focus; fc, fx = ring and st['focus'] == 'confirm', ring and st['focus'] == 'cancel'
    (cancel, _), (buy, _) = acts
    if side:                                                    # CANCEL at the left, BUY at the right (M58; RULINGS-5 L6); one height, the taller kind's
        bws = w.buttons_widths(S, strip.w, acts)
        l = Box(strip.x, strip.y, bws[0], strip.h); r = Box(l.x1 + S.gap, strip.y, bws[1], strip.h)
        scr.add([w.button(S, l, cancel, 'second', focus=fx, name='buy prompt cancel'), w.button(S, r, buy, 'main', focus=fc, name='buy prompt buy')])
    else:                                                       # P2-44: stacked, the action above, Cancel at the foot
        scr.add([w.button(S, strip.top(S.kind_h('main')), buy, 'main', focus=fc, name='buy prompt buy'),
                 w.button(S, strip.bottom(S.second_h), cancel, 'second', focus=fx, name='buy prompt cancel')])
    if F is not None:
        chrome.wallet_note(p, F)                                # the step, in the measures (the library's line)
        if F.wallet is not None: scr.add(F.wallet)              # after the dim layer and the prompt; at step 3 it stays under the dim
    for c in cure: scr.propose(f'CURE, {S.name} at Text size {S.text_scale:g}: {c} (the prompt\'s give-way order).')
    for line in PROPOSALS: scr.propose(line)
    return scr.layout()


PROPOSALS = [
    'The prompt\'s give-way order at a larger Text size: the panel widens first (to the safe box less two pads), then the '
    'picture tile lowers toward the least picture. Why: the words and the two buttons keep their size, and the picture is '
    'the last thing the player needs to answer the question.',
    'Next\'s figure is gold and Now\'s is cream. Why: the gold figure is what the gold buys; the eye lands on it first.',
    'Upright phone, a thing with a picture: no rule under the title, one rule under the tile and the pill. Why: the head '
    'part takes no rule where a picture follows at once, and two rules 100 pt apart would cut the panel in three.',
]
