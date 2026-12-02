"""Worked example 3: the parts the Pause and the Store do not use, each proved by a render.

This is NOT the design of any screen. It is a test bed: four small views that show how to call the helpers the
rulings of RULINGS-3 ask for, so a writer can copy the call and see what it draws.

    settings   F8: which control a setting takes; rows that grow, and stack label over control (T1 (2))
    choice     T1 (3): three cards, every one in view at every text size, with no scrolling
    resume     F7: a panel over the dimmed menu, closed by the X at its top right; two different actions
    land       F12: level nodes and the caption ribbon; F3: the lock line in the detail area; chips
    codex      F2, L15: tabs whose labels differ in length (one row; 13 pt on the upright phone); F3: a tooltip
    buy        RULINGS-6 M58: a prompt with a price line and two body lines, CANCEL in focus, over the Store
    refund     a prompt of two paragraphs over this module's own settings view, which carries the banner of rule BN
    results    R38 to R40: the things-won strip, the gold rows, the damage rows; the chest's gold block; K15's squares;
               M65: a lock line of two lines
    reveal     over a run: chrome.title_banner with its counter, w.build_strip, w.caption with a lead, chrome.skip,
               chrome.legend (a controller was used last), w.Scroll(across=True)
    shared     a menu view: the wallet as words, w.tabs(new=), w.chips(wrap=False), w.turning, w.text_box(lines=,
               hint=), w.lettering, chrome.dock(lone=True), chrome.legend (keys), w.sheet_caption
    fallen     chrome.side_panel beside the rider with its local dim (R36), the short title banner, a prompt with facts
    part2      G2R-13 Part 2 (P2-55): w.notice, w.parchment_strip, w.fact_rows, w.gold_block, a gold second2, row pips,
               chrome.lock_line in the role `lock`, a word in the role `call`

Run: python3 make.py _example_parts --text-scale all
"""
from dk import art, chrome, widgets as w
from dk.box import Box
from dk.chrome import Screen
from dk.el import K, N, F, num, caps, text

ID = 'EX3'
TITLE = 'Parts'
SHEETS = []

DETAIL_W = 300         # PROPOSAL, for this test bed only: the detail pane beside the route on the wide shapes


def moments():
    return [{'id': 'settings', 'entry': 'test bed', 'state': {}, 'note': 'toggle, slider, stepper, value rows; a help line; a section strip'},
            {'id': 'choice', 'entry': 'test bed', 'state': {}, 'note': 'three cards laid by choice_fit; no list, no scrolling'},
            {'id': 'resume', 'entry': 'test bed', 'state': {}, 'note': 'F7: the Resume panel with its X; RESUME gold, ABANDON iron'},
            {'id': 'land', 'entry': 'test bed', 'state': {'selected': 3}, 'note': 'nodes, a caption ribbon, chips, and a locked level whose lock line stands in place of START'},
            {'id': 'codex', 'entry': 'test bed', 'state': {'tab': 1}, 'note': 'three tabs of unequal words in one row; a locked button with its tooltip'},
            {'id': 'buy', 'entry': 'test bed', 'state': {}, 'note': 'the Buy prompt over the Store example: price line, two body lines, CANCEL in focus'},
            {'id': 'refund', 'entry': 'test bed', 'state': {}, 'note': 'the Refund prompt over the settings view of this file, under the banner `Progress cannot be saved`'},
            {'id': 'results', 'entry': 'test bed', 'state': {}, 'note': 'things won, gold rows, damage rows, the chest gold block twice, square pips, a two-line lock line'},
            {'id': 'reveal', 'entry': 'test bed', 'state': {}, 'note': 'title banner and counter, build strip, caption with a lead, Skip, the key legend, a row that scrolls sideways'},
            {'id': 'shared', 'entry': 'test bed', 'state': {}, 'note': 'NEW on a tab, a chip row that scrolls, turn arrows with caps, a text box of three lines, lettering, a lone main action'},
            {'id': 'fallen', 'entry': 'test bed', 'state': {}, 'note': 'a side panel beside the rider with its local dim; the short title; a prompt with two facts'},
            {'id': 'part2', 'entry': 'test bed', 'state': {}, 'note': 'G2R-13 Part 2: the notice plate (one sentence, two lessons, a gold name), the parchment strip, fact rows in three forms, the gold block, the gold second2, row pips, the lock lines, a call'},
            {'id': 'part2b', 'entry': 'test bed', 'state': {}, 'note': 'G2R-13 Part 2, the stamp: a button with its price, the note part, the well with lined rows, the small key cap on its slot, a node with a tick, plain turn arrows, the foot bar; the header seal lapping the page top on the upright phone'},
            {'id': 'buy2', 'entry': 'test bed', 'state': {}, 'note': 'the Buy prompt by its named width with a note, the wallet drawn again above the dim layer'},
            {'id': 'restart2', 'entry': 'test bed', 'state': {}, 'note': 'a prompt that loses a run: Cancel gold, the action warn with its icon; stacked on the upright phone, the action above'},
            {'id': 'frame', 'entry': 'test bed', 'state': {}, 'note': 'the page\'s riveted frame (iPad and computer only, P2C-96 (d)) and the parchment panel with its four corner ornaments'}]


