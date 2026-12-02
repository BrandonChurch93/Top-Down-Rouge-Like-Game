"""Kit swatch (list id kit_swatch; SCREENS-menus.md lines 42, 391 to 406, 487, 592; KIT-RULINGS lines 30, 31;
SHEETS-PLAN line 657, UI47; RULINGS-G2 Part 2, block `kit_swatch 9`). A proof sheet, not a device screen: Round 5
UI47-1's arrangement, built from the library's parts at the computer's sizes with the corrected content. No
caption stands on it (block 9): what is made by code is said in out/kit_swatch/look/DIFF.md. The focused, the
disabled and the locked control are made by code and nothing is painted as a state (LR239, KIT-RULINGS 2 and 3).
Where the tables' sizes differ from the painted swatch's, the tables rule (point 3).
Run:  python3 make.py kit_swatch --text-scale all
"""
import math
from dk import art, chrome, hud, strings, widgets as w
from dk.box import Box
from dk.chrome import Screen
from dk.el import K, N, num, r05

ID = 'kit_swatch'
TITLE = 'Kit swatch'
SHEETS = ['UI47']                   # Round 5 UI47-1 (the list's `earlier`); Round 6 drew none

# ---- the numbers: Save A, as checked (SCREENS-menus.md lines 456, 461, 462; the list: `the checked build of Save A`)
LAND, LEVEL = 'LA1', 4              # Borderland Keep, Level 4
RUN_LEVEL, HP, MAX_HP = 14, 74, 110  # rider level 14, health 74/110 at the saved checkpoint (line 461)
XP = 0.52                           # Save A states no share of the experience bar: the HUD's fixture A (dk/HUD-STATE.md). PROPOSAL
WEAPONS = [('greatsword', 3), ('spiked_flail', 2), ('fireball', 3), ('longbow', 1), ('frost_horn', 1), ('thunder_bell', 1)]
RELICS = [('relic_fletching', 2), ('relic_barding', 1), ('relic_grimoire', 2), ('relic_whetstone', 1), None, None]
WALLET = 1997                       # Save A's wallet (line 456)
CARD = ('greatsword', 3, 4)         # the weapon card: Greatsword, rank 3 to 4 (GAME-PLAN-text.md, card.weapon.greatsword.rank4)
CARD_SHARE = 0.41                   # the weapon card's share of the right column (MEASURED on UI47-1: 280 of 690); the arrangement's, not a part's size
RELIC = ('relic_whetstone', 'card.relic.whetstone.damage', {'pct': 8})   # `Damage +8%` at rank 1 (SCREENS-menus.md line 487)


def moments():
    return [{'id': 'swatch', 'entry': 'None: a proof sheet', 'shapes': ['computer'], 'state': {},
             'note': 'UI47-1\'s arrangement, no captions. Left: the panel with the seal, DUSK KNIGHT, RIDE and UPGRADES; the '
                     'plate of a land and its level; LEVEL SELECT in focus, CONFIRM disabled, CODEX locked with its reason '
                     'under it. Right: run level and health; experience; six weapon and six relic slots; a weapon card; '
                     'the rank 1 Whetstone; one gold balance. Save A'}]


def slot_row(S, scr, row, items, kind):
    """Six slots from the left of `row` at the HUD's large size and gap: the art, its rank in diamonds under
    it; an empty slot is empty."""
    side = S.slot_l
    for i, it in enumerate(items):
        sb = Box(row.x + i * (side + S.gap), row.y, side, side)
        if it is None:
            scr.add(w.slot(S, sb, name=f'{kind} slot {i + 1}, empty')); continue
        scr.add(w.slot(S, sb, art.path(it[0], S=S, box=sb), name=f'{kind} slot {i + 1}, {it[0]}'))
        scr.add(w.pips(S, Box(sb.x, sb.y1 + S.pad_s / 2, sb.w, S.pip), it[1], align='center', name=f'{it[0]} rank {it[1]}'))


def slot_row_h(S): return S.slot_l + S.pad_s / 2 + S.pip


