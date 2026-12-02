"""Worked example 1: Pause (Screen 12 of SCREENS-run.md), the pilot's Pause ported to the library.
Read it top to bottom; it uses every habit a screen module needs. Run:  python3 make.py _example_pause
"""
from dk import art, chrome, widgets as w
from dk.chrome import Screen
from dk.el import K, N, F, num

ID = 'UI26'
TITLE = 'Pause'
SHEETS = ['UI26', 'UI61']          # the Round 6 sheets this module replaces
COL_MIN = 272                      # PROPOSAL: pt, the least width of the actions' column on the sideways phone
LIST_MIN = 240                     # PROPOSAL: pt, the least width the build list keeps beside the actions' column


def moments():
    # The numbers are the fixture of UI26 / UI61 (SCREENS-run.md Screen 12); names are catalogue ids.
    build = [('greatsword', 3, K('run.card.partner_evolve', relic=N('relic_whetstone'))),
             ('knight_lance', 5, K('run.card.partner_evolve', relic=N('relic_gilded_spurs'))),
             ('relic_gilded_spurs', 2, K('run.card.partner_evolves_one', base_weapon=N('knight_lance'))),
             ('relic_whetstone', 1, K('run.card.partner_evolves_two', base_weapon_a=N('greatsword'), base_weapon_b=N('spiked_flail')))]
    state = {'tab': 0, 'clock': '07:42', 'gold': 624, 'kills': 2504, 'build': build}
    return [{'id': 'build', 'entry': 'Pause box, Escape or Start during a run', 'state': state,
             'note': 'Build tab selected, two weapons and two relics held'},
            {'id': 'restart', 'entry': 'Pause, RESTART', 'state': dict(state, prompt='restart'),
             'note': 'The Restart prompt over the Pause panel: a question, two worded buttons, no X'}]