def build(S, m):
    scr = Screen(S, f'{TITLE}, {m["id"]}', ID)
    if m['id'] not in ('buy', 'refund', 'reveal', 'fallen', 'buy2', 'restart2'): scr.add(w.backdrop(S))          # a prompt's parent and the HUD bring their own
    return {'settings': settings, 'choice': choice, 'resume': resume, 'land': land, 'codex': codex,
            'buy': buy, 'refund': refund, 'results': results, 'reveal': reveal, 'shared': shared, 'fallen': fallen, 'part2': part2, 'part2b': part2b, 'buy2': buy2, 'restart2': restart2, 'frame': frame}[m['id']](S, scr, m['state'])


def settings(S, scr, st):
    head = scr.add(chrome.header(S, K('menu.settings.title')))
    col = head.body if S.is_phone else head.body.centre(w=S.pt(560))       # PROPOSAL, test bed: a column of rows 560 pt wide at most
    lst = w.Scroll(S, col, name='settings list')
    wd = lst.content.w
    # F8. One row per setting; the kind of control follows what the setting is. Each row is asked for its height.
    rows = [('strip', K('menu.settings.group_sound')),
            ('slider', K('menu.settings.audio_master_pct.label'), 0.7, F('70%', 'Master volume')),      # a range with a step
            ('toggle', K('menu.settings.audio_mute_background.label'), True),                           # on and off
            ('strip', K('menu.settings.group_display')),
            ('stepper', K('menu.settings.text_size_pct.label'), K('menu.settings.choice.text_100')),   # a choice among listed values
            ('toggle', K('menu.settings.offscreen_arrows.label'), False, K('menu.settings.offscreen_arrows.help')),
            ('value', K('menu.settings.language.label'), K('menu.settings.choice.en')),  # a value, no control
            ('open', K('menu.settings.key_bindings.label'))]                                            # opens its own view
    y = 0
    for r in rows:
        kind, label = r[0], r[1]
        if kind == 'strip':
            e = lst.add(w.section_strip(S, Box(0, y, wd, w.strip_h(S)), label)); y += e.b.h + S.gap; continue
        help_ = r[3] if kind == 'toggle' and len(r) > 3 else None
        shown = r[3] if kind == 'slider' else r[2] if kind in ('stepper', 'value') else None
        h = w.setting_row_h(S, label, wd, 'value' if kind == 'open' else kind, shown=shown, help=help_)
        b = Box(0, y, wd, h); y += h + S.gap
        if kind == 'slider': lst.add(w.slider_row(S, b, label, r[2], shown))
        elif kind == 'toggle': lst.add(w.toggle_row(S, b, label, r[2], help=help_))
        elif kind == 'stepper': lst.add(w.stepper_row(S, b, label, shown, at_start=True))
        elif kind == 'value': lst.add(w.value_row(S, b, label, shown))
        else: lst.add(w.value_row(S, b, label, tapped=True))
    scr.add(lst)
    return scr.layout()


def choice(S, scr, st):
    # T1 (3). A screen that offers a choice shows every choice with no scrolling. Give choice_fit the room and the
    # cards' own words; it returns the boxes, the well's size and what the cards of one hand share (.kw: one name
    # size, one stat column), and stops if the cards cannot all be in view. The cards are choice cards
    # (w.choice_card, G2R-13 point 28): one under the other on the phones, side by side on the wide shapes.
    scr.add(w.dim(S, 'play'))
    cards = [dict(name=N('greatsword'), art=art.path('greatsword'), kind=K('card.element.steel'), rank_words=K('run.card.rank_new'),
                  desc=K('card.weapon.greatsword.desc'), foot=K('run.card.partner_evolve', relic=N('relic_whetstone')),
                  badges=[(K('run.card.badge_weapon'), False)]),
             dict(name=N('knight_lance'), art=art.path('knight_lance'), kind=K('card.element.steel'), rank_words=K('run.card.rank_new'),
                  desc=K('card.weapon.knight_lance.desc'),         # no foot: a weapon with no partner says nothing (P2C-179 (f) struck `run.card.partner_none`)
                  badges=[(K('run.card.badge_weapon'), False), (K('run.card.badge_new'), True)]),
             dict(name=N('relic_whetstone'), art=art.path('relic_whetstone'), rank_words=K('run.card.rank_new'),
                  desc=K('card.relic.whetstone.desc'), foot=K('run.card.partner_evolves_one', base_weapon=N('greatsword')),
                  badges=[(K('run.card.badge_relic'), False)])]
    hh = w.head_h(S, S.page.w, K('run.card.title'), form='bare')            # the head part: the word alone, by fit
    hb, room = Box(S.page.x, S.page.y + hh.over, S.page.w, S.page.h - hh.over).cut_top(hh.h, S.pad)
    scr.add(w.head(S, hb, K('run.card.title'), form='bare'))
    across = not S.is_phone          # the phones stack their cards (point 20 (b), (g)); iPad and computer lay them side by side, as painted
    # A hand that does not hold whole at a Text size is shown ONE OPEN (RULINGS-G2, third corrections list 20 (f),
    # fourth list 22 (c), (d)): every choice stays in view, the one in focus shows its lines. Which shape and size
    # that is, the screen's writer fixes by a count of its heaviest hand; it never changes with the hand. Here:
    # the two phones at 125% and 150%.
    one_open = S.is_phone and S.text_scale > 1.0; at = 0                     # `at`: the choice in focus, the first on arrival
    if one_open and S.name == 'sideways_phone':
        # two halves: the choices closed and stacked at the left, as wide as the widest asks; at the right one pane
        # as high as the hand with the lines of the choice in focus. The row in focus and the pane wear one rim.
        shut = [dict(c, open=False) for c in cards]
        lw = min(max(w.choice_card_w(S, c) for c in shut), room.w - S.pad - S.pt(160))
        fit = w.choice_fit(S, room.left(lw), shut, face='choice', valign='top')
        for i, (cell, c) in enumerate(zip(fit.cells, shut)):
            scr.add(w.choice_card(S, cell, **fit.kw, **c, state='selected' if i == at else None, focus=(i == at and not S.is_touch)))
        hand = fit.b.bottom(fit.b.h - fit.over)
        pane = Box(room.x + lw + S.pad, hand.y, room.w - lw - S.pad, max(hand.h, w.choice_pane_h(S, room.w - lw - S.pad, cards[at])))
        scr.add(w.choice_pane(S, pane, stats=cards[at].get('stats', ()), desc=cards[at].get('desc'), foot=cards[at].get('foot')))
        return scr.layout()
    if one_open: cards = [dict(c, open=(i == at)) for i, c in enumerate(cards)]
    fit = w.choice_fit(S, room, cards, across=across, face='choice', valign='top')     # it keeps the room the riding badges take over a card
    for i, (cell, c) in enumerate(zip(fit.cells, cards)):
        scr.add(w.choice_card(S, cell, **fit.kw, **c, state='selected' if i == at else None, focus=(i == at and not S.is_touch)))
    return scr.layout()


