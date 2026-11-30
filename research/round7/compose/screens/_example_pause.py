"""Worked example 1: Pause (Screen 12 of SCREENS-run.md), the pilot's Pause ported to the library.
Read it top to bottom; it uses every habit a screen module needs. Run:  python3 make.py _example_pause
"""
from dk import art, chrome, widgets as w
from dk.chrome import Screen
from dk.el import K, N, F, num

ID = 'UI26'
TITLE = 'Pause'
SHEETS = ['UI26', 'UI61']          # the Round 6 sheets this module replaces


def moments():
    # The numbers are the fixture of UI26 / UI61 (SCREENS-run.md Screen 12); names are catalogue ids.
    build = [('greatsword', 3, K('run.card.partner_evolve', relic=N('relic_whetstone'))),
             ('knight_lance', 5, K('run.card.partner_evolve', relic=N('relic_gilded_spurs'))),
             ('relic_gilded_spurs', 2, K('run.card.partner_evolves_one', weapon=N('knight_lance'))),
             ('relic_whetstone', 1, K('run.card.partner_evolves_two', weapon_a=N('greatsword'), weapon_b=N('spiked_flail')))]
    state = {'tab': 0, 'clock': '07:42', 'gold': 624, 'kills': 2504, 'build': build}
    return [{'id': 'build', 'entry': 'Pause box, Escape or Start during a run', 'state': state,
             'note': 'Build tab selected, two weapons and two relics held'},
            {'id': 'restart', 'entry': 'Pause, RESTART', 'state': dict(state, prompt='restart'),
             'note': 'The Restart prompt over the Pause panel: a question, two worded buttons, no X'}]


def build(S, m):
    st = m['state']
    scr = Screen(S, f'{TITLE}, {m["id"]}', ID)
    scr.add(w.backdrop(S, art.field(S)))                    # art reaches the picture's edge
    scr.add(chrome.hud(S, {'paused': True}))                # the run's HUD and the Pause box, under the dim layer

    # 1. The panel. Upright phone: under the Pause box, to the foot of the design box. Others: centred.
    if S.is_upright:
        mo = chrome.modal(S, box=S.box.cut_top(S.pause_box.h, S.pad)[1], title=K('run.pause.title'), title_role='display', close_x=False)
    elif S.is_phone:
        mo = chrome.modal(S, S.box.w - 2 * (S.iconbox + S.gap), S.box.h, K('run.pause.title'), title_role='display', close_x=False)
    else:
        mo = chrome.modal(S, S.pt(660), S.pt(500), K('run.pause.title'), title_role='display', close_x=False)
    scr.add(mo)
    scr.propose('Pause draws no X. Why: RESUME is its way out and its main action; an X beside the title would be a '
                'second control for the same thing (LR-K5 (2) would give it one).')

    # 2. The run so far: three numbers on one plate. A clock and a count have no key: F(text, what).
    stats = [(K('run.pause.stat_time'), F(st['clock'], 'run clock'), None),
             (K('run.pause.stat_gold'), F(num(st['gold']), 'gold so far'), 'coin'),
             (K('run.pause.stat_kills'), F(num(st['kills']), 'kills'), 'boss_skull')]

    # 3. Split the room inside the panel. One column on the upright phone, two on the rest. Ask a widget for the
    #    height it needs (w.stat_plate_h, w.tabs_h, w.row_plate_h): it grows when the text size does.
    if S.is_upright:
        div, room = mo.inner.cut_top(S.divider_h, S.pad_s)
        plate, room = room.cut_top(w.stat_plate_h(S, stats, room.w), S.gap)
        acts, room = room.cut_bottom(S.main_h + S.gap + S.second_h, S.pad)
        scr.add(w.divider(S, div))
    else:
        left, room = mo.inner.across([S.pt(272), None], S.pad)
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

    # 5. The actions. RESUME is the one main button, first; the way out of the run is last.
    resume, settings = ('run.pause.resume', 'main', {'icon': 'resume'}), ('run.pause.settings', 'second', {'icon': 'gear'})
    restart, leave = ('run.pause.restart', 'second', {'icon': 'restart'}), ('run.pause.leave', 'second', {'icon': 'quit'})
    #    Three rows where the column has the height, else two rows of two (the upright phone; the sideways phone at
    #    Text size 150%, where the numbers above take two rows). The room is asked, not the shape alone.
    if S.is_upright or acts.h < S.main_h + 2 * S.second_h + 2 * S.gap:
        top, bottom = acts.top(S.main_h + S.gap + S.second_h).down([S.main_h, S.second_h], S.gap)
        scr.add(chrome.dock(S, top, [resume, settings]), chrome.dock(S, bottom, [restart, leave]))
    else:
        a, b, c = acts.top(S.main_h + 2 * S.second_h + 2 * S.gap).down([S.main_h, S.second_h, S.second_h], S.gap)
        scr.add(chrome.dock(S, a, [resume]), chrome.dock(S, b, [settings]), chrome.dock(S, c, [restart, leave]))

    # 6. A prompt over it all: it asks a question, so it has two worded buttons and no X (LR-K5 (3)).
    if st.get('prompt') == 'restart':
        scr.add(chrome.prompt(S, K('run.pause.restart_title'), K('run.pause.restart_desc', amount=num(st['gold'])),
                              confirm=K('run.pause.restart_btn'), cancel=K('run.pause.leave_cancel'), kind='warn'))
    return scr.layout()
