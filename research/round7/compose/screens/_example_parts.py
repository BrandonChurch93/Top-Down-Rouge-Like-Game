"""Worked example 3: the parts the Pause and the Store do not use, each proved by a render.

This is NOT the design of any screen. It is a test bed: four small views that show how to call the helpers the
rulings of RULINGS-3 ask for, so a writer can copy the call and see what it draws.

    settings   F8: which control a setting takes; rows that grow, and stack label over control (T1 (2))
    choice     T1 (3): three cards, every one in view at every text size, with no scrolling
    resume     F7: a panel over the dimmed menu, closed by the X at its top right; two different actions
    land       F12: level nodes and the caption ribbon; F3: the lock line in the detail area; chips
    codex      F2, L15: tabs whose labels differ in length (one row; 13 pt on the upright phone); F3: a tooltip

Run: python3 make.py _example_parts --text-scale all
"""
from dk import art, chrome, widgets as w
from dk.box import Box
from dk.chrome import Screen
from dk.el import K, N, F, num, text

ID = 'EX3'
TITLE = 'Parts'
SHEETS = []

PANEL_W = 361          # PROPOSAL: a panel as wide as the upright phone's design box (STATED SCREENS-menus.md line 515: 312 pt of text)
CHOICE_ART = 96        # PROPOSAL: a choice card's picture at its best; choice_fit gives it up down to S.art_min
DETAIL_W = 300         # PROPOSAL, for this test bed only: the detail pane beside the route on the wide shapes


def moments():
    return [{'id': 'settings', 'entry': 'test bed', 'state': {}, 'note': 'toggle, slider, stepper, value rows; a help line; a section strip'},
            {'id': 'choice', 'entry': 'test bed', 'state': {}, 'note': 'three cards laid by choice_fit; no list, no scrolling'},
            {'id': 'resume', 'entry': 'test bed', 'state': {}, 'note': 'F7: the Resume panel with its X; RESUME gold, ABANDON iron'},
            {'id': 'land', 'entry': 'test bed', 'state': {'selected': 3}, 'note': 'nodes, a caption ribbon, chips, and a locked level whose lock line stands in place of START'},
            {'id': 'codex', 'entry': 'test bed', 'state': {'tab': 1}, 'note': 'three tabs of unequal words in one row; a locked button with its tooltip'}]


def build(S, m):
    scr = Screen(S, f'{TITLE}, {m["id"]}', ID)
    scr.add(w.backdrop(S))
    return {'settings': settings, 'choice': choice, 'resume': resume, 'land': land, 'codex': codex}[m['id']](S, scr, m['state'])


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
    # cards' own words; it returns the boxes and the picture's size, and stops if the cards cannot all be in view.
    scr.add(w.dim(S))
    title_h = S.line_h('display')
    room = S.page if S.is_phone else S.page.centre(S.pt(760), S.pt(520))    # PROPOSAL, test bed
    tb, room = room.cut_top(title_h, S.pad)
    scr.add(text(S, tb, K('run.card.title'), 'display', name='LEVEL UP'))
    cards = [dict(name=N('greatsword'), art=art.path('greatsword'), badges=[(K('run.card.badge_weapon'), False)],
                  lines=[w.L(K('card.weapon.greatsword.desc'), 'small', lines=2), w.L(K('run.card.partner_evolve', relic=N('relic_whetstone')), 'fine', tone='dim')]),
             dict(name=N('knight_lance'), art=art.path('knight_lance'), badges=[(K('run.card.badge_weapon'), False), (K('run.card.badge_new'), True)],
                  lines=[w.L(K('card.weapon.knight_lance.desc'), 'small', lines=2), w.L(K('run.card.partner_none'), 'fine', tone='dim')]),
             dict(name=N('relic_whetstone'), art=art.path('relic_whetstone'), badges=[(K('run.card.badge_relic'), False)],
                  lines=[w.L(K('card.relic.whetstone.desc'), 'small', lines=2), w.L(K('run.card.partner_evolves_one', weapon=N('greatsword')), 'fine', tone='dim')])]
    fit = w.choice_fit(S, room, cards, across=not S.is_upright, art=S.pt(CHOICE_ART))
    for i, (cell, c) in enumerate(zip(fit.cells, cards)):
        scr.add(w.card(S, cell, frame='gold' if i == 0 else 'dark', art_size=fit.art, wide=S.is_upright, focus=(i == 0 and not S.is_touch), **c))
    return scr.layout()


def resume(S, scr, st):
    # F7. Not a prompt: it offers two different actions and leaving is a third, so it is a panel with the X.
    note = w.L(K('menu.resume.boss_note'), 'body', lines=3)
    info = [w.L(K('menu.main.land_line', land=N('LA1'), level=4), 'name', lines=2),
            w.L(K('menu.resume.clock', clock='07:42'), 'small', tone='dim')]
    pw = min(S.box.w, S.pt(PANEL_W)); iw = pw - 2 * S.panel_in
    side = iw / 2 - S.gap / 2 >= S.main_min_w
    acts_h = S.main_h if side else S.main_h + S.gap + S.second_h
    words_h = sum(x.h(S, iw) for x in info) + S.pad_s + note.h(S, iw)
    ph = 2 * S.panel_in + max(S.line_h('head'), S.icon) + S.pad_s + words_h + S.pad + acts_h
    mo = scr.add(chrome.modal(S, pw, ph, K('menu.resume.title')))
    acts, body = mo.inner.cut_bottom(acts_h, S.pad)
    scr.add(w.lines(S, body, info + [note], align='center', name='saved run'),
            chrome.dock(S, acts, [(K('menu.resume.abandon'), 'second'), (K('menu.resume.resume'), 'main', {'focus': not S.is_touch})]))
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
    # F2 and RULINGS-5 L15. The widget lays the tabs itself, in the ruled order: equal widths; else each its label
    # plus equal padding; else that with the whole row at 14 pt, then 13 pt; else rows of fewer tabs. A label always
    # has 16 pt at each side. Here the upright phone takes the 13 pt step. A module does not pick; ask for the height.
    items = [K('menu.codex.tab_armoury'), K('menu.codex.tab_bestiary'), K('menu.codex.tab_achievements')]
    tb, room = room.cut_top(w.tabs_h(S, items, room.w), S.pad)
    scr.add(w.tabs(S, tb, items, selected=st['tab']))
    # F3. A locked thing with no detail area (a button of the Main menu) says why in a tooltip.
    bb = room.top(S.second_h).centre(w=S.pt(200))
    btn = scr.add(w.button(S, bb, K('menu.main.stable'), 'second', state='locked'))
    scr.add(w.tooltip(S, btn.b, K('menu.main.stable_lock'), within=room))
    return scr.layout()