def resume(S, scr, st):
    # F7. Not a prompt: it offers two different actions and leaving is a third, so it is a panel with the X.
    # The panel is as high as what it holds: ask each part its height in the panel's inner width, then add.
    note = w.L(K('menu.resume.boss_note'), 'body', lines=3)
    info = [w.L(K('menu.main.land_line', land=N('LA1'), level=4), 'name', lines=2),
            w.L(K('menu.resume.clock', clock='07:42'), 'small', tone='dim')]
    title = K('menu.resume.title')
    pw = chrome.panel_width(S, title); iw = pw - 2 * S.panel_in   # as wide as its head asks: never a phone number times S.pt()
    pair = [(K('menu.resume.abandon'), 'second'), (K('menu.resume.resume'), 'main', {'focus': not S.is_touch})]
    side = w.buttons_step(S, [(iw, pair)]) != 'stack'             # ask; never test a width of your own
    acts_h = w.row_h(S, pair) if side else S.main_h + S.gap + S.second_h
    words_h = sum(x.h(S, iw) for x in info) + S.pad_s + note.h(S, iw)
    hd = w.head_h(S, iw, title)                                   # the head part's height and the seal's rise over the panel
    ph = S.panel_in + hd.h + S.pad + words_h + S.pad + acts_h + S.panel_in
    mo = scr.add(chrome.modal(S, pw, ph, head=title))
    acts, body = mo.inner.cut_bottom(acts_h, S.pad)
    scr.add(w.lines(S, body, info + [note], align='center', name='saved run'),
            chrome.dock(S, acts, pair))
    return scr.layout()


def land(S, scr, st):
    head = scr.add(chrome.header(S, N('LA1')))
    room = head.body
    # Chips: the box is their touch space; they take a new row when the row is full.
    chip_keys = [K('menu.codex.filter_all'), N('LA1'), N('LA2')]
    cb, room = room.cut_top(w.chips_h(S, chip_keys, room.w), S.gap)
    scr.add(w.chips(S, cb, chip_keys, selected=1))
    # The caption ribbon: 36 pt or more, 8 pt free above and below its words (F12). Ask for its height.
    cap_w = K('run.teach.first_boss')
    cap, room = room.cut_top(w.caption_h(S, cap_w, room.w), S.pad)
    scr.add(w.caption(S, cap, cap_w))
    # The route and the detail pane of the selected level.
    if S.is_upright: route, pane = room.down([None, S.pt(150)], S.pad)
    else: route, pane = room.across([None, S.pt(DETAIL_W)], S.pad)
    # F12. Nodes: square, S.seal across or more, 56 pt at most on the phones; 8 pt or more between them.
    side = S.seal; n = 5; states = ['cleared', 'current', 'open', 'locked', 'locked']
    step = min((route.w - side) / (n - 1), side + S.pt(40))
    x0 = route.cx - (step * (n - 1) + side) / 2
    for i in range(n):
        b = Box(x0 + i * step, route.cy - side / 2 + (S.pt(14) if i % 2 else -S.pt(14)), side, side)
        scr.add(w.node(S, b, states[i], F(str(i + 1), 'level number'), focus=(i == st['selected'] and not S.is_touch),
                       mark='boss_skull' if i == 4 else None))
    # F3. The level panel is a detail area: a locked level shows its lock line there, in place of START.
    p = scr.add(w.panel(S, pane, K('menu.land.level', level=st['selected'] + 1)))
    locked = states[st['selected']] == 'locked'
    if locked: scr.add(chrome.lock_line(S, p.inner, K('menu.land.level_lock')))
    else: scr.add(chrome.dock(S, p.inner, [(K('menu.land.start'), 'main')]))
    return scr.layout()