def build(S, m):
    st = m['state']
    scr = Screen(S, f'{TITLE}, {m["id"]}', ID)
    hud_state = {'paused': True}
    if S.name == 'sideways_phone': hud_state['run_panel'] = 'level_up'    # as screens/pause.py does: the panel takes the sideways phone's
                                                            # design box whole, so nothing of the HUD is drawn there (dk/HUD-STATE.md 11.1);
                                                            # else the readouts stand under the panel's top and miss on contrast
    scr.add(chrome.hud(S, hud_state, dim='play'))           # the run's field, HUD and Pause box (dk/hud.py lays its own
                                                            # field: no backdrop goes under it), under the dim layer

    # 1. The run so far: three numbers on one plate. A clock and a count have no key: F(text, what).
    stats = [(K('run.pause.stat_time'), F(st['clock'], 'run clock'), None),
             (K('run.pause.stat_gold'), F(num(st['gold']), 'gold so far'), 'coin'),
             (K('run.pause.stat_kills'), F(num(st['kills']), 'kills'), 'boss_skull')]

    # 2. The actions are one group of buttons (RULINGS-G2 G2R-5 (4)). RESUME is the one main button, first; the way
    #    out of the run is last. Their room is cut below, so the step the group takes is asked there, once.
    resume, settings = ('run.pause.resume', 'main', {'icon': 'resume'}), ('run.pause.settings', 'second', {'icon': 'gear'})
    restart, leave = ('run.pause.restart', 'second', {'icon': 'restart'}), ('run.pause.leave', 'second', {'icon': 'quit'})
    pairs = [[resume, settings], [restart, leave]]; rows3 = [[resume], [settings], [restart, leave]]
    two = S.main_h + S.gap + S.second_h; three = two + S.gap + S.second_h; four = three + S.gap + S.second_h
    def asks(rows, icons=True, i=0):
        # the width a column of these rows asks: every word at step i of its size ladder (0: its kind's own size)
        return max(sum(w.button_w(S, K(a[0]), a[1], icon=a[2]['icon'] if icons else None, i=i) for a in r) + S.gap * (len(r) - 1) for r in rows)

    # 3. The panel, with the one head part (RULINGS-G2 G2R-13 points 17 to 20): the seal astride its top edge, the
    #    word in `display`, the rule. The HUD laid the dim layer over live play, so the panel lays none (over=None).
    #    Upright phone: under the Pause box, to the foot of the design box. Sideways phone: the box's height, clear
    #    of the Pause box at both sides. iPad and computer: as large as what it holds asks, inside the page: the
    #    actions' column with its icons at the words' own size, a list as wide beside it, three rows of actions
    #    under the numbers (these shapes have their own sizes, G2R-13 point 12: no phone number is scaled).
    title = K('run.pause.title'); lw = None; small = S.name == 'sideways_phone'     # the small head where the height is short
    if S.is_upright:
        b = S.box.cut_top(S.pause_box.h, S.pad)[1]
        b = b.cut_top(w.head_h(S, b.w - 2 * S.panel_in, title, small=small).over, 0)[1]
    else:
        if S.is_phone: pw = S.box.w - 2 * (S.iconbox + S.gap); ph = S.box.h
        else:
            lw = asks(rows3); pw = min(S.page.w, 2 * S.panel_in + lw + S.pad + max(lw, S.pt(LIST_MIN)))
        hd = w.head_h(S, pw - 2 * S.panel_in, title, small=small)
        if not S.is_phone: ph = min(S.page.h, 2 * S.panel_in + hd.h + w.stat_plate_h(S, stats, lw) + S.pad + three)
        b = S.box.centre(pw, min(ph, S.box.h - hd.over)).move(0, hd.over / 2)     # the seal's lap stays inside the design box
    mo = chrome.modal(S, box=b, head=title, small=small, close_x=False, over=None)
    scr.add(mo)
    scr.propose('Pause draws no X. Why: RESUME is its way out and its main action; an X beside the title would be a '
                'second control for the same thing (LR-K5 (2) would give it one).')

    # 4. Split the room inside the panel. One column on the upright phone, two on the rest. Ask a widget for the
    #    height it needs (w.stat_plate_h, w.tabs_h, w.row_plate_h): it grows when the text size does.
    if S.is_upright:
        room = mo.inner                                               # the head has its own rule: no divider under it
        plate, room = room.cut_top(w.stat_plate_h(S, stats, room.w), S.gap)
        step = w.buttons_step(S, [(room.w, p) for p in pairs])        # two rows of two: with icons, words alone, or stacked
        acts, room = room.cut_bottom(four if step == 'stack' else two, S.pad)
    else:
        most = mo.inner.w - S.pad - S.pt(LIST_MIN); lw = min(lw or S.pt(COL_MIN), most)
        # three rows where the column has the height, else two rows of two (the sideways phone at Text size 150%)
        rows = rows3 if mo.inner.h - w.stat_plate_h(S, stats, lw) - S.pad >= three else pairs
        # Before a group gives up its icons, step (a) is tried in earnest (RULINGS-G2 G2R-9 (4)): the column is made
        # as wide as its widest row asks with the icons, where the panel has the room; else as wide as the words ask.
        for icons, i in ((True, 0), (True, -1), (False, 0), (False, -1)):
            need = asks(rows, icons, i)
            if need <= most: lw = max(lw, need); break
        left, room = mo.inner.across([lw, None], S.pad)
        plate, acts = left.cut_top(w.stat_plate_h(S, stats, left.w), S.pad)
    scr.add(w.stat_plate(S, plate, stats))

    # 4. Tabs, then the build: one read-only row per thing held, in a list that scrolls (SCREENS-run.md line 733).
    #    The rows are as high as their words need, all the same; the list shows as many as fit.
    tab_keys = ['run.pause.tab_build', 'run.pause.tab_stats']
    tabs_box, rows_box = room.cut_top(w.tabs_h(S, tab_keys, room.w), S.gap)
    scr.add(w.tabs(S, tabs_box, tab_keys, selected=st['tab'], focus=st['tab']))
    lst = w.Scroll(S, rows_box, name='build list')
    rows = [dict(name=N(item), art=art.path(item), effect=partner, right=K('run.pause.item_rank', rank=rank), marks=(rank, 5))
            for item, rank, partner in st['build']]
    for box, row in zip(lst.rows(len(rows), w.row_plate_h(S, lst.content.w, rows)), rows):
        lst.add(w.row_plate(S, box, tapped=False, **row))
    scr.add(lst)

    # 5. The actions. Three rows where the column has the height, else two rows of two (the upright phone; the
    #    sideways phone at Text size 150%, where the numbers above take two rows). The room is asked, not the shape
    #    alone. Every row is given the one step the whole group takes: no row keeps its icons while another drops them.
    if S.is_upright or acts.h < three:
        step = w.buttons_step(S, [(acts.w, p) for p in pairs])
        if step == 'stack':
            for b, a in zip(acts.top(four).down([S.main_h] + [S.second_h] * 3, S.gap), (resume, settings, restart, leave)):
                scr.add(chrome.dock(S, b, [a], step='icons' if w.buttons_stack_icons(S, acts.w, [resume, settings, restart, leave]) else 'words'))
        else:
            top, bottom = acts.top(two).down([S.main_h, S.second_h], S.gap)
            scr.add(chrome.dock(S, top, pairs[0], step=step), chrome.dock(S, bottom, pairs[1], step=step))
    else:
        step = w.buttons_step(S, [(acts.w, r) for r in rows3])
        if step == 'stack' and acts.h >= four:
            for b, a in zip(acts.top(four).down([S.main_h] + [S.second_h] * 3, S.gap), (resume, settings, restart, leave)):
                scr.add(chrome.dock(S, b, [a], step='icons' if w.buttons_stack_icons(S, acts.w, [resume, settings, restart, leave]) else 'words'))
        else:
            if step == 'stack': step = 'words'          # no height for four rows: the dock says what does not hold
            for b, r in zip(acts.top(three).down([S.main_h, S.second_h, S.second_h], S.gap), rows3):
                scr.add(chrome.dock(S, b, r, step=step))

    # 6. A prompt over it all: it asks a question, so it has two worded buttons and no X (LR-K5 (3)).
    if st.get('prompt') == 'restart':
        scr.add(chrome.prompt(S, K('run.pause.restart_title'), K('run.pause.restart_desc', amount=num(st['gold'])),
                              confirm=K('run.pause.restart_btn'), cancel=K('run.pause.leave_cancel'), kind='warn',
                              over='panel'))                # over a run panel the prompt's dim layer is black 45% (G2R-13 point 34)
    return scr.layout()