def build(S, m):
    scr = Screen(S, f'{TITLE}, {m["id"]}', ID)
    scr.add(w.backdrop(S, plain=True))          # a proof sheet's plain dark ground (the library's fourth stamp; UI47-1's ground)
    t = hud.geo(S).t                                          # the HUD's own sizes on this canvas (dk/hud.py)
    logo = K('menu.title.logo')
    sheet = S.box.inset(S.pad)                                # a sheet has no device edge to keep clear of
    # the three controls of the foot row, and the width they ask side by side with their words at their full size
    acts = [(K('menu.main.level_select'), 'second', {'focus': True}), (K('menu.common.confirm'), 'second', {'state': 'disabled'}),
            (K('menu.main.codex'), 'second', {'state': 'locked'})]
    # each as wide as its word asks at its full size; the locked one counts the padlock the tool sets before its word
    # (the library's fourth stamp: `button_w(state='locked')`)
    needs = [w.button_w(S, a[0], a[1], state=a[2].get('state'), i=0) for a in acts]
    row_w = sum(needs) + S.gap * (len(acts) - 1)
    pw = min(max(chrome.panel_width(S, logo), row_w), sheet.w / 2)   # the left column: the width a panel takes for this head, or the row's
    left, right = sheet.across([pw, None], 3 * S.pad)

    # ---- 1. left, top: the panel with the seal on its top edge, the lettering as its head, the gold and the iron button
    hh = w.head_h(S, pw - 2 * S.panel_in, logo)
    bw = max(S.hero_title_min_w, S.main_max_w)                # RIDE is the Title's own hero (S1); UPGRADES stands under it at its width
    ph = hh.h + S.pad_s + S.hero_title_h + S.pad + S.second_h + S.panel_in
    pan = scr.add(w.panel(S, Box(left.x, left.y + hh.over, pw, ph), head=logo, name='swatch panel'))
    a, rest = pan.inner.cut_top(S.hero_title_h, S.pad)
    scr.add(w.button(S, a.centre(w=bw), K('menu.title.ride'), 'hero_title'))
    scr.add(w.button(S, rest.top(S.second_h).centre(w=bw), K('menu.main.upgrades'), 'second'))

    # ---- 2. left, middle: the plate of a land and its level (Save A): the land's name in gold, the level in white
    #         between two rules (DIFF S9, MEASURED on UI47-1: `Level 4` in white; each rule about 0.21 of the plate's width)
    land, level = K('menu.resume.land', land=N(LAND)), K('menu.resume.level', level=LEVEL)
    lh = S.line_h('head') + S.pad_s / 2 + S.line_h('name_l')
    plate = scr.add(w.panel(S, Box(left.x, pan.b.y1 + S.pad, pw, lh + 2 * S.panel_in), name='land plate'))
    a, rest = plate.inner.cut_top(S.line_h('head'), S.pad_s / 2)
    scr.add(w.text(S, a, land, 'head', tone='gold', name='land'))
    lw = r05(w.width_of(S, level, 'name_l') + 2 * S.pad); row = rest.top(S.line_h('name_l'))
    scr.add(w.text(S, row.centre(w=lw), level, 'name_l', tone='plain', name='level'))
    arm = min(S.head_rule_w, row.w - lw) / 2
    scr.add(w.rule(S, Box(row.cx - lw / 2 - arm, row.y, arm, row.h), name='plate rule, left'),
            w.rule(S, Box(row.cx + lw / 2, row.y, arm, row.h), name='plate rule, right'))

    # ---- 3. left, foot: three controls, one state each, as painted (SCREENS-menus.md line 487): in focus, disabled,
    #         locked with its reason as a plain line under it. The states are made by code (LR239).
    row = Box(left.x, plate.b.y1 + S.pad, pw, S.second_h)
    x = row.x
    spare = (pw - row_w) / len(acts)                               # what the column holds over their need, shared evenly
    for (words, kind, opt), bwid, label in zip(acts, [n + spare for n in needs], ('in focus', 'disabled', 'locked')):
        scr.add(w.button(S, Box(x, row.y, bwid, row.h), words, kind, name=f'{words.text}, {label}', **opt)); x += bwid + S.gap
    scr.add(w.text(S, Box(left.x, row.y1 + S.pad_s, pw, S.line_h('small')), K('menu.main.codex_lock'), 'small', align='right',
                   name='lock reason'))

    # ---- 4. right, top: the run's level and health on one row, the experience bar under it, apart from any stage marker
    row, room = Box(right.x, right.y + hh.over, right.w, right.h - hh.over).cut_top(t['seal'], S.pad)
    sb = row.left(t['seal'])
    scr.add(w.seal(S, sb, name='level seal', star=False))     # the HUD's level seal: the blank wax seal and, on it, the pale star
    star = w.kit_piece('seal.star.pale')                       # P2C-67 (f); kit order 1.6, at the star's painted share of the seal
    if star:
        sw, sh = r05(sb.w * w.STAR_OF_SEAL[0]), r05(sb.h * w.STAR_OF_SEAL[1])
        scr.add(w.part(Box(r05(sb.cx - sw / 2), r05(sb.cy - sh / 2), sw, sh), star, name='level seal star'))
    # the level's plate: the riveted dark pill, the word clear of each rivet by S.pad_s (w.plate_pad: G2R-5 (2)). w.pill()
    # gives S.pad from the plate's end to the word, and the landed `pill.dark` has a rivet in that room: MEASURED on the
    # computer, the rivets reach 20.8 and 21.4 px in on a pill 52 px high and the word began 20 px in (25.2 and 25.9
    # against 20 at 150%), so the word lay on both rivets. Laid here from the same piece, role and style.
    lw = K('run.hud.level', run_level=RUN_LEVEL)
    lh = S.grown(S.pill_h, 'count'); lp = w.pill_plate(S, lh); le = w.plate_pad(S, lp, lh, S.pad)
    lb = Box(row.x + t['seal'] + S.pad_s, r05(row.cy - lh / 2), r05(math.ceil(w.width_of(S, lw, 'count')) + 2 * le + 0.249), lh)
    lv = scr.add(w.text(S, lb, lw, 'count', style=w.style_for('number'), pad=[le, le], part=lp, kind='read', name='run level'))
    hx = lv.b.x1 + S.pad                                       # the health bar follows the level, to the row's end
    hb = Box(hx, row.cy - t['hp_h'] / 2, row.x1 - hx, t['hp_h'])
    scr.add(w.bar(S, hb, HP / MAX_HP, track='bar.health.track', fill='bar.fill.red', name='health bar'))
    scr.add(w.text(S, hb, K('run.hud.health', hp=num(HP), max_hp=num(MAX_HP)), 'hud', name='health'))
    xb, room = room.cut_top(t['xp_h'], 2 * S.pad)
    scr.add(w.bar(S, xb, XP, track='bar.xp.track', fill='bar.fill.cyan', name='experience bar'))

    # ---- 5. right, middle: two rows of six: weapons, relics (the rank in diamonds, no outline colour)
    row, room = room.cut_top(slot_row_h(S), S.pad)
    slot_row(S, scr, row, WEAPONS, 'weapon')
    row, room = room.cut_top(slot_row_h(S), 2 * S.pad)
    slot_row(S, scr, row, RELICS, 'relic')

    # ---- 6. right, foot: the weapon's choice card at the left; at its right the rank 1 Whetstone on a dark row card
    #         and, under it, the one gold balance
    item, frm, to = CARD
    stats = [K(k, **fills) for k, fills, _ in strings.get(f'card.weapon.{item}.rank{to}')['parts']]
    cw, rest_w = room.across([r05(room.w * CARD_SHARE), None], 2 * S.pad)
    card = dict(name=N(item), art=art.path(item, S=S, box=cw), rank_words=K('run.card.rank_change', **{'from': frm, 'to': to}),
                stats=stats, foot=(art.path('relic_whetstone'), K('run.card.partner_evolve', relic=N('relic_whetstone'))),
                badges=[(K('run.card.badge_weapon'), False)], form='tall')
    ch = w.choice_card_h(S, cw.w, card)
    scr.add(w.choice_card(S, Box(cw.x, cw.y + ch.over, cw.w, ch.h), tapped=False, **card))

    rid, key, fills = RELIC
    words_h = w.badge_h(S) + S.pad_s / 2 + S.line_h('name') + S.line_h('small')
    rb = Box(rest_w.x, rest_w.y + ch.over, rest_w.w, words_h + 2 * w.card_in(S, 'dark'))
    scr.add(w.card(S, rb, frame='dark', wide=True, art=art.path(rid, S=S, box=rb), art_size=S.card_well, tapped=False, name=N(rid),
                   badges=[(K('run.card.badge_relic'), False)], lines=[w.L(K(key, **fills), 'small')]))
    scr.add(w.wallet(S, Box(rest_w.x, rb.y1 + 2 * S.pad, rest_w.w, w.wallet_h(S)), WALLET, align='center'))

    scr.propose('The sheet is laid once, on the computer\'s canvas, with no board of four. Why: a swatch is not a '
                'device screen (SCREENS-menus.md line 592), and the widest canvas shows every piece at one size.')
    scr.propose('Numbers are Save A\'s: level 14, health 74 of 110, the ranked build, wallet 1,997, Borderland Keep '
                'Level 4. The experience bar\'s share (52%) is the HUD\'s fixture A. Why: the list names Save A; the '
                'plan states no share of the experience bar for it.')
    scr.propose('The run level\'s plate is laid by the module from `pill.dark` with `w.plate_pad` at each end, not by `w.pill`. '
                'Why: `w.pill` starts the word S.pad in from the plate\'s end, and the landed `pill.dark` has a rivet in that '
                'room, so the word lay on both rivets (G2R-5 (2): a rivet and a word stand evenly).')
    return scr.layout()