def codex(S, scr, st):
    head = scr.add(chrome.header(S, K('menu.codex.title')))
    room = head.body if S.is_phone else head.body.centre(w=S.pt(560))
    # F2 and RULINGS-G2 G2R-13 correction 13. The widget lays the tabs itself, in the ruled order: equal widths at
    # the kind's size; else each its label plus equal side room, down to S.pad_s; else the whole set at the floor;
    # else two lines. One size for the set. A view names the rows it allows (rows=); with none named the set has
    # one row (point 18), as the upright Codex does. A module picks no size and no width; it asks for the height.
    items = [K('menu.codex.tab_armoury'), K('menu.codex.tab_bestiary'), K('menu.codex.tab_achievements')]
    tb, room = room.cut_top(w.tabs_h(S, items, room.w, rows=2), S.pad)        # rows=2: three tabs with their words between the rivets (P2C-135 (a)) ask two rows on the upright phone
    scr.add(w.tabs(S, tb, items, selected=st['tab'], rows=2))
    # F3. A locked thing with no detail area (a button of the Main menu) says why in a tooltip.
    bb = room.top(S.second_h).centre(w=S.pt(200))
    btn = scr.add(w.button(S, bb, K('menu.main.stable'), 'second', state='locked'))
    scr.add(w.tooltip(S, btn.b, K('menu.main.stable_lock'), within=room))
    return scr.layout()


def buy(S, scr, st):
    # The parent: another module's moment, built whole for this shape and Text size, under the prompt's dim layer.
    scr.add(chrome.parent(S, '_example_store', 'buy'))
    # RULINGS-6 M58: title, the price on its own line, body lines at `body`, CANCEL left and BUY right; M56: a weapon
    # or a look opens with CANCEL in focus. The ring is drawn where the device last used is not touch.
    scr.add(chrome.prompt(S, K('menu.upgrades.buy_title', item_caps=caps(N('pyre_nova'))),
                          [K('menu.store.found_note'), K('menu.upgrades.buy_final')],
                          K('menu.store.buy'), K('menu.common.cancel'), price=6000, focus='cancel'))
    return scr.layout()


def refund(S, scr, st):
    # The parent is a moment of this file; banner= gives it the standing banner of rule BN, under its header.
    scr.add(chrome.parent(S, '_example_parts', 'settings', banner='cannot_save'))
    scr.add(chrome.prompt(S, K('menu.upgrades.refund_title'),
                          [K('menu.upgrades.refund_body', amount=num(1240)), K('menu.upgrades.refund_saved')],
                          K('menu.upgrades.refund'), K('menu.common.cancel'), kind='warn', focus='cancel'))
    return scr.layout()


def results(S, scr, st):
    head = scr.add(chrome.header(S, K('run.victory.title')))
    room = head.body if S.is_upright else head.body.centre(w=S.pt(760)) if not S.is_phone else head.body
    # R38. Things won stand in one strip under the title, never in the rows that scroll.
    won = [K('run.result.mount_won', mount=N('mount_giant_boar')), K('run.result.land_open', land=N('LA2')),
           (K('run.result.weapon_revealed', weapon=N('pyre_nova')), K('run.result.weapon_price', price=num(400)))]
    foot = S.main_h + S.dock_pad + S.gap
    left, right = (room, None) if S.is_upright else room.across(2, S.pad)
    if right is not None and w.won_strip_h(S, left.w, won) + S.gap + foot + S.row_h > left.h:
        # the strip would leave the rows under it no room (the sideways phone at a larger text size): it lies
        # across both columns, where its lines are fewer, and the columns stand under it
        wb, room = room.cut_top(w.won_strip_h(S, room.w, won), S.gap)
        left, right = room.across(2, S.pad); rest = left
    else:
        wb, rest = left.cut_top(w.won_strip_h(S, left.w, won), S.gap)
    scr.add(w.won_strip(S, wb, won))
    # The rows that scroll: gold lines; the total as the Results lays it (P2C-80 (a): no label: a rule, the gold block,
    # the note centred under it); then the achievement lines (R39), then the damage rows.
    rows = [w.R(K('run.result.collected'), 1040), w.R(K('run.result.ground_chests'), 60),
            w.R(K('run.result.survival_bonus', n=3), 90), w.R(K('run.result.clear_bonus'), 120)]
    rows2 = [w.R(K('run.result.achievement_moved', achievement=N('achievement_forge_master'), done=3, count=5), kind='detail', tone='dim'),
             w.R(K('run.result.damage_heading'), kind='head')]
    note = w.L(K('run.result.banked'), 'small', tone='dim', lines=2)
    dmg = [(art.path('greatsword'), N('greatsword'), F(num(48210), 'damage'), K('run.result.damage_dps', dps=65)),
           (art.path('pyre_nova'), N('pyre_nova'), F(num(9120), 'damage'), K('run.result.damage_dps', dps=12)),
           (None, N('mount_giant_boar'), F(num(310), 'damage'), None)]
    lock = [K('menu.map.land_lock', lord=N('enemy_la1_castellan_vane')), K('menu.map.lock_place', land=N('LA1'))]

    def extras(lst, y):
        # The chest's gold block, plain and with a war chest's line; the squares of K15 on a row and set large; a
        # lock line of two lines. Every part is asked for its height; the column scrolls where it is too tall.
        wd = lst.content.w
        for h, make in ((w.gold_block_h(S), lambda b: w.gold_block(S, b, 150, align='left')),
                        (w.gold_block_h(S, war=True), lambda b: w.gold_block(S, b, 550, war=300, align='left')),
                        (w.row_plate_h(S, wd), lambda b: w.row_plate(S, b, N('greatsword'), marks=(2, 5, 'square'), tapped=False)),
                        (S.pip_l, lambda b: w.pips(S, b, 2, 5, kind='square', large=True)),
                        (chrome.lock_line_h(S, wd, lock, dock=False), lambda b: chrome.lock_line(S, b, lock, dock=False))):
            lst.add(make(Box(0, y, wd, h))); y += h + S.gap

    lst = w.Scroll(S, Box(rest.x, rest.y, rest.w, rest.h - foot), name='results rows')
    wd = lst.content.w; h0 = w.result_rows_h(S, wd, rows); bh = w.gold_block_h(S); nh = note.h(S, wd)
    lst.add(w.result_rows(S, Box(0, 0, wd, h0), rows, name='gold lines'))
    lst.add(w.group(Box(0, h0, wd, S.pad_s + bh + nh), [
        w.rule(S, Box(0, h0, wd, S.pad_s), name='rule above the total'),
        w.gold_block(S, Box(0, h0 + S.pad_s, wd, bh), 1310, name='total gold'),
        note.make(S, Box(0, h0 + S.pad_s + bh, wd, nh), align='center', name='total gold note')], 'total gold: the gold block and its note', role='read'))
    y2 = h0 + S.pad_s + bh + nh + S.pad_s; hr = w.result_rows_h(S, wd, rows2); h1 = y2 + hr
    lst.add(w.result_rows(S, Box(0, y2, wd, hr), rows2))
    h2 = w.damage_rows_h(S, wd, dmg)
    lst.add(w.damage_rows(S, Box(0, h1 + S.pad_s, wd, h2), dmg, top=0))
    if right is None: extras(lst, h1 + S.pad_s + h2 + S.pad)
    scr.add(lst)
    if right is not None:
        col = w.Scroll(S, right, name='parts column'); extras(col, 0); scr.add(col)
    scr.add(chrome.dock(S, Box(left.x, left.y1 - S.main_h - S.dock_pad, left.w, S.main_h + S.dock_pad), [(K('run.victory.continue'), 'main')]))
    return scr.layout()


LANDS = ['LA%d' % i for i in range(1, 9)]          # the eight lands' ids (GAME-PLAN-catalogue.md headings)
BUILD = [('greatsword', 3), ('knight_lance', 5), ('spiked_flail', 1), None, None, None,
         ('relic_gilded_spurs', 2), ('relic_whetstone', 1), None, None, None, None]


def reveal(S, scr, st):
    # A reveal over a run. The HUD lays its own field. A controller was used last, so the legend and the ring show.
    if S.is_touch: S = scr.S = S.using(device='pad')
    scr.add(chrome.hud(S, {'paused': True}, dim='play'))      # the dim over live play (black 75%) lies under the HUD's readouts
    # 1. The title: header.plate at its kit size, the crest over its top edge, the counter under it.
    queue = K('run.card.queue', **{'from': 1, 'to': 3})
    head = scr.add(chrome.title_banner(S, K('run.chest.title'), counter=queue))
    # 2. Skip stands at the bottom left and holds the focus; the legend stands at the foot of what is left.
    sk = scr.add(chrome.skip(S))
    foot = Box(sk.b.x1 + S.pad, sk.b.y, S.box.x1 - sk.b.x1 - S.pad, sk.b.h)
    scr.add(chrome.legend(S, [({'keys': 'Space', 'pad': ('A', 'cap.round')}, K('run.chest.skip'))], foot, align='right'))
    room = Box(head.rest.x, head.rest.y, head.rest.w, sk.rest.y1 - head.rest.y)
    # 3. The build strip: six across, rank pips, one ready slot, empty slots at low opacity. Ask for its height.
    sb, room = room.cut_top(w.build_strip_h(S, room.w, BUILD, cols=6), S.pad)
    scr.add(w.build_strip(S, sb, BUILD, cols=6, ready=(1,)))
    # 4. A caption with a lead: a picture or an icon before the words.
    lead = art.path('greatsword')
    words_ = K('run.found.banner', weapon=N('greatsword'))
    if w.caption_h(S, words_, room.w, lead=lead) <= room.h:          # the test bed's own room, as for the row below
        cb, room = room.cut_top(w.caption_h(S, words_, room.w, lead=lead), S.pad)
        scr.add(w.caption(S, cb, words_, lead=lead))
    # 5. A row that scrolls sideways (R27): five cells, the third brought into view, the next one cut at the edge.
    if room.h >= S.pt(60):          # the test bed's own room: where the shape has the height left
        row = w.Scroll(S, room.top(min(room.h, S.pt(96))), across=True, name='cards row')
        cells = row.cols(5, S.pt(150))
        for i, c in enumerate(cells): row.add(w.placeholder(S, c, f'card {i + 1}'))
        row.reveal(cells[2])
        scr.add(row)
    return scr.layout()


def shared(S, scr, st):
    if not S.is_touch: S = scr.S = S.using(device='keys')
    # The wallet as words where it is not a number yet (rule FX).
    head = scr.add(chrome.header(S, K('menu.store.title'), coins=F('\u2013', 'wallet: not modelled (rule FX)')))
    room = head.body if S.is_phone else head.body.centre(w=S.pt(640))       # PROPOSAL, test bed
    # The legend first: it takes the foot when keys or a controller were used last, and nothing on touch.
    lg = scr.add(chrome.legend(S, [('[', K('menu.remap.turn_plinth_left')), (']', K('menu.remap.turn_plinth_right')), ('Esc', K('menu.common.back'))], room))
    # One main action that stands alone: S.main_max_w wide at most.
    dock = scr.add(chrome.dock(S, lg.rest, [(K('menu.store.buy'), 'main')], lone=True))
    room = dock.rest
    # NEW on a tab (M53): the badge stands above the tab's top right corner; tabs_h(..., new=) gives the room.
    # The tabs take the whole width: one row, the kind's size (a set in half the width would step its letters down).
    items = [K('menu.store.tab_weapons'), K('menu.store.tab_armour'), K('menu.store.tab_dyes')]
    tb, room = room.cut_top(w.tabs_h(S, items, room.w, new=(1,)), S.gap)
    scr.add(w.tabs(S, tb, items, selected=0, new=(1,)))
    # A row of chips that scrolls sideways (G19): it fades out at each side where more of it lies, and the chosen one
    # is brought whole into view, clear of the fade (P2C-120). It takes the whole width: in half of it the chosen chip
    # at 150% is wider than the window less its two fades, and the library stops.
    lands = [K('menu.codex.filter_all')] + [N(l) for l in LANDS]
    cb, room = room.cut_top(w.chips_h(S, lands, room.w, wrap=False), S.gap)
    scr.add(w.chips(S, cb, lands, selected=5, wrap=False))
    if S.is_wide: room, right = room.across(2, S.pad)       # the wide shapes: the turning thing stands beside the list
    # A text box of three lines with its hint.
    n = next((n for n in (3, 2, 1) if room.h >= w.text_box_h(S, n)), 0)      # the test bed's own room: fewer lines where the height is short
    if n:
        fb, room = room.cut_top(w.text_box_h(S, n), S.gap)
        scr.add(w.text_box(S, fb, lines=n, hint=K('menu.save.import_paste')))
    # A thing shown in the round (Store, Outfitter, Loadout, Stable): the figure on its plinth and the turn arrows at
    # the lower corners, each with its cap under it when keys or a controller were used last (w.turning).
    if S.is_wide: room = right
    ab, room = room.cut_bottom(min(room.h, max(w.turn_arrows_h(S), S.pt(120))), S.gap)
    if w.turning_fits(S, ab): scr.add(w.turning(S, ab, 'armour_tourney_champion', name='the thing that turns'))
    # Lettering, where there is the height.
    if room.h >= w.lettering_h(S, S.is_phone): scr.add(w.lettering(S, room, K('menu.ending.title'), compact=S.is_phone))      # compact on the phones
    scr.add(w.sheet_caption(S, Box(S.box.x, S.box.y1 - S.line_h('fine'), S.pt(220), S.line_h('fine')), 'test bed: not a screen'))
    return scr.layout()


def fallen(S, scr, st):
    from dk import hud
    st_ = {'damage_numbers': 'off'}          # the run is over: no hit numbers under the panel
    scr.add(chrome.hud(S, st_))
    rider = hud.rooms(S, st_)['rider']
    sp = scr.add(chrome.side_panel(S, S.pt(300), S.pt(300), rider=rider))
    tb = scr.add(chrome.title_banner(S, K('run.card.title'), sp.inner, short=True, counter=K('run.card.queue', **{'from': 1, 'to': 3})))
    scr.add(chrome.dock(S, tb.rest, [(K('run.victory.continue'), 'main')], lone=True))
    if S.name == 'computer':        # a prompt with facts, on one shape only so the side panel can be looked at on the rest
        scr.add(chrome.prompt(S, K('menu.store.buy'), K('menu.land.found_hint'), confirm=K('menu.store.buy'), cancel=K('menu.common.back'), price=150,
                              facts=[(K('menu.upgrades.now'), K('menu.upgrades.value_pct', pct=10)), (K('menu.upgrades.next'), K('menu.upgrades.value_pct', pct=20))]))
    return scr.layout()


def part2(S, scr, st):
    """The parts of G2R-13 Part 2 (P2-55), each asked for its height; the column scrolls where it is too tall."""
    head = scr.add(chrome.header(S, K('menu.settings.title')))
    room = head.body if S.is_phone else head.body.centre(w=S.pt(640))
    lst = w.Scroll(S, room, name='part 2 parts'); wd = lst.content.w
    lessons = [K('run.teach.first_card'), K('run.teach.first_card_tools')]
    away = K('run.boss.escaped', boss=N('enemy_la1_castellan_vane'))
    found = K('run.found.banner', weapon=N('greatsword'))
    recipe = K('run.result.weapon_revealed', weapon=N('pyre_nova'))          # the test bed's stand-in for the recipe line (its key is ordered, P2-54)
    facts = [(K('run.result.collected'), F(num(1040), 'gold')), (K('run.result.ground_chests'), F(num(75), 'gold'))]
    saves = [(K('menu.resume.level', level=4), K('menu.save.import_version', version=1))]
    lock = [K('menu.map.land_lock', lord=N('enemy_la1_castellan_vane')), K('menu.map.lock_place', land=N('LA1'))]
    aw = w.notice_w(S, away, most=wd); sw = w.parchment_strip_w(S, recipe, most=wd)
    call = K('run.teach.ride')
    parts = (
        # P2-5: the notice plate. One sentence as wide as its words; two lessons in one plate; a found weapon's name in gold
        (w.notice_h(S, away, aw), lambda b: w.notice(S, b.centre(w=aw), away)),
        (w.notice_h(S, lessons, wd), lambda b: w.notice(S, b, lessons)),
        (w.notice_h(S, found, wd), lambda b: w.notice(S, b, found, gold=[N('greatsword')])),
        # P2-5: the parchment strip (the evolution's recipe line)
        (w.parchment_strip_h(S, recipe, sw), lambda b: w.parchment_strip(S, b.centre(w=sw), recipe)),
        # P2-4: fact rows. Bare lines with a hair line between; on plates; as cells (the upright Import prompt's form)
        (w.fact_rows_h(S, wd, facts, lined=True), lambda b: w.fact_rows(S, b, facts, lined=True, name='stats')),
        (w.fact_rows_h(S, wd, saves, form='plate', gold=False), lambda b: w.fact_rows(S, b, saves, form='plate', gold=False, name='save facts')),
        (w.fact_rows_h(S, wd, saves, form='cells', gold=False), lambda b: w.fact_rows(S, b, saves, form='cells', gold=False, name='save cells')),
        # P2-55: the gold block, with the war chest's line under it
        (w.gold_block_h(S, war=True), lambda b: w.gold_block(S, b, 550, war=300)),
        # P2-26: the gold face of second2, the one thing to do next on Main
        (S.second2_h, lambda b: w.button(S, b, K('menu.main.level_select'), 'second2', gold=True, helper=K('menu.main.land_line', land=N('LA1'), level=4))),
        # P2-55: row pips; P2-3: the lock lines; P2-7: a call
        (S.pip_row, lambda b: w.pips(S, b, 2, 5, kind='square', row=True)),
        (chrome.lock_line_h(S, wd, lock, dock=False), lambda b: chrome.lock_line(S, b, lock, dock=False)),
        (S.line_h('call'), lambda b: text(S, b, call, 'call', name='a call')),
    )
    y = 0
    for h, make in parts:
        lst.add(make(Box(0, y, wd, h))); y += h + S.gap
    scr.add(lst)
    return scr.layout()


def part2b(S, scr, st):
    """The parts of the Part 2 stamp, each asked for its height; the column scrolls where it is too tall."""
    # P2-44, `store 2`: the seal laps the page top (upright phone); coins_most=True: laid for the fullest wallet, so the form holds
    head = scr.add(chrome.header(S, K('menu.settings.title'), coins=1240, lap=True, coins_most=True))
    room = head.body if S.is_phone else head.body.centre(w=S.pt(640))
    lst = w.Scroll(S, room, name='part 2 stamp parts'); wd = lst.content.w
    buy = K('menu.store.buy'); bw = w.button_w(S, buy, 'main', price=6000)
    warn = K('menu.upgrades.refund_saved')
    rows = [(K('menu.settings.audio_mute_background.label'), True), (K('menu.settings.offscreen_arrows.label'), False)]
    rh = max(w.setting_row_h(S, k, wd, 'toggle', lined=True) for k, _ in rows)
    wh = 2 * rh + 2 * (w.lined_well(S, Box(0, 0, wd, 100)).inner.y)
    equip = K('menu.outfitter.equip'); store = [w.L(K('menu.outfitter.get_in_store'), 'name', tone='plain', lines=2)]
    fh = w.foot_bar_h(S, wd, [store])
    found = K('menu.land.found_named', weapon=N('greatsword'))
    two = [w.L(K('menu.settings.title'), 'label'), w.L(F('99', 'a level number'), 'value')]
    heads = [K('menu.loadout.rider'), K('menu.loadout.mount'), K('menu.loadout.starter')]; hw = w.section_head_w(S, heads)
    gh = 2 * w.row_in(S) + w.section_head_h(S, 'lead') + w.turn_box(S)
    codex = K('menu.codex.title'); lw_ = w.button_w(S, codex, 'second', state='locked')
    call = K('run.teach.ride'); spw, sph = w.part_size('timer.flourish', h=S.drawn('call') / 2); ch = S.grown(S.cap_h, 'fine'); cw = 2 * ch + S.pad_s / 2
    nkw = dict(role='call', lead_w=cw, lead_h=ch, trail='timer.flourish', trail_w=spw, trail_h=sph)

    def caps2(b):
        return [w.cap(S, b.left(b.h), 'A'), w.cap(S, b.right(b.h), 'D')]

    def group(b):
        inner = b.inset(w.row_side(S), w.row_in(S)); hd = w.section_head(S, inner, heads[1], form='lead')
        return [w.part(b, 'plate.row', name='group plate'), *hd, w.turn_arrows(S, Box(inner.x, hd.foot, inner.w, w.turn_box(S)), caps=False, plain=True)]

    def side(b):
        inner = b.inset(w.row_side(S), 0); hd = w.section_head(S, inner, heads[0], form='side', width=hw)
        return [w.part(b, 'plate.row', name='side group plate'), *hd, w.turn_arrows(S, hd.rest.centre(h=w.turn_box(S)), caps=False, plain=True)]

    def well(b):
        wl = w.lined_well(S, b); out = [wl]; y = wl.inner.y
        for i, (k, on) in enumerate(rows):
            out.append(w.toggle_row(S, Box(wl.inner.x, y, wl.inner.w, rh), k, on, lined='last' if i == len(rows) - 1 else True)); y += rh
        return out

    parts = (
        # SHARED N11: the price on the plate with the word; a dead plate still reads its price
        (S.main_h, lambda b: w.button(S, b.left(bw), buy, 'main', price=6000)),
        (S.main_h, lambda b: w.button(S, b.left(bw), buy, 'main', price=6000, state='disabled')),
        # the note part: a warning triangle and words on a dark plate; bare words
        (w.note_h(S, warn, wd), lambda b: w.note(S, b, warn)),
        (w.note_h(S, warn, wd, icon=False, plate=False), lambda b: w.note(S, b, warn, icon=False, plate=False)),
        # P2C-60 (e): a line in `small` on the note plate, as wide as its words ask on one line (note_w), centred
        (w.note_h(S, warn, w.note_w(S, warn, most=wd, icon=False, role='small'), icon=False, role='small'),
         lambda b: w.note(S, b.centre(w=w.note_w(S, warn, most=wd, icon=False, role='small')), warn, icon=False, role='small', name='note in small')),
        # `store 8`: the price on its pill, no plus sign
        (w.gold_block_h(S), lambda b: w.price_pill(S, b, 6000)),
        # `settings 5`: the well with lined rows
        (wh, well),
        # `remap_keys 12`: the small key cap on its slot
        (w.turn_box(S), lambda b: w.cap(S, b.left(w.turn_box(S)), 'W', slot=True)),
        # P2-46: a node with the tick under its number
        (S.node_seal, lambda b: w.node(S, b.left(S.node_seal), 'cleared', F('3', 'a level number'), under='tick')),
        # a badge that carries an icon alone (a locked door's tab)
        (w.badge_h(S), lambda b: w.badge(S, b, None, icon='padlock')),
        # P2-48: plain turn arrows, free at the sides
        (w.turn_box(S), lambda b: w.turn_arrows(S, b, caps=False, plain=True)),
        # P2-22, P2-49: the foot bar, with its button and with words in its place
        (fh, lambda b: w.foot_bar(S, b, action=equip)),
        (fh, lambda b: w.foot_bar(S, b, lines=store, name='foot bar, words')),
        # P2C-4: the notice plate's flat skin, for a notice that passes (the lesson's skin is the default)
        (w.notice_h(S, found, wd, skin='notice'), lambda b: w.notice(S, b, found, gold=[N('greatsword')], skin='notice')),
        # P2C-10: the gold block, the war chest's line on its pill just over it
        (w.gold_block_h(S, True), lambda b: w.gold_block(S, b, 1240, war=500)),
        # P2C-45 (j): a group's head at its frame's top left, one rule with the diamond to its right; a head at a row's side
        (gh, group),
        (2 * w.row_in(S) + w.turn_box(S), side),
        # a locked button is asked for with its state: the padlock the tool draws counts in its width
        (S.second_h, lambda b: w.button(S, b.left(lw_), codex, 'second', state='locked')),
        # a notice with a lead wider than high and a part after its words (the ride lesson: P2C-41 (i))
        (w.notice_h(S, call, wd, 1, lead=caps2, **nkw), lambda b: w.notice(S, b.left(w.notice_w(S, call, most=wd, lead=caps2, **nkw)), call, lines=1, lead=caps2, **nkw)),
        # P2C-51 (b): a notice that follows the words it shows, not its key's widest fill
        (w.notice_h(S, found, wd, skin='notice', follow=True), lambda b: w.notice(S, b.left(w.notice_w(S, found, most=wd, skin='notice', follow=True)), found, gold=[N('greatsword')], skin='notice', follow=wd)),
        # P2C-23 (g): one line that carries two sizes on one baseline
        (w.line2_h(S, two), lambda b: w.line2(S, b, two)),
    )
    y = 0
    for h, make in parts:
        lst.add(make(Box(0, y, wd, h))); y += h + S.gap
    scr.add(lst)
    return scr.layout()


def buy2(S, scr, st):
    under = scr.add(chrome.parent(S, '_example_store', 'buy'))
    scr.add(chrome.prompt(S, K('menu.upgrades.buy_title', item_caps=caps(N('pyre_nova'))),
                          [K('menu.store.found_note')], K('menu.store.buy'), K('menu.common.cancel'), price=6000, focus='cancel',
                          width='buy' if S.prompt_buy_w else None, note=K('menu.upgrades.buy_final'), coins=under))
    return scr.layout()


def restart2(S, scr, st):
    scr.add(chrome.parent(S, '_example_parts', 'settings'))
    scr.add(chrome.prompt(S, K('run.pause.restart_title'), [K('run.pause.restart_desc', amount=num(240))], K('run.pause.restart_btn'), K('menu.common.cancel'),
                          kind='warn', focus='cancel', width='plain', stack=S.is_upright, icon='restart'))
    return scr.layout()


def frame(S, scr, st):
    # The page's riveted frame: over the scene, under what the page holds. The phones have none (P2C-96 (d)).
    if w.has_page_frame(S): scr.add(w.page_frame(S))
    # The parchment panel: w.panel(parchment=True) lays the corner ornament in its four corners by itself.
    pg = S.page; box = pg.centre(w=min(pg.w, S.pt(360)), h=min(pg.h, S.pt(240)))
    scr.add(w.panel(S, box, K('run.chest.title'), parchment=True, name='parchment panel'))
    return scr.layout()
